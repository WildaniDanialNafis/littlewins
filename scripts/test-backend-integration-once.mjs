import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import net from 'node:net';
import { performance } from 'node:perf_hooks';
import { DEV_PASSWORD_PEPPER } from './dev-auth-config.mjs';

const root = process.cwd();
const isWindows = process.platform === 'win32';
const nextBin = `${root}/node_modules/.bin/${isWindows ? 'next.cmd' : 'next'}`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const sharedBaseFromEnv = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');

const preServer = [
  ['Frontend integration', ['npm', 'run', 'test:frontend:integration']],
  ['Frontend experience', ['npm', 'run', 'test:frontend:experience']],
  ['Frontend tables', ['npm', 'run', 'test:frontend:tables']],
  ['Frontend hydration', ['npm', 'run', 'test:frontend:hydration']],
  ['Dev auth environment', ['npm', 'run', 'test:dev-auth-environment']],
  ['Dev auth contract', ['npm', 'run', 'test:dev-auth-contract']],
  ['Local auth bootstrap', ['npm', 'run', 'test:local-auth-bootstrap']],
  ['Local seed idempotency', ['npm', 'run', 'test:local-seed-idempotency']],
  ['Local seed runtime', ['npm', 'run', 'test:local-seed-runtime']],
  ['Schema integrity', ['npm', 'run', 'test:schema']],
  ['DB query plans', ['npm', 'run', 'test:db:plans']],
  ['Backend static audit', ['npm', 'run', 'test:backend:static']],
  ['Test harness audit', ['npm', 'run', 'test:test-harness']],
  ['E2E session lifecycle audit', ['npm', 'run', 'test:e2e:session-lifecycle']],
  ['Backend scale audit', ['npm', 'run', 'test:backend:scale-audit']],
  ['Build reuse audit', ['node', 'scripts/build-ci-once.mjs']],
];

const serverPhase = [
  ['Local dev bootstrap smoke', ['npm', 'run', 'test:local-dev-bootstrap-smoke']],
  ['Backend smoke', ['npm', 'run', 'test:backend']],
  ['Backend full E2E', ['npm', 'run', 'test:backend:full']],
];

const envBase = {
  ...process.env,
  LITTLEWINS_TEST_DB_READY: '1',
  LITTLEWINS_SKIP_DB_RESEED: '1',
  LITTLEWINS_SHARED_FIXTURE: '1',
  LITTLEWINS_CI_REUSE_BUILD: '1',
};

const run = (cmd, args, env = envBase) => new Promise((resolve) => {
  const child = spawn(cmd, args, { cwd: root, stdio: 'inherit', env, shell: isWindows, windowsHide: true, detached: !isWindows });
  let settled = false;
  const finish = (code) => { if (settled) return; settled = true; resolve(Number.isFinite(code) ? code : 1); };
  child.once('close', finish);
  child.once('error', () => finish(1));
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

const stopTree = async (child) => {
  if (!child || child.exitCode !== null) return;
  try {
    if (isWindows) {
      const killer = spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
      await new Promise((resolve) => killer.once('close', resolve));
    } else {
      try { process.kill(-child.pid, 'SIGTERM'); } catch { try { child.kill('SIGTERM'); } catch {} }
    }
  } catch {}
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 3000);
    child.once('close', () => { clearTimeout(timer); resolve(); });
  });
  if (child.exitCode === null) {
    try {
      if (isWindows) {
        const killer = spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
        await new Promise((resolve) => killer.once('close', resolve));
      } else process.kill(-child.pid, 'SIGKILL');
    } catch {}
  }
};

const runStage = async (name, command) => {
  const [cmd, ...args] = command;
  const started = performance.now();
  console.log(`\n[BACKEND-ALL] ▶ ${name}`);
  const code = await run(cmd, args);
  const ms = Math.round(performance.now() - started);
  if (code !== 0) {
    console.error(`[BACKEND-ALL] ✗ ${name} (${ms}ms)`);
    return false;
  }
  console.log(`[BACKEND-ALL] ✓ ${name} (${ms}ms)`);
  return true;
};

for (const stage of preServer) {
  if (!(await runStage(stage[0], stage[1]))) process.exit(1);
}

let server = null;
try {
  const port = await freePort();
  const base = sharedBaseFromEnv || `http://127.0.0.1:${port}`;
  if (sharedBaseFromEnv) {
    console.log(`[BACKEND-ALL] ✓ Reusing shared production server: ${base}`);
  } else {
    if (!existsSync('.next/BUILD_ID')) throw new Error('SHARED_SERVER_REQUIRES_BUILD');
    server = spawn(nextBin, ['start', '--port', String(port)], {
      cwd: root,
      stdio: 'inherit',
      detached: !isWindows,
      windowsHide: true,
      env: {
        ...envBase,
        NODE_ENV: 'production',
        PORT: String(port),
        AUTH_SECRET: process.env.AUTH_SECRET || 'littlewins-one-command-test-secret',
        PASSWORD_PEPPER: process.env.PASSWORD_PEPPER || DEV_PASSWORD_PEPPER,
      },
    });
    let ready = false;
    for (let i = 0; i < 80; i += 1) {
      if (server.exitCode !== null) break;
      try {
        const response = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(800) });
        if (response.ok) { ready = true; break; }
      } catch {}
      await sleep(150);
    }
    if (!ready) throw new Error(`SHARED_SERVER_NOT_READY:${server.exitCode ?? 'unknown'}`);
    console.log(`[BACKEND-ALL] ✓ Shared production server ready: ${base}`);
  }

  const serverEnv = { ...envBase, LITTLEWINS_SHARED_SERVER_URL: base };
  for (const [name, command] of serverPhase) {
    const [cmd, ...args] = command;
    const started = performance.now();
    console.log(`\n[BACKEND-ALL] ▶ ${name}`);
    const code = await run(cmd, args, serverEnv);
    const ms = Math.round(performance.now() - started);
    if (code !== 0) {
      console.error(`[BACKEND-ALL] ✗ ${name} (${ms}ms)`);
      process.exit(1);
    }
    console.log(`[BACKEND-ALL] ✓ ${name} (${ms}ms)`);
  }
} finally {
  await stopTree(server);
}

console.log('\n[BACKEND-ALL] PASS — backend/integration suite completed with one D1 fixture and one production server.');
