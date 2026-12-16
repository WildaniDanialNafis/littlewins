import { mkdirSync, openSync, closeSync, unlinkSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const lockPath = resolve(root, '.wrangler', 'littlewins-d1-test.lock');
const staleMs = Number(process.env.LITTLEWINS_D1_LOCK_STALE_MS || 120000);
const sleep = (ms) => new Promise((resolvePromise) => setTimeout(resolvePromise, ms));

export async function withD1TestLock(task, { timeoutMs = 180000 } = {}) {
  mkdirSync(resolve(root, '.wrangler'), { recursive: true });
  const started = Date.now();

  while (true) {
    try {
      const fd = openSync(lockPath, 'wx');
      try {
        await task();
      } finally {
        closeSync(fd);
        try { unlinkSync(lockPath); } catch {}
      }
      return;
    } catch (error) {
      if (error?.code !== 'EEXIST') throw error;
      let stale;
      try { stale = Date.now() - statSync(lockPath).mtimeMs > staleMs; } catch { stale = true; }
      if (stale) {
        try { unlinkSync(lockPath); } catch {}
        continue;
      }
      if (Date.now() - started >= timeoutMs) throw new Error('D1_TEST_LOCK_TIMEOUT', { cause: error });
      await sleep(120);
    }
  }
}
