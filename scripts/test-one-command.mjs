import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import net from 'node:net';
import { DEV_PASSWORD_PEPPER } from './dev-auth-config.mjs';
import { jobs, selectJobs, validatePlan } from './test-plan.mjs';
import { runResilientJob } from './test-flaky.mjs';
import { buildTestJobEnvironment, collectPerformanceJobDurationVariances } from './test-runner-contracts.mjs';

const root = process.cwd();
const isWin = process.platform === 'win32';
const nextBin = `${root}/node_modules/.bin/${isWin ? 'next.cmd' : 'next'}`;
const auditDir = `${root}/audit/test-runner`;
mkdirSync(auditDir, { recursive: true });
const previousRunPath = `${auditDir}/latest-run.json`;
const testPlanVersion = 'V136';
let previousRun = null;
try { previousRun = JSON.parse(readFileSync(previousRunPath, 'utf8')); } catch {}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const nodeBin = process.execPath;
const nodeDir = nodeBin.replace(/[\\/][^\\/]+$/, '');
const npmExecPath = process.env.npm_execpath || '';
const resolvedPath = [nodeDir, process.env.PATH || ''].filter(Boolean).join(isWin ? ';' : ':');
const runtimeEnv = (extra = {}) => ({
  ...process.env,
  PATH: resolvedPath,
  ...extra,
});

function normalizeCommand(command) {
  const [bin, ...args] = command;
  if (bin === 'node') return [nodeBin, ...args];
  if (bin === 'npm' && npmExecPath) return [nodeBin, npmExecPath, ...args];
  return [bin, ...args];
}

const spawnOne = (command, env = {}, options = {}) => import("node:child_process").then(({ spawn }) => {
  const [bin, ...args] = normalizeCommand(command);
  const capture = Boolean(options.capture);
  const child = spawn(bin, args, {
    cwd: root,
    stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
    shell: false,
    env: runtimeEnv(env),
    detached: !isWin,
    windowsHide: true,
  });
  if (!capture) return child;
  let stdout = ""; let stderr = "";
  child.stdout?.on("data", (chunk) => { stdout += chunk; });
  child.stderr?.on("data", (chunk) => { stderr += chunk; });
  child.getOutput = () => ({ stdout, stderr });
  return child;
});
const killTree = (child, signal = 'SIGTERM') => {
  if (!child || child.exitCode !== null) return;
  try {
    if (isWin) child.kill(signal);
    else process.kill(-child.pid, signal);
  } catch {
    try { child.kill(signal); } catch {}
  }
};
const waitExit = (child, timeoutMs = 4000) => new Promise((resolve) => {
  if (!child || child.exitCode !== null) return resolve();
  const timer = setTimeout(resolve, timeoutMs);
  child.once('exit', () => { clearTimeout(timer); resolve(); });
});
const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : null;
    server.close(() => port ? resolve(port) : reject(new Error('FREE_PORT_UNAVAILABLE')));
  });
});

let sharedServer = null;
let shuttingDown = false;
const results = [];
const activeResources = new Set();
const startedAt = performance.now();

const ANSI = {
  reset: "\x1b[0m", bold: "\x1b[1m", dim: "\x1b[2m",
  green: "\x1b[32m", red: "\x1b[31m", yellow: "\x1b[33m",
  cyan: "\x1b[36m", blue: "\x1b[34m", magenta: "\x1b[35m",
};
const tty = Boolean(process.stdout.isTTY) && process.env.NO_COLOR !== "1";
const paint = (color, value) => tty ? `${ANSI[color]}${value}${ANSI.reset}` : value;
const spinnerFrames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const phaseOrder = ["static","prepare","foundation","db","db-read","stateful","http","browser","performance","final"];
const phaseColor = { static: "cyan", prepare: "blue", foundation: "magenta", db: "yellow", "db-read": "yellow", stateful: "magenta", http: "cyan", browser: "blue", performance: "yellow", final: "green" };
const runningJobs = new Map();
let spinnerTimer = null;
let spinnerFrame = 0;
let progressTotal = 0;
let progressDone = 0;

