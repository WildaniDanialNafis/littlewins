import { existsSync, unlinkSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { startChromium, createCdp, navigate, waitForExpression, initPageDomains } from './cdp-utils.mjs';

const sharedBase = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
const screenshotDir = join(process.cwd(), 'audit', 'browser');
mkdirSync(screenshotDir, { recursive: true });
const screenshot = join(screenshotDir, 'login.png');
const domDump = join(screenshotDir, 'login-dom.html');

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

const port = sharedBase ? null : Number(process.env.BROWSER_PORT || await freePort());
const base = sharedBase || `http://127.0.0.1:${port}`;
const nextBin = join(process.cwd(), 'node_modules', '.bin', process.platform === 'win32' ? 'next.cmd' : 'next');
const child = sharedBase ? null : spawn(nextBin, ['start', '--port', String(port)], {
  stdio: ['ignore', 'inherit', 'inherit'],
  detached: process.platform !== 'win32',
  env: process.env,
});

const cleanup = () => {
  if (!child) return;
  try {
    if (process.platform !== 'win32') process.kill(-child.pid, 'SIGTERM');
    else child.kill('SIGTERM');
  } catch {
    try { child.kill('SIGTERM'); } catch {}
  }
};
process.on('exit', cleanup);

async function waitForServer() {
  if (sharedBase) return;
  for (let i = 0; i < 60; i += 1) {
    try {
      const response = await fetch(`${base}/login`, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('BROWSER_SERVER_NOT_READY');
}

function removeScreenshot(path) {
  try {
    if (existsSync(path)) unlinkSync(path);
  } catch {}
}

try {
  await waitForServer();
  removeScreenshot(screenshot);

  const browser = await startChromium();
  const cdp = await createCdp(browser.pageWsUrl);
  try {
    await initPageDomains(cdp);
    await navigate(cdp, `${base}/login`, 15000);
    await waitForExpression(cdp, 'document.readyState === "complete" || document.readyState === "interactive"', 10000);

    const dom = await waitForExpression(
      cdp,
      'document.documentElement?.outerHTML || ""',
      10000,
      { failFast: true },
    );
    writeFileSync(domDump, dom, 'utf8');

    const capture = await cdp.sendRetry('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      captureBeyondViewport: false,
    }, { attempts: 4, timeoutMs: 10000 });
    if (!capture?.data) throw new Error('BROWSER_SCREENSHOT_DATA_MISSING');
    writeFileSync(screenshot, Buffer.from(capture.data, 'base64'));
    if (!existsSync(screenshot)) throw new Error('BROWSER_SCREENSHOT_MISSING');

    const normalized = dom.replace(/\s+/g, ' ');
    const checks = [
      ['username input', /name=["']username["']/i],
      ['password input', /name=["']password["']/i],
      ['username label', />\s*Username\s*</i],
      ['password label', />\s*Password\s*</i],
      ['login action', />\s*Masuk ke ruang belajar\s*</i],
    ];
    for (const [name, pattern] of checks) {
      if (!pattern.test(normalized)) throw new Error(`LOGIN_DOM_MISSING:${name}`);
    }

    console.log(`[BROWSER] PASS — shared browser/CDP login semantics + DOM dump + screenshot verified (${browser.chromium}).`);
  } finally {
    cdp.close();
    browser.kill();
  }
} finally {
  cleanup();
}
