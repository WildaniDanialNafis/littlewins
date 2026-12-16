import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { DEV_PASSWORD_PEPPER } from './dev-auth-config.mjs';

async function freePort() {
  const net = await import('node:net');
  return await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const value = typeof address === 'object' && address ? address.port : null;
      server.close(() => value ? resolve(value) : reject(new Error('FREE_PORT_UNAVAILABLE')));
    });
  });
}

const sharedBase = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, "");
const port = sharedBase ? null : Number(process.env.PERF_PORT || await freePort());
const base = sharedBase || `http://127.0.0.1:${port}`;
const endpoints = ['/api/students', '/api/tutors', '/api/classes', '/api/programs', '/api/reports?limit=50', '/api/dashboard'];
const budget = {
  normal: { maxConcurrency: 5, p95: 500, p99: 1000 },
  stress: { maxConcurrency: 100, p95: 1500, p99: 2000 },
  errorRate: 0,
  regressionFactor: 2,
  throughputRegressionFactor: 1.5,
};
const rounds = Math.max(1, Number(process.env.PERF_ROUNDS || 5));
const stressRounds = Math.max(1, Number(process.env.PERF_STRESS_ROUNDS || Math.min(2, rounds)));
const concurrencyLevels = (process.env.PERF_CONCURRENCY || '1,3,5,10,20').split(',').map(Number).filter((n) => Number.isSafeInteger(n) && n > 0);
const normalConcurrencyLevels = concurrencyLevels.filter((n) => n <= budget.normal.maxConcurrency);
const stressConcurrencyLevels = concurrencyLevels.filter((n) => n > budget.normal.maxConcurrency);


function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return sorted[index];
}

function cookieFrom(response) {
  const values = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [response.headers.get('set-cookie')].filter(Boolean);
  const header = values.find((value) => /(?:^|;)\s*(?:auth|session|token)/i.test(value)) || values[0] || '';
  const match = header.match(/([^=;]+=[^;]+)/);
  if (!match) throw new Error('AUTH_COOKIE_MISSING');
  return match[1];
}

function ensureBuild() {
  if (existsSync('.next/BUILD_ID')) return;
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(npm, ['run', 'build'], { stdio: 'inherit', env: process.env });
  if (result.status !== 0) throw new Error('PERFORMANCE_BUILD_FAILED');
}

function readBaseline() {
  const file = join(process.cwd(), 'audit', 'performance-baseline.json');
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; }
}