function renderStatus(text) {
  if (!tty) return;
  process.stdout.write(`\r\x1b[2K${text}`);
}
function phaseStats() {
  const byPhase = new Map();
  for (const row of results) {
    const job = jobs.find((item) => item.id === row.id);
    const phase = job?.phase || "other";
    const current = byPhase.get(phase) || { total: 0, passed: 0, failed: 0, recovered: 0 };
    current.total += 1;
    if (row.code === 0) current.passed += 1;
    else current.failed += 1;
    if (row.flaky) current.recovered += 1;
    byPhase.set(phase, current);
  }
  return byPhase;
}
function progressBar(done, total, width = 24) {
  if (!total) return `[${"-".repeat(width)}]`;
  const filled = Math.max(0, Math.min(width, Math.round((done / total) * width)));
  return `[${"#".repeat(filled)}${"-".repeat(width - filled)}]`;
}
function refreshSpinner() {
  if (!tty) return;
  const labels = [...runningJobs.values()];
  const shown = labels.slice(0, 2).join(" | ");
  const suffix = labels.length > 2 ? ` +${labels.length - 2}` : "";
  const passed = results.filter((item) => item.code === 0).length;
  const failed = results.filter((item) => item.code !== 0).length;
  const summary = `${paint("green", `${passed} pass`)} ${failed ? paint("red", `${failed} fail`) : paint("dim", "0 fail")}`;
  renderStatus(`${paint("cyan", spinnerFrames[spinnerFrame++ % spinnerFrames.length])} ${progressBar(progressDone, progressTotal)} ${progressDone}/${progressTotal} ${summary} ${paint("dim", shown || "Preparing test runner")}${suffix}`);
}
function ensureSpinner() {
  if (!tty || spinnerTimer) return;
  spinnerTimer = setInterval(refreshSpinner, 120);
  spinnerTimer.unref?.();
}
function stopSpinner() {
  if (runningJobs.size || !tty) return;
  if (spinnerTimer) clearInterval(spinnerTimer);
  spinnerTimer = null;
  process.stdout.write("\r\x1b[2K");
}
function printRunHeader(mode, total) {
  console.log('\n' + '═'.repeat(78));
  console.log(` ${paint('bold', 'LittleWins Test Runner')} ${paint('cyan', '◆')}`);
  console.log(` ${paint('dim', `Mode: ${mode}  •  Plan: ${testPlanVersion}  •  Jobs: ${total}  •  Node: ${process.version}`)}`);
  console.log(` ${paint('dim', 'DAG scheduler • resource locking • resilient retries • structured summary')}`);
  console.log('═'.repeat(78));
}

