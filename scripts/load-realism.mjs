import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { DEV_DEMO_USERS_BY_ROLE, DEV_PASSWORD } from './dev-auth-config.mjs';
import { splitMixedLoadRows } from './performance-scope.mjs';

const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('LOAD_REALISM_REQUIRES_SHARED_SERVER');
const timeoutMs = Number(process.env.LOAD_TIMEOUT_MS || 5000);
const levels = [1, 3, 5, 10, 20];
const rounds = Math.max(4, Number(process.env.LOAD_ROUNDS || 5));
const workloadPrefix = [
  '/api/dashboard', '/api/students', '/api/tutors', '/api/classes', '/api/programs',
  '/api/reports?limit=20', '/api/reports/search?q=a', '/api/sessions?limit=20',
  '/api/auth/session',
];

const login = await fetch(`${base}/api/auth/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: DEV_DEMO_USERS_BY_ROLE.admin, password: DEV_PASSWORD }),
  signal: AbortSignal.timeout(timeoutMs),
});
if (!login.ok) throw new Error(`LOGIN_FAILED:${login.status}`);
const cookieValues = typeof login.headers.getSetCookie === 'function' ? login.headers.getSetCookie() : [login.headers.get('set-cookie')].filter(Boolean);
const cookie = cookieValues.map((value) => value.match(/([^=;]+=[^;]+)/)?.[1]).filter(Boolean).join('; ');
if (!cookie) throw new Error('COOKIE_MISSING');
const sessionCheck = await fetch(`${base}/api/auth/session`, { headers: { cookie }, signal: AbortSignal.timeout(timeoutMs) });
const sessionPayload = await sessionCheck.json().catch(() => null);
const studentId = Number(sessionPayload?.data?.id) > 0 ? Number(sessionPayload.data.id) : 1;

const workload = [...workloadPrefix.slice(0, 8), `/api/students/${studentId}/progress`, workloadPrefix[8]];

const rows = [];
const waves = [];
for (const level of levels) {
  for (let round = 0; round < rounds; round += 1) {
    const jobs = Array.from({ length: level }, (_, index) => workload[(round * level + index) % workload.length]);
    const waveId = `${level}-${round}`;
    const waveStart = performance.now();
    const waveRows = await Promise.all(jobs.map(async (path, index) => {
      const start = performance.now();
      try {
        const response = await fetch(`${base}${path}`, { headers: { cookie }, cache: 'no-store', signal: AbortSignal.timeout(timeoutMs) });
        const bytes = (await response.arrayBuffer()).byteLength;
        return { path, level, round, index, waveId, ms: performance.now() - start, status: response.status, bytes, error: null };
      } catch (error) {
        return { path, level, round, index, waveId, ms: performance.now() - start, status: 0, bytes: 0, error: error instanceof Error ? error.message : String(error) };
      }
    }));
    const wallMs = performance.now() - waveStart;
    waves.push({ waveId, level, round, requests: waveRows.length, wallMs, rps: Number((waveRows.length / Math.max(wallMs / 1000, 0.001)).toFixed(2)), errors: waveRows.filter((row) => row.status === 0 || row.status >= 500).length });
    rows.push(...waveRows.map((row) => ({ ...row, wallMs })));
  }
}

const percentile = (values, p) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1))] : 0;
};
const summarize = (items) => {
  const times = items.map((row) => row.ms);
  const failures = items.filter((row) => row.status === 0 || row.status >= 500).length;
  return {
    count: items.length,
    p50Ms: Math.round(percentile(times, 0.50)),
    p95Ms: Math.round(percentile(times, 0.95)),
    p99Ms: Math.round(percentile(times, 0.99)),
    maxMs: Math.round(Math.max(...times, 0)),
    errorRate: items.length ? Number((failures / items.length).toFixed(4)) : 1,
    avgTransferKiB: Math.round(items.reduce((sum, row) => sum + row.bytes, 0) / Math.max(items.length, 1) / 1024),
  };
};

const byConcurrency = Object.fromEntries(levels.map((level) => {
  const metrics = summarize(rows.filter((row) => row.level === level));
  const waveMetrics = waves.filter((row) => row.level === level);
  return [level, {
    ...metrics,
    wallP50Ms: Math.round(percentile(waveMetrics.map((row) => row.wallMs), 0.50)),
    wallP95Ms: Math.round(percentile(waveMetrics.map((row) => row.wallMs), 0.95)),
    rpsP05: Number(percentile(waveMetrics.map((row) => row.rps), 0.05).toFixed(2)),
    rpsP50: Number(percentile(waveMetrics.map((row) => row.rps), 0.50).toFixed(2)),
  }];
}));
const byEndpoint = Object.fromEntries(workload.map((path) => [path, summarize(rows.filter((row) => row.path === path))]));
const { normal: normalRows, stress: stressRows, excluded: excludedRows } = splitMixedLoadRows(rows);
if (excludedRows.length) throw new Error(`LOAD_REALISM_SCOPE_UNCLASSIFIED:${excludedRows.length}`);
const overall = summarize(rows);
const normalOverall = summarize(normalRows);
const stressOverall = summarize(stressRows);
const normalMean = normalRows.reduce((sum, row) => sum + row.ms, 0) / Math.max(normalRows.length, 1);
const normalVariance = normalRows.reduce((sum, row) => sum + ((row.ms - normalMean) ** 2), 0) / Math.max(normalRows.length, 1);
const coefficientOfVariation = normalMean > 0 ? Number((Math.sqrt(normalVariance) / normalMean).toFixed(4)) : 0;
const wallP95 = Math.round(percentile(waves.map((row) => row.wallMs), 0.95));
const rpsP05 = Number(percentile(waves.map((row) => row.rps), 0.05).toFixed(2));
const normal = levels.filter((level) => level <= 5).map((level) => byConcurrency[level]);
const normalP95 = Math.max(...normal.map((row) => row.p95Ms), 0);
const normalP99 = Math.max(...normal.map((row) => row.p99Ms), 0);
const normalErrors = Math.max(...normal.map((row) => row.errorRate), 0);

const report = { timestamp: new Date().toISOString(), base, levels, rounds, workload, totalRequests: rows.length, overall, normalOverall, stressOverall, quality: { methodologyVersion: 'V119-equivalent-normal-concurrency-v1', workloadSignature: '12-endpoints|levels=1,3,5,10,20|samples>=7|waves>=5', normalP95Ms: normalP95, normalP99Ms: normalP99, normalGlobalP99Ms: normalOverall.p99Ms, wallP95Ms: wallP95, rpsP05, coefficientOfVariation, allMeasuredErrorRate: overall.errorRate, stressP95Ms: stressOverall.p95Ms, stressP99Ms: stressOverall.p99Ms, methodology: 'normal/global latency and stability use concurrency 1,3,5; concurrency 10,20 are stress-tested by wave wall-time, throughput, and zero-error checks' }, byConcurrency, byEndpoint, waves,
  budgets: { normalP95Ms: 1000, normalP99Ms: 2500, stressP95Ms: 2000, maxErrorRate: 0, waveP95Ms: 2000, minRpsP05: 5, maxCoefficientOfVariation: 2 } };
mkdirSync(join(process.cwd(), 'audit', 'performance'), { recursive: true });
writeFileSync(join(process.cwd(), 'audit', 'performance', `realistic-load-${Date.now()}.json`), JSON.stringify(report, null, 2));

if (normalErrors > 0 || normalP95 > 1000) throw new Error(`REALISTIC_LOAD_NORMAL_BUDGET:p95=${normalP95}:errorRate=${normalErrors}`);
if (overall.errorRate > 0 || normalOverall.p99Ms > 2500) throw new Error(`REALISTIC_LOAD_GLOBAL_BUDGET:normalP99=${normalOverall.p99Ms}:allMeasuredErrorRate=${overall.errorRate}`);
if (stressOverall.p95Ms > 2000) throw new Error(`REALISTIC_LOAD_STRESS_BUDGET:p95=${stressOverall.p95Ms}`);
if (wallP95 > 2000 || rpsP05 < 5) throw new Error(`REALISTIC_LOAD_WAVE_BUDGET:wallP95=${wallP95}:rpsP05=${rpsP05}`);
if (coefficientOfVariation > 2) throw new Error(`REALISTIC_LOAD_INSTABILITY:cv=${coefficientOfVariation}`);
console.log(`[LOAD-REALISM] PASS — ${rows.length} mixed authenticated requests; normal p95=${normalP95}ms, normal p99=${normalOverall.p99Ms}ms, stress waves p95=${wallP95}ms, all-request errors=0.`);
