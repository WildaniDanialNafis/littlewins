import { spawn } from 'node:child_process';
import { mkdirSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const reportDir = join(root, 'audit', 'test-runner');
mkdirSync(reportDir, { recursive: true });

const nodeBin = process.execPath;
const npmExecPath = process.env.npm_execpath || '';
const resolveCommand = (command) => {
  const [bin, ...args] = command;
  if (bin === 'node') return [nodeBin, ...args];
  if (bin === 'npm' && npmExecPath) return [nodeBin, npmExecPath, ...args];
  return [bin, ...args];
};

const shouldRetry = (text, patterns = []) => patterns.length > 0 && patterns.some((pattern) => text.includes(pattern));
const run = (command, env, timeoutMs, capture = false) => new Promise((resolve) => {
  const [bin, ...args] = resolveCommand(command);
  const child = spawn(bin, args, { cwd: root, env, stdio: ['ignore','pipe','pipe'], shell: process.platform === 'win32' });
  let output = '';
  let timedOut = false;
  const onData = (chunk) => { const text = chunk.toString(); output += text; if (!capture) process.stdout.write(text); };
  child.stdout.on('data', onData); child.stderr.on('data', onData);
  const timer = setTimeout(() => { timedOut = true; child.kill('SIGTERM'); setTimeout(() => child.kill('SIGKILL'), 750); }, timeoutMs);
  child.once('close', (code) => { clearTimeout(timer); resolve({ code: timedOut ? 124 : Number(code ?? 1), output, timedOut }); });
});

export async function runResilientJob(job, env, options = {}) {
  const maxAttempts = 1 + Math.max(0, Number(options.retries ?? job.retries ?? 0));
  const started = Date.now();
  let previous = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const result = await run(job.command, env, job.timeoutMs, Boolean(options.capture));
    if (result.code === 0) return { ...result, attempts: attempt, flaky: attempt > 1, elapsedMs: Date.now() - started };
    previous = result;
    if (attempt >= maxAttempts || !shouldRetry(result.output, options.retryOn ?? job.retryOn ?? [])) break;
    appendFileSync(join(reportDir, 'retry-events.log'), `${new Date().toISOString()}\t${job.id}\tattempt=${attempt}\tretrying\n`);
  }
  return { ...previous, attempts: maxAttempts, flaky: false, elapsedMs: Date.now() - started };
}
