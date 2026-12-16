import { mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.cwd(), 'audit', 'performance');
mkdirSync(dir, { recursive: true });

for (const name of readdirSync(dir)) {
  if (/^(full-api|realistic-load)-\d+\.json$/.test(name)) {
    try { unlinkSync(join(dir, name)); } catch {}
  }
}

console.log('[PERF-REPORT] benchmark report directory normalized for this run');