function printPhaseHeader(phase, items) {
  const names = items.map((item) => item.name).join(", ");
  console.log(`\n${paint("bold", `▸ ${phaseLabel(phase)} PHASE`)} ${paint("dim", `${items.length} jobs`)}`);
  if (names) console.log(`  ${paint("dim", names)}`);
}
function printResultLine(row, item) {
  const mark = row.code === 0 ? paint("green", "✓ PASS") : paint("red", "✗ FAIL");
  const retry = row.flaky ? ` ${paint("yellow", "↻ RECOVERED")}` : "";
  const attempts = row.attempts > 1 ? ` ${paint("dim", `attempts=${row.attempts}`)}` : "";
  console.log(`  ${mark} ${paint("bold", item.name)} ${paint("dim", `${(row.elapsedMs / 1000).toFixed(2)}s`)}${attempts}${retry}`);
}
function printFailureDetails(row, output) {
  const combined = typeof output === "string" ? output : [output?.stderr, output?.stdout].filter(Boolean).join("\n");
  const lines = String(combined || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const detailLines = lines.filter((line) => /(?:error|warning|fail|exception|TS\d{3,4}|ESLint|TypeError|SyntaxError|ReferenceError|Cannot find|does not exist|not assignable|is not defined)/i.test(line));
  const detail = (detailLines.length ? detailLines : lines).slice(-8);
  if (!detail.length) {
    console.log(`     ${paint("red", `exit=${row.code}`)}`);
    return;
  }
  for (const line of detail) console.log(`     ${paint("red", "│")} ${line}`);
}
function addRunning(id, label) {
  runningJobs.set(id, label);
  ensureSpinner();
  refreshSpinner();
}
function removeRunning(id) {
  runningJobs.delete(id);
  refreshSpinner();
  stopSpinner();
}
function phaseLabel(phase) { return paint(phaseColor[phase] || "cyan", phase.toUpperCase()); }

function envBase() {
  return runtimeEnv({
    LITTLEWINS_TEST_DB_READY: '1',
    LITTLEWINS_SKIP_DB_RESEED: '1',
    LITTLEWINS_SHARED_FIXTURE: '1',
    LITTLEWINS_SESSION_COOKIE_NAME: 'littlewins-session',
    LITTLEWINS_CI_REUSE_BUILD: '1',
    ...(sharedServer?.base ? { LITTLEWINS_SHARED_SERVER_URL: sharedServer.base } : {}),
  });
}

const RESOURCE_CONFLICTS = Object.freeze({
  ["d1-read"]: new Set(["d1-write"]),
  ["d1-write"]: new Set(["d1-read"]),
  ["shared-server-read"]: new Set(["shared-server"]),
  ["shared-server"]: new Set(["shared-server-read"]),
});

const resourcesConflict = (resource) => {
  if (activeResources.has(resource)) return true;
  for (const conflicting of RESOURCE_CONFLICTS[resource] ?? []) {
    if (activeResources.has(conflicting)) return true;
  }
  return false;
};

const canRun = (item) => item.resources.every((resource) => !resourcesConflict(resource));
const lock = (item) => item.resources.forEach((resource) => activeResources.add(resource));
const unlock = (item) => item.resources.forEach((resource) => activeResources.delete(resource));

async function runOne(item) {
  const started = performance.now();
  addRunning(item.id, `${phaseLabel(item.phase)} ${item.name}`);
  const result = await runResilientJob(
    item,
    buildTestJobEnvironment(envBase(), item),
    { retries: item.retries, retryOn: item.retryOn, capture: true },
  );
  removeRunning(item.id);
  progressDone += 1;
  const row = {
    id: item.id, name: item.name, code: result.code,
    elapsedMs: result.elapsedMs ?? Math.round(performance.now() - started),
    attempts: result.attempts ?? 1, flaky: Boolean(result.flaky),
    critical: item.critical, flakyBudget: item.flakyBudget,
  };
  results.push(row);
  printResultLine(row, item);
  if (row.code !== 0) {
    const output = typeof result.output === "function" ? result.output() : result.output;
    printFailureDetails(row, output);
  }
  return row.code === 0;
}


/**
 * Resource-aware DAG scheduler.
 * Resources are locked at scheduling time (not when Promise.all starts),
 * preventing same-batch resource collisions while still maximizing parallelism.
 */
async function runReadyDag(selected, inheritedState = new Map()) {
  const state = new Map(inheritedState);
  for (const item of selected) state.set(item.id, 'pending');

  // A dependency may live in an earlier phase. It must already be passed in
  // inheritedState; otherwise report a precise contract error instead of
  // misclassifying a cross-phase dependency as a runtime deadlock.
  const selectedIds = new Set(selected.map((item) => item.id));
  const missingDependencies = selected.flatMap((item) => item.deps
    .filter((dep) => !selectedIds.has(dep) && state.get(dep) !== 'passed')
    .map((dep) => `${item.id}->${dep}`));
  if (missingDependencies.length) {
    throw new Error(`TEST_DAG_MISSING_INHERITED_DEP:${missingDependencies.join(',')}`);
  }
  while ([...state.values()].some((status) => status === 'pending' || status === 'running')) {
    const batch = [];
    for (const item of selected) {
      if (state.get(item.id) !== 'pending') continue;
      if (!item.deps.every((dep) => state.get(dep) === 'passed')) continue;
      if (!canRun(item)) continue;
      lock(item);
      state.set(item.id, 'running');
      batch.push(item);
    }

    if (!batch.length) {
      const blocked = selected.filter((item) => state.get(item.id) === 'pending');
      const impossible = blocked.filter((item) => item.deps.some((dep) => ['failed', 'blocked'].includes(state.get(dep))));
      if (impossible.length) {
        impossible.forEach((item) => state.set(item.id, 'blocked'));
        continue;
      }
      throw new Error(`TEST_DAG_DEADLOCK:${blocked.map((item) => item.id).join(',')}`);
    }

    await Promise.all(batch.map(async (item) => {
      try {
        state.set(item.id, (await runOne(item)) ? 'passed' : 'failed');
      } finally {
        unlock(item);
      }
    }));

    for (const item of selected) {
      if (state.get(item.id) !== 'pending') continue;
      if (item.deps.some((dep) => ['failed', 'blocked'].includes(state.get(dep)))) state.set(item.id, 'blocked');
    }
  }
  return state;
}

async function startSharedServer() {
  if (sharedServer?.base) return sharedServer.base;
  if (!existsSync('.next/BUILD_ID')) throw new Error('SHARED_SERVER_REQUIRES_BUILD');
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const { spawn } = await import('node:child_process');
  const child = spawn(nextBin, ['start', '--port', String(port)], {
    cwd: root,
    stdio: ['ignore', 'inherit', 'inherit'],
    env: runtimeEnv({
      ...envBase(),
      NODE_ENV: 'production',
      PORT: String(port),
      AUTH_SECRET: process.env.AUTH_SECRET || 'littlewins-one-command-test-secret',
      PASSWORD_PEPPER: process.env.PASSWORD_PEPPER || DEV_PASSWORD_PEPPER,
    }),
    detached: !isWin,
    windowsHide: true,
  });

  const started = performance.now();
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null) break;
    try {
      const response = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(800) });
      if (response.ok) {
        sharedServer = { base, child };
        console.log(`[ALL] ✓ Shared production server ready: ${base} (${Math.round(performance.now() - started)}ms)`);
        return base;
      }
    } catch {}
    await sleep(120);
  }
  killTree(child);
  await waitExit(child);
  throw new Error(`SHARED_SERVER_NOT_READY:${child.exitCode ?? 'unknown'}`);
}

