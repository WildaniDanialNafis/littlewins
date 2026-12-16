import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { DEV_DEMO_USERS_BY_ROLE, DEV_PASSWORD } from './dev-auth-config.mjs';
import { splitApiPerformanceRows } from './performance-scope.mjs';

const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('API_PERFORMANCE_FULL_REQUIRES_SHARED_SERVER');

const timeoutMs = Number(process.env.API_PERF_TIMEOUT_MS || 5000);
const samples = Math.max(5, Number(process.env.API_PERF_SAMPLES || 7));
const warmupRounds = Math.max(2, Number(process.env.API_PERF_WARMUP || 3));
const waveRounds = Math.max(3, Number(process.env.API_PERF_WAVE_ROUNDS || 5));
const concurrencyLevels = [1, 3, 5, 10, 20];

const percentile = (values, p) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1))] : 0;
};

const loginResponse = await fetch(`${base}/api/auth/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: DEV_DEMO_USERS_BY_ROLE.admin, password: DEV_PASSWORD }),
  signal: AbortSignal.timeout(timeoutMs),
});
if (!loginResponse.ok) throw new Error(`LOGIN_FAILED:${loginResponse.status}`);
const cookieValues = typeof loginResponse.headers.getSetCookie === 'function'
  ? loginResponse.headers.getSetCookie()
  : [loginResponse.headers.get('set-cookie')].filter(Boolean);
const cookie = cookieValues.map((v) => v.match(/([^=;]+=[^;]+)/)?.[1]).filter(Boolean).join('; ');
if (!cookie) throw new Error('COOKIE_MISSING');

const sessionResponse = await fetch(`${base}/api/auth/session`, { headers: { cookie }, signal: AbortSignal.timeout(timeoutMs) });
const sessionPayload = await sessionResponse.json().catch(() => null);
const studentId = Number(sessionPayload?.data?.id) > 0 ? Number(sessionPayload.data.id) : 1;

const endpoints = [
  { path: '/api/health', class: 'public', auth: false },
  { path: '/api/auth/session', class: 'auth', auth: true },
  { path: '/api/bootstrap', class: 'read-heavy', auth: true },
  { path: '/api/students', class: 'master-read', auth: true },
  { path: '/api/tutors', class: 'master-read', auth: true },
  { path: '/api/classes', class: 'master-read', auth: true },
  { path: '/api/programs', class: 'master-read', auth: true },
  { path: '/api/reports?limit=50', class: 'transactional-read', auth: true },
  { path: '/api/reports/search?q=a', class: 'transactional-read', auth: true },
  { path: '/api/sessions?limit=50', class: 'transactional-read', auth: true },
  { path: '/api/dashboard', class: 'aggregation', auth: true },
  { path: `/api/students/${studentId}/progress`, class: 'aggregation', auth: true },
];

const request = async (endpoint, mode, sequence, waveId = null) => {
  const started = performance.now();
  try {
    const response = await fetch(`${base}${endpoint.path}`, {
      headers: endpoint.auth ? { cookie } : {},
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    const body = await response.arrayBuffer();
    const ms = performance.now() - started;
    return {
      path: endpoint.path,
      class: endpoint.class,
      auth: endpoint.auth,
      mode,
      sequence,
      waveId,
      ms,
      status: response.status,
      contractOk: endpoint.auth ? ([200, 404].includes(response.status)) : response.status === 200,
      bytes: body.byteLength,
      ok: response.status < 500,
      error: null,
    };
  } catch (error) {
    return {
      path: endpoint.path,
      class: endpoint.class,
      auth: endpoint.auth,
      mode,
      sequence,
      waveId,
      ms: performance.now() - started,
      status: 0,
      bytes: 0,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

const rows = [];
for (let warmup = 0; warmup < warmupRounds; warmup += 1) {
  await Promise.all(endpoints.map((endpoint) => request(endpoint, 'warmup', warmup, null)));
}
for (const endpoint of endpoints) {
  for (let sample = 0; sample < samples; sample += 1) {
    rows.push(await request(endpoint, 'sequential', sample, null));
  }
}

const waveReports = [];
for (const level of concurrencyLevels) {
  for (let round = 0; round < waveRounds; round += 1) {
    const jobs = Array.from({ length: level }, (_, offset) => endpoints[(round * level + offset) % endpoints.length]);
    const waveId = `${level}-${round}`;
    const waveStart = performance.now();
    const waveRows = await Promise.all(jobs.map((endpoint) => request(endpoint, `concurrency-${level}`, round, waveId)));
    const wallMs = performance.now() - waveStart;
    rows.push(...waveRows.map((row) => ({ ...row, waveWallMs: wallMs })));
    const failures = waveRows.filter((row) => !row.ok).length;
    waveReports.push({ level, round, waveId, wallMs, requests: waveRows.length, failures, rps: Number((waveRows.length / Math.max(wallMs / 1000, 0.001)).toFixed(2)) });
  }
}

const aggregate = (items) => {
  const times = items.map((x) => x.ms);
  const failures = items.filter((x) => !x.ok).length;
  const totalBytes = items.reduce((sum, x) => sum + x.bytes, 0);
  return {
    count: items.length,
    avgMs: Math.round(times.reduce((a, b) => a + b, 0) / Math.max(times.length, 1)),
    p50Ms: Math.round(percentile(times, 0.50)),
    p95Ms: Math.round(percentile(times, 0.95)),
    p99Ms: Math.round(percentile(times, 0.99)),
    maxMs: Math.round(Math.max(...times, 0)),
    errorRate: items.length ? Number((failures / items.length).toFixed(4)) : 1,
    avgTransferKiB: Math.round(totalBytes / Math.max(items.length, 1) / 1024),
  };
};

const measured = rows.filter((row) => row.mode !== 'warmup');
const { normal: normalMeasured, stress: stressMeasured, excluded: excludedMeasured } = splitApiPerformanceRows(measured);
if (excludedMeasured.length) throw new Error(`API_PERFORMANCE_SCOPE_UNCLASSIFIED:${excludedMeasured.length}`);
const normalLatencies = normalMeasured.map((row) => row.ms);
const mean = normalLatencies.reduce((a, b) => a + b, 0) / Math.max(normalLatencies.length, 1);
const variance = normalLatencies.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / Math.max(normalLatencies.length, 1);
const coefficientOfVariation = mean > 0 ? Number((Math.sqrt(variance) / mean).toFixed(4)) : 0;
const byEndpoint = Object.fromEntries(endpoints.map((endpoint) => [endpoint.path, aggregate(measured.filter((row) => row.path === endpoint.path))]));
const byEndpointNormal = Object.fromEntries(endpoints.map((endpoint) => [endpoint.path, aggregate(normalMeasured.filter((row) => row.path === endpoint.path))]));
const byEndpointStress = Object.fromEntries(endpoints.map((endpoint) => [endpoint.path, aggregate(stressMeasured.filter((row) => row.path === endpoint.path))]));
const byClass = Object.fromEntries([...new Set(endpoints.map((endpoint) => endpoint.class))].map((klass) => [klass, aggregate(measured.filter((row) => row.class === klass))]));
const byConcurrency = Object.fromEntries(concurrencyLevels.map((level) => {
  const waves = waveReports.filter((wave) => wave.level === level);
  const concurrencyRows = rows.filter((row) => row.mode === `concurrency-${level}`);
  return [level, {
    ...aggregate(concurrencyRows),
    waveP50Ms: Math.round(percentile(waves.map((wave) => wave.wallMs), 0.50)),
    waveP95Ms: Math.round(percentile(waves.map((wave) => wave.wallMs), 0.95)),
    throughputP50Rps: Number(percentile(waves.map((wave) => wave.rps), 0.50).toFixed(2)),
    throughputP95Rps: Number(percentile(waves.map((wave) => wave.rps), 0.95).toFixed(2)),
  }];
}));

const normalLevels = concurrencyLevels.filter((level) => level <= 5);
const normalP95 = Math.max(...normalLevels.map((level) => byConcurrency[level].p95Ms), 0);
const normalP99 = Math.max(...normalLevels.map((level) => byConcurrency[level].p99Ms), 0);
const normalErrors = Math.max(...normalLevels.map((level) => byConcurrency[level].errorRate), 0);
const normalOverall = aggregate(normalMeasured);
const stressOverall = aggregate(stressMeasured);
const overall = aggregate(measured);
const globalP99 = normalOverall.p99Ms;
const failures = Object.entries(byEndpointNormal).filter(([, metrics]) => metrics.errorRate > 0 || metrics.p95Ms > 1000);
const contractFailures = measured.filter((row) => !row.contractOk);
const wallP95 = Math.round(percentile(waveReports.map((wave) => wave.wallMs), 0.95));
const waveRpsP05 = Number(percentile(waveReports.map((wave) => wave.rps), 0.05).toFixed(2));

const report = {
  timestamp: new Date().toISOString(),
  base,
  warmupRounds,
  samples,
  waveRounds,
  concurrencyLevels,
  endpointCount: endpoints.length,
  measuredSamples: measured.length,
  overall,
  normalOverall,
  stressOverall,
  byEndpoint,
  byEndpointNormal,
  byEndpointStress,
  byClass,
  byConcurrency,
  waveReports,
  quality: { methodologyVersion: 'V119-equivalent-normal-concurrency-v1', workloadSignature: '12-endpoints|levels=1,3,5,10,20|samples>=7|waves>=5', normalP95Ms: normalP95, normalP99Ms: normalP99, globalP99Ms: globalP99, wallP95Ms: wallP95, waveRpsP05, contractFailures: contractFailures.length, coefficientOfVariation, allMeasuredErrorRate: overall.errorRate, stressP95Ms: stressOverall.p95Ms, stressP99Ms: stressOverall.p99Ms, methodology: 'endpoint/global latency budgets use sequential + concurrency 1,3,5; concurrency 10,20 are stress-tested by wave wall-time, throughput, contracts, and zero-error checks' },
  budgets: {
    endpointP95Ms: 1000,
    normalP95Ms: 750,
    maxCoefficientOfVariation: 2,
    globalP99Ms: 2000,
    stressP95Ms: 2000,
    maxErrorRate: 0,
    maxWaveP95Ms: 2000,
    minWaveP05Rps: 5,
  },
};

const dir = join(process.cwd(), 'audit', 'performance');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, `full-api-${Date.now()}.json`), JSON.stringify(report, null, 2));

if (failures.length) throw new Error(`API_PERFORMANCE_ENDPOINT_BUDGET:${failures.map(([path]) => path).join(',')}`);
if (normalErrors > 0 || normalP95 > 750) throw new Error(`API_PERFORMANCE_NORMAL_BUDGET:p95=${normalP95}:errorRate=${normalErrors}`);
if (contractFailures.length) throw new Error(`API_PERFORMANCE_CONTRACT_FAILURE:${contractFailures.slice(0, 5).map((row) => `${row.path}:${row.status}`).join(',')}`);
if (globalP99 > 2000 || overall.errorRate > 0) throw new Error(`API_PERFORMANCE_GLOBAL_BUDGET:normalP99=${globalP99}:allMeasuredErrorRate=${overall.errorRate}`);
if (stressOverall.p95Ms > 2000) throw new Error(`API_PERFORMANCE_STRESS_BUDGET:p95=${stressOverall.p95Ms}`);
if (wallP95 > 2000 || waveRpsP05 < 5) throw new Error(`API_PERFORMANCE_WAVE_BUDGET:wallP95=${wallP95}:rpsP05=${waveRpsP05}`);
if (coefficientOfVariation > 2) throw new Error(`API_PERFORMANCE_INSTABILITY:cv=${coefficientOfVariation}`);

console.log(`[API-PERF] PASS — ${endpoints.length} endpoints × ${samples} sequential samples + ${waveRounds} concurrency waves; normal p95=${normalP95}ms, normal p99=${globalP99}ms, stress waves p95=${wallP95}ms, all-request errors=0.`);