function writeReport(report) {
  const dir = join(process.cwd(), 'audit', 'performance');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `performance-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  writeFileSync(file, JSON.stringify(report, null, 2));
  return file;
}

ensureBuild();
const childEnv = {
  ...process.env,
  AUTH_SECRET: process.env.AUTH_SECRET || 'littlewins-local-performance-secret-change-before-production',
  PASSWORD_PEPPER: process.env.PASSWORD_PEPPER || DEV_PASSWORD_PEPPER,
};
const nextBin = join(process.cwd(), 'node_modules', '.bin', process.platform === 'win32' ? 'next.cmd' : 'next');
const child = sharedBase ? null : spawn(nextBin, ['start', '--port', String(port)], { stdio: ['ignore', 'inherit', 'inherit'], env: childEnv, detached: process.platform !== 'win32' });
const cleanup = () => {
  if (sharedBase || !child) return;
  try {
    if (process.platform !== 'win32') process.kill(-child.pid, 'SIGTERM');
    else child.kill('SIGTERM');
  } catch { try { child.kill('SIGTERM'); } catch {} }
};
process.on('exit', cleanup);

try {
  let ready = Boolean(sharedBase);
  const readyStarted = performance.now();
  for (let i = 0; i < 80; i += 1) {
    try { if ((await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(1000) })).ok) { ready = true; break; } } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  const startupMs = performance.now() - readyStarted;
  if (!ready) throw new Error('PERFORMANCE_SERVER_NOT_READY');

  const loginRequest = () => fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'wildani', password: 'password' }),
  });

  let loginResponse = await loginRequest();
  if (loginResponse.status === 429 || loginResponse.status === 401) {
    // A prior test may have consumed the local login limiter. Retry only in that case.
    try {
      const cleanupBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
      spawnSync(cleanupBin, ['wrangler', 'd1', 'execute', 'littlewins-db', '--local', '--command=DELETE FROM auth_rate_limits;'], { stdio: 'ignore', env: process.env });
    } catch {}
    loginResponse = await loginRequest();
  }
  if (!loginResponse.ok) throw new Error(`PERFORMANCE_LOGIN_FAILED:${loginResponse.status}:${await loginResponse.text()}`);
  const cookie = cookieFrom(loginResponse);

  for (const path of endpoints) {
    const response = await fetch(`${base}${path}`, { headers: { cookie }, signal: AbortSignal.timeout(3000) });
    if (!response.ok) throw new Error(`PERFORMANCE_WARMUP_FAILED:${path}:${response.status}`);
  }

  // Prime only normal-load lanes. Stress is diagnostic and does not need a second warmup pass.
  for (const concurrency of normalConcurrencyLevels) {
    const jobs = Array.from({ length: concurrency }, (_, i) => endpoints[i % endpoints.length]).map(async (path) => {
      const response = await fetch(`${base}${path}`, { headers: { cookie }, signal: AbortSignal.timeout(3000) });
      if (!response.ok) throw new Error(`PERFORMANCE_PRIME_FAILED:${path}:${response.status}`);
    });
    await Promise.all(jobs);
  }

  const timings = [];
  const byEndpoint = Object.fromEntries(endpoints.map((path) => [path, []]));
  const byConcurrency = {};
  const roundP95 = {};
  const roundP99 = {};
  let errors = 0;
  const benchmarkStarted = performance.now();
  for (const concurrency of concurrencyLevels) {
    byConcurrency[concurrency] = [];
    roundP95[concurrency] = [];
    roundP99[concurrency] = [];
    const roundsForConcurrency = concurrency > budget.normal.maxConcurrency ? stressRounds : rounds;
    for (let round = 0; round < roundsForConcurrency; round += 1) {
      const jobs = Array.from({ length: concurrency }, (_, i) => endpoints[(i + round * concurrency) % endpoints.length]).map(async (path) => {
        const started = performance.now();
        try {
          const response = await fetch(`${base}${path}`, { headers: { cookie }, signal: AbortSignal.timeout(3000) });
          if (!response.ok) errors += 1;
        } catch { errors += 1; }
        finally {
          const ms = performance.now() - started;
          timings.push(ms); byEndpoint[path].push(ms); byConcurrency[concurrency].push(ms);
        }
      });
      await Promise.all(jobs);
      const values = byConcurrency[concurrency].slice(-concurrency);
      roundP95[concurrency].push(percentile(values, .95));
      roundP99[concurrency].push(percentile(values, .99));
    }
  }

  const avgMs = timings.reduce((a, b) => a + b, 0) / timings.length;
  const p50 = percentile(timings, .5), p95 = percentile(timings, .95), p99 = percentile(timings, .99), max = Math.max(...timings);
  const errorRate = (errors / timings.length) * 100;
  const elapsedSeconds = Math.max(.001, (performance.now() - benchmarkStarted) / 1000);
  const rps = timings.length / elapsedSeconds;
  const baseline = readBaseline();
  const normalStressSplit = {};
  for (const level of concurrencyLevels) normalStressSplit[level] = byConcurrency[level];
  const normalTimings = normalConcurrencyLevels.flatMap((level) => normalStressSplit[level] || []);
  const stressTimings = stressConcurrencyLevels.flatMap((level) => normalStressSplit[level] || []);
  const normalP95 = normalTimings.length ? percentile(normalTimings, .95) : 0;
  const normalP99 = normalTimings.length ? percentile(normalTimings, .99) : 0;
  const stressP95 = stressTimings.length ? percentile(stressTimings, .95) : 0;
  const stressP99 = stressTimings.length ? percentile(stressTimings, .99) : 0;
  const normalRoundP95 = normalConcurrencyLevels.flatMap((level) => roundP95[level] || []);
  const normalRoundP99 = normalConcurrencyLevels.flatMap((level) => roundP99[level] || []);
  const steadyNormalP95 = normalRoundP95.length ? percentile(normalRoundP95, .5) : 0;
  const steadyNormalP99 = normalRoundP99.length ? percentile(normalRoundP99, .5) : 0;
  const baselineP95 = baseline?.steadyNormalP95Ms ?? baseline?.normalP95Ms ?? baseline?.p95Ms ?? null;
  const baselineP99 = baseline?.steadyNormalP99Ms ?? baseline?.normalP99Ms ?? baseline?.p99Ms ?? null;
  const regressionFailure = Boolean(baseline && baselineP95 !== null && baselineP99 !== null && (steadyNormalP95 > baselineP95 * budget.regressionFactor || steadyNormalP99 > baselineP99 * budget.regressionFactor));
  const throughputRegressionFailure = Boolean(baseline && rps < baseline.approxRps / budget.throughputRegressionFactor);
  const normalBudgetFailure = normalTimings.length > 0 && (steadyNormalP95 > budget.normal.p95 || steadyNormalP99 > budget.normal.p99);
  const stressBudgetFailure = stressTimings.length > 0 && (stressP95 > budget.stress.p95 || stressP99 > budget.stress.p99);
  // Stress is diagnostic: it remains visible and tracked, but release gating is driven by normal-load SLOs and errors.
  const endpointBudgetFailure = normalBudgetFailure || errorRate > budget.errorRate;
  const report = {
    timestamp: new Date().toISOString(), serverMode: 'production', baseURL: base, startupMs: Math.round(startupMs),
    endpoints, warmup: endpoints.length + normalConcurrencyLevels.length, rounds, stressRounds, concurrencyLevels, count: timings.length,
    avgMs: Math.round(avgMs), p50Ms: Math.round(p50), p95Ms: Math.round(p95), p99Ms: Math.round(p99), maxMs: Math.round(max),
    errorRate: Number(errorRate.toFixed(2)), approxRps: Number(rps.toFixed(2)), baseline,
    byEndpoint: Object.fromEntries(Object.entries(byEndpoint).map(([path, values]) => [path, { count: values.length, avgMs: Math.round(values.reduce((a,b)=>a+b,0)/values.length), p95Ms: Math.round(percentile(values,.95)), p99Ms: Math.round(percentile(values,.99)), maxMs: Math.round(Math.max(...values)) }])),
    byConcurrency: Object.fromEntries(Object.entries(byConcurrency).map(([level, values]) => [level, { count: values.length, avgMs: Math.round(values.reduce((a,b)=>a+b,0)/values.length), p95Ms: Math.round(percentile(values,.95)), p99Ms: Math.round(percentile(values,.99)), maxMs: Math.round(Math.max(...values)) }])),
    budget: {
      normal: { maxConcurrency: budget.normal.maxConcurrency, p95Ms: budget.normal.p95, p99Ms: budget.normal.p99 },
      stress: { p95Ms: budget.stress.p95, p99Ms: budget.stress.p99, blocking: false },
      maxErrorRate: budget.errorRate,
      regressionFactor: budget.regressionFactor,
      throughputRegressionFactor: budget.throughputRegressionFactor,
    },
    profiles: {
      normal: { concurrencyLevels: normalConcurrencyLevels, count: normalTimings.length, rawP95Ms: Math.round(normalP95), rawP99Ms: Math.round(normalP99), steadyP95Ms: Math.round(steadyNormalP95), steadyP99Ms: Math.round(steadyNormalP99) },
      stress: { concurrencyLevels: stressConcurrencyLevels, count: stressTimings.length, p95Ms: Math.round(stressP95), p99Ms: Math.round(stressP99), diagnosticOnly: true },
    },
    roundStats: {
      p95MedianMsByConcurrency: Object.fromEntries(Object.entries(roundP95).map(([level, values]) => [level, values.length ? Math.round(percentile(values, .5)) : 0])),
      p99MedianMsByConcurrency: Object.fromEntries(Object.entries(roundP99).map(([level, values]) => [level, values.length ? Math.round(percentile(values, .5)) : 0])),
    },
    failures: { endpointBudgetFailure, normalBudgetFailure, stressBudgetFailure, regressionFailure, throughputRegressionFailure },
  };
  const reportPath = writeReport(report);
  if (!baseline) writeFileSync(join(process.cwd(), 'audit', 'performance-baseline.json'), JSON.stringify({ createdAt: report.timestamp, steadyNormalP95Ms: Math.round(steadyNormalP95), steadyNormalP99Ms: Math.round(steadyNormalP99), normalP95Ms: Math.round(normalP95), normalP99Ms: Math.round(normalP99), p95Ms: report.p95Ms, p99Ms: report.p99Ms, approxRps: report.approxRps }, null, 2));
  console.log(JSON.stringify({ ...report, reportPath }, null, 2));
  if (endpointBudgetFailure || regressionFailure || throughputRegressionFailure) process.exitCode = 1;
} finally { cleanup(); }