async function stopServer() {
  const current = sharedServer;
  sharedServer = null;
  if (!current?.child) return;
  killTree(current.child);
  await waitExit(current.child, 3000);
  if (current.child.exitCode === null) {
    killTree(current.child, 'SIGKILL');
    await waitExit(current.child, 1000);
  }
}

async function cleanup(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  await stopServer();
  process.exitCode = code;
}
process.once('SIGINT', () => void cleanup(130));
process.once('SIGTERM', () => void cleanup(143));

async function affectedIdsFromGit() {
  try {
    const { execFileSync } = await import('node:child_process');
    let raw = execFileSync('git', ['diff', '--name-only', '-z', 'HEAD'], { cwd: root, encoding: 'utf8' });
    if (!raw) raw = execFileSync('git', ['diff', '--name-only', '-z', 'HEAD~1', 'HEAD'], { cwd: root, encoding: 'utf8' });
    const changed = raw.split('\0').filter(Boolean);
    const ids = new Set(['preflight','plan-audit','codebase-audit','surface','testing-lifecycle','performance-refactor','typecheck','lint','deterministic','failure','property','race','mutation','a11y-contract','fixture','perf-report','build']);
    const addByPhase = (phases) => jobs.filter((item) => phases.includes(item.phase)).forEach((item) => ids.add(item.id));
    const has = (prefixes) => changed.some((file) => prefixes.some((prefix) => file.startsWith(prefix)));
    if (has(['app/','components/','features/','lib/'])) addByPhase(['http','browser','performance','final']);
    if (has(['db/','migrations-production/'])) addByPhase(['db','db-read','stateful','http','performance']);
    if (has(['scripts/','tests/'])) addByPhase(['static']);
    if (changed.some((file) => /(^|\/)(package(-lock)?\.json|next\.config|wrangler|open-next)/i.test(file))) addByPhase(['prepare','foundation','db','db-read','stateful','http','browser','performance','final']);
    return [...ids];
  } catch {
    return jobs.map((item) => item.id);
  }
}

function modeFromArgs() {
  if (process.argv.includes('--fast')) return 'fast';
  if (process.argv.includes('--browser')) return 'browser';
  if (process.argv.includes('--performance')) return 'performance';
  if (process.argv.includes('--release')) return 'release';
  if (process.argv.includes('--affected')) return 'affected';
  return process.env.LITTLEWINS_TEST_MODE || 'full';
}

