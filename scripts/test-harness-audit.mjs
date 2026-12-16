import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else if (p.endsWith('.mjs')) out.push(p);
  }
  return out;
}

const files = walk('scripts');
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  if (/\bfs\.readFileSync\b/.test(text) && !/from ['"]node:fs['"]/.test(text)) {
    throw new Error(`TEST_HARNESS_FS_IMPORT_MISSING:${file}`);
  }
  if (/\bpath\.join\b/.test(text) && !/from ['"]node:path['"]/.test(text)) {
    throw new Error(`TEST_HARNESS_PATH_IMPORT_MISSING:${file}`);
  }
}
const orchestrator = readFileSync('scripts/test-one-command.mjs', 'utf8');
if (!orchestrator.includes("const overallFailed = failed.length > 0 || blocked.length > 0")) {
  throw new Error('TEST_RUNNER_ROOT_FAILURE_AND_BLOCKED_SUMMARY_MISSING');
}
if (orchestrator.includes("failed.push(...blocked.map")) {
  throw new Error('TEST_RUNNER_MUST_NOT_COUNT_BLOCKED_JOBS_AS_EXECUTED_FAILURES');
}
console.log('[littlewins] Test harness static audit: PASS');
