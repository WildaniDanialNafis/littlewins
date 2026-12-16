import { spawn } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import net from 'node:net';
import { execFileSync } from 'node:child_process';

const isExecutableFile = (path) => {
  try { return existsSync(path) && statSync(path).isFile(); } catch { return false; }
};

function walkForChrome(root, depth = 0, maxDepth = 6) {
  if (!root || depth > maxDepth) return null;
  let entries;
  try { entries = readdirSync(root, { withFileTypes: true }); } catch { return null; }
  for (const entry of entries) {
    const full = join(root, entry.name);
    if (entry.isFile() && ['chrome', 'chromium', 'chrome-headless-shell'].includes(entry.name) && isExecutableFile(full)) return full;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const found = walkForChrome(join(root, entry.name), depth + 1, maxDepth);
    if (found) return found;
  }
  return null;
}

function commandPath(command) {
  try {
    const value = execFileSync('sh', ['-lc', `command -v ${command}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return value && isExecutableFile(value) ? value : null;
  } catch { return null; }
}

export function findChromium() {
  const explicit = [process.env.CHROMIUM_PATH, process.env.GOOGLE_CHROME_BIN, process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE].filter(Boolean);
  const candidates = [...explicit, '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/local/bin/chromium', '/usr/local/bin/google-chrome', '/snap/bin/chromium'];
  for (const candidate of candidates) {
    if (candidate.includes('/') && isExecutableFile(candidate)) return candidate;
    if (!candidate.includes('/')) { const resolved = commandPath(candidate); if (resolved) return resolved; }
  }
  const home = homedir();
  for (const root of [process.env.PLAYWRIGHT_BROWSERS_PATH, join(home, '.cache', 'ms-playwright'), join(home, '.local', 'share', 'playwright'), join(tmpdir(), 'ms-playwright')].filter(Boolean)) {
    const found = walkForChrome(root);
    if (found) return found;
  }
  return null;
}

export async function freePort() {
  return await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : null;
      server.close(() => port ? resolve(port) : reject(new Error('FREE_PORT_UNAVAILABLE')));
    });
  });
}

export async function startChromium() {
  const chromium = findChromium();
  if (!chromium) throw new Error('CHROMIUM_NOT_FOUND: set CHROMIUM_PATH or install Chromium/Playwright browser');
  const port = await freePort();
  const userDataDir = join(tmpdir(), `littlewins-cdp-${process.pid}-${Date.now()}`);
  const child = spawn(chromium, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars', '--disable-background-networking', '--disable-component-update', '--disable-default-apps', '--no-first-run', '--no-default-browser-check', '--disable-features=Translate,MediaRouter', `--remote-debugging-port=${port}`, `--user-data-dir=${userDataDir}`, 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
  const kill = () => { try { child.kill('SIGTERM'); } catch {} };
  let wsUrl = null; let exited = false;
  child.once('exit', () => { exited = true; });
  for (let i = 0; i < 120; i += 1) {
    if (exited) break;
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(700) });
      if (response.ok) { wsUrl = (await response.json()).webSocketDebuggerUrl; break; }
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  if (!wsUrl) { kill(); throw new Error(`CDP_NOT_READY:${chromium}`); }
  let pageWsUrl = null;
  for (let i = 0; i < 60 && !pageWsUrl; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(700) });
      if (response.ok) {
        const targets = await response.json();
        pageWsUrl = targets.find((target) => target?.type === 'page' && target?.webSocketDebuggerUrl)?.webSocketDebuggerUrl || null;
      }
    } catch {}
    if (!pageWsUrl) await new Promise((r) => setTimeout(r, 60));
  }
  if (!pageWsUrl) { kill(); throw new Error(`CDP_PAGE_TARGET_NOT_READY:${chromium}`); }
  return { child, wsUrl, pageWsUrl, port, kill, chromium, userDataDir };
}

export async function createCdp(wsUrl) {
  const socket = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const rejectAll = (error) => { for (const [requestId, item] of pending) { clearTimeout(item.timer); item.reject(error); pending.delete(requestId); } };
  socket.addEventListener('close', () => rejectAll(new Error('CDP_SOCKET_CLOSED')));
  socket.addEventListener('error', () => rejectAll(new Error('CDP_SOCKET_ERROR')));
  socket.addEventListener('message', (event) => {
    try {
      const message = JSON.parse(event.data);
      if (!message?.id || !pending.has(message.id)) return;
      const item = pending.get(message.id); pending.delete(message.id); clearTimeout(item.timer);
      if (message.error) item.reject(new Error(message.error.message || `CDP_ERROR:${message.error.code ?? 'unknown'}`));
      else item.resolve(message.result);
    } catch {}
  });
  const send = (method, params = {}, timeoutMs = 10000) => new Promise((resolve, reject) => {
    const requestId = ++id;
    const timer = setTimeout(() => { pending.delete(requestId); reject(new Error(`CDP_COMMAND_TIMEOUT:${method}`)); }, timeoutMs);
    pending.set(requestId, { resolve, reject, timer });
    try { socket.send(JSON.stringify({ id: requestId, method, params })); }
    catch (error) { clearTimeout(timer); pending.delete(requestId); reject(error); }
  });
  const sendRetry = async (method, params = {}, options = {}) => {
    const attempts = Math.max(1, Number(options.attempts || 3));
    const timeoutMs = Math.max(1000, Number(options.timeoutMs || 8000));
    let lastError;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try { return await send(method, params, timeoutMs); }
      catch (error) { lastError = error; if (attempt < attempts) await new Promise((r) => setTimeout(r, Math.min(250 * attempt, 750))); }
    }
    throw lastError || new Error(`CDP_COMMAND_FAILED:${method}`);
  };
  return { send, sendRetry, close: () => { rejectAll(new Error('CDP_CLOSED')); try { socket.close(); } catch {} } };
}

export async function initPageDomains(cdp) {
  for (const method of ['Page.enable', 'Runtime.enable', 'Network.enable', 'Performance.enable']) {
    try { await cdp.sendRetry(method, {}, { attempts: 3, timeoutMs: 5000 }); }
    catch (error) {
      if (method === 'Network.enable' && /not found|Network/i.test(error?.message || '')) throw error;
      throw new Error(`CDP_INIT_FAILED:${method}:${error?.message || error}`, { cause: error });
    }
  }
}

export function parseCookiePair(cookieHeader) {
  const first = String(cookieHeader || '').split(';')[0].trim();
  const index = first.indexOf('=');
  if (index < 1) return null;
  return { name: first.slice(0, index), value: first.slice(index + 1) };
}

export async function replaceSessionCookie(cdp, cookieHeader, { domain = '127.0.0.1', path = '/' } = {}) {
  const next = parseCookiePair(cookieHeader);
  const knownName = process.env.LITTLEWINS_SESSION_COOKIE_NAME || 'littlewins-session';
  const previousName = process.env.LITTLEWINS_PREVIOUS_SESSION_COOKIE_NAME;
  // Always remove both the canonical application cookie and the last injected
  // cookie. This prevents stale identities from surviving role switches.
  const namesToDelete = [...new Set([knownName, previousName, next?.name].filter(Boolean))];
  for (const name of namesToDelete) {
    try { await cdp.sendRetry('Network.deleteCookies', { name, domain, path }, { attempts: 2, timeoutMs: 4000 }); } catch {}
  }
  if (!next) return;
  const result = await cdp.sendRetry('Network.setCookie', {
    name: next.name, value: next.value, domain, path, httpOnly: true, sameSite: 'Lax', secure: false,
  }, { attempts: 4, timeoutMs: 5000 });
  if (result?.success === false) throw new Error('COOKIE_SET_FAILED');
  process.env.LITTLEWINS_PREVIOUS_SESSION_COOKIE_NAME = next.name;
}

export async function waitForExpression(cdp, expression, timeoutMs = 15000, options = {}) {
  const started = Date.now();
  let lastError = null;
  const transientRetries = Math.max(0, Number(options.transientRetries ?? 2));
  let transientFailures = 0;
  while (Date.now() - started < timeoutMs) {
    try {
      const remaining = Math.max(750, Math.min(2500, timeoutMs - (Date.now() - started)));
      const result = await cdp.sendRetry('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
        userGesture: false,
      }, { attempts: 2, timeoutMs: remaining });
      if (result?.exceptionDetails) {
        const description = result.exceptionDetails?.exception?.description || result.exceptionDetails?.text || 'CDP_RUNTIME_EVALUATION_FAILED';
        lastError = new Error(description);
        transientFailures += 1;
        if (transientFailures > transientRetries && options.failFast === true) throw lastError;
      } else if (result?.result?.value !== undefined && result.result.value) {
        return result.result.value;
      }
    } catch (error) {
      lastError = error;
      transientFailures += 1;
      const message = String(error?.message || error);
      if (options.failFast === true && !/Target closed|detached|Cannot find context/i.test(message)) throw error;
    }
    await new Promise((r) => setTimeout(r, Math.min(160, 80 + transientFailures * 20)));
  }
  throw new Error(`CDP_EXPRESSION_TIMEOUT:${lastError?.message || 'condition-not-met'}`);
}

export async function navigate(cdp, url, timeoutMs = 15000) {
  await initPageDomains(cdp);
  await cdp.sendRetry('Page.navigate', { url }, { attempts: 4, timeoutMs: 8000 });
  await waitForExpression(cdp, 'location.href.length > 0 && (document.readyState === "complete" || document.readyState === "interactive")', timeoutMs, { transientRetries: 4 });
  await waitForExpression(cdp, '!!document && !!document.documentElement && !!document.body', Math.min(7000, timeoutMs), { transientRetries: 3 });
  await new Promise((r) => setTimeout(r, 120));
}