try {
  const mode = modeFromArgs();

  // Mandatory bootstrap happens before any test work, exactly once.
  const preflight = await spawnOne(['node', 'scripts/test-runtime-preflight.mjs']);
  const preflightCode = await new Promise((resolve) => preflight.once('close', (code) => resolve(code ?? 1)));
  if (preflightCode !== 0) throw new Error('TEST_RUNTIME_PREFLIGHT_FAILED');

  const planErrors = validatePlan(jobs);
  if (planErrors.length) throw new Error(`TEST_PLAN_INVALID:${planErrors.join(',')}`);

  const selected = selectJobs({ mode, ids: mode === 'affected' ? await affectedIdsFromGit() : [] });
  const selectedIds = new Set(selected.map((item) => item.id));
  progressTotal = selected.length;
  printRunHeader(mode, selected.length);

  // Phase 1: every independent static contract in parallel; plan-audit is part of this canonical DAG.
  const staticJobs = selected.filter((item) => item.phase === 'static');
  printPhaseHeader('static', staticJobs);
  const staticState = await runReadyDag(staticJobs);
  if ([...staticState.values()].some((status) => status !== 'passed')) throw new Error('STATIC_BATCH_FAILED');

  if (mode === 'fast') {
    const totalMs = Math.round(performance.now() - startedAt);
    console.log(`\n[ALL] FINAL FAST — ${results.length} jobs passed in ${(totalMs / 1000).toFixed(1)}s`);
  } else {
    const prepareJobs = selected.filter((item) => item.phase === 'prepare' && selectedIds.has(item.id));
    printPhaseHeader('prepare', prepareJobs);
    const prepareState = await runReadyDag(prepareJobs, staticState);
    if ([...prepareState.values()].some((status) => status !== 'passed')) throw new Error('PREPARE_BATCH_FAILED');

    const needsRuntime = selected.some((item) => !['static', 'prepare'].includes(item.phase));
    if (needsRuntime && !sharedServer) await startSharedServer();

    const remaining = selected.filter((item) => !['static', 'prepare'].includes(item.phase));
    const phases = [...new Set(remaining.map((item) => item.phase))];
    const inheritedRuntimeState = new Map([...staticState, ...prepareState]);
    for (const phase of phases) {
      const phaseJobs = remaining.filter((item) => item.phase === phase);
      printPhaseHeader(phase, phaseJobs);
    }
    const runtimeState = await runReadyDag(remaining, inheritedRuntimeState);
    const blocked = [...runtimeState.entries()].filter(([, status]) => status === 'blocked').map(([id]) => id);
    // A blocked job did not execute, so it is not a test failure. Keep the root
    // failure and dependency-blocked descendants separate in both console and JSON.
    const failed = results.filter((item) => item.code !== 0);
    const overallFailed = failed.length > 0 || blocked.length > 0;

    const durationMs = Math.round(performance.now() - startedAt);
    const runtimeRegressions = collectPerformanceJobDurationVariances(
      results,
      previousRun?.results,
      jobs,
    );

    const runReport = {
      timestamp: new Date().toISOString(),
      mode,
      results,
      failed: failed.map(({ id, name, code }) => ({ id, name, code })),
      blocked,
      summary: {
        passed: results.filter((item) => item.code === 0).length,
        failed: failed.length,
        blocked: blocked.length,
      },
      status: overallFailed ? 'failed' : 'passed',
      runtimeRegressions,
      durationMs,
      planVersion: testPlanVersion,
      orchestration: {
        scheduler: 'resource-aware-dag',
        preflight: 'mandatory-first',
        d1Fixture: 'single-shared-preparation',
        performanceReports: 'single-shared-preparation',
        productionServer: 'single-shared-instance',
      },
    };
    writeFileSync(previousRunPath, JSON.stringify(runReport, null, 2));

    console.log('\n' + '═'.repeat(78));
    const passed = results.filter((item) => item.code === 0).length;
    const recovered = results.filter((item) => item.flaky).length;
    const statusText = overallFailed ? paint('red', '✗ TEST RUN FAILED') : paint('green', '✓ TEST RUN PASSED');
    console.log(` ${statusText}`);
    console.log(` ${progressBar(passed, Math.max(1, selected.length), 28)} ${paint('bold', `${passed}/${selected.length} jobs passed`)}  ${paint('dim', `${(durationMs / 1000).toFixed(1)}s total`)}`);
    console.log(` ${paint('green', `PASS ${passed}`)}  ${failed.length ? paint('red', `FAIL ${failed.length}`) : paint('dim', 'FAIL 0')}  ${blocked.length ? paint('yellow', `BLOCKED ${blocked.length}`) : paint('dim', 'BLOCKED 0')}  ${paint('dim', `EXECUTED ${results.length}/${selected.length}`)}  ${recovered ? paint('yellow', `RECOVERED ${recovered}`) : paint('dim', 'RECOVERED 0')}`);
    const stats = phaseStats();
    console.log(`\n ${paint('bold', 'Phase summary')}`);
    for (const phase of phaseOrder) {
      const row = stats.get(phase);
      if (!row) continue;
      const state = row.failed ? paint('red', `${row.passed}/${row.total}`) : paint('green', `${row.passed}/${row.total}`);
      const recovery = row.recovered ? ` ${paint('yellow', `+${row.recovered} recovered`)}` : '';
      console.log(`   ${phaseLabel(phase).padEnd(16)} ${state} jobs${recovery}`);
    }
    if (blocked.length) console.log(`\n ${paint('yellow', 'Blocked:')} ${blocked.join(', ')}`);
    if (failed.length) {
      console.log(`\n ${paint('red', 'Failures')}`);
      for (const item of failed) console.log(`   ${paint('red', '•')} ${item.name || item.id}`);
    }
    if (runtimeRegressions.length) console.log(` ${paint('yellow', 'Performance-job duration variance (>35%):')} ${runtimeRegressions.join(', ')}`);
    console.log('\n' + '─'.repeat(78));
    console.log(` ${paint('dim', `Report: ${previousRunPath}`)}`);
    console.log('═'.repeat(78));
    process.exitCode = overallFailed ? 1 : 0;
  }
} catch (error) {
  console.error(`\n[ALL] ✗ ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await stopServer();
}
