import { execFileSync } from 'node:child_process';
import { withD1TestLock } from './d1-test-lock.mjs';

const root = process.cwd();
const wrangler = process.platform === 'win32'
  ? `${root}/node_modules/.bin/wrangler.cmd`
  : `${root}/node_modules/.bin/wrangler`;

function run(sql) {
  let lastError;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return execFileSync(wrangler, ['d1', 'execute', 'littlewins-db', '--local', `--command=${sql}`], {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'inherit'],
      });
    } catch (error) {
      lastError = error;
      if (attempt === 4) break;
      const delayMs = 150 * (2 ** attempt);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delayMs);
    }
  }
  throw lastError;
}

await withD1TestLock(async () => {
  const checks = [
    ['student scoped cursor', "EXPLAIN QUERY PLAN SELECT r.id, r.report_date FROM reports r WHERE r.student_id = 1 AND r.status = 'completed' ORDER BY r.report_date DESC, r.id DESC LIMIT 51;", 'idx_reports_student_status_date'],
    ['teacher scoped cursor', "EXPLAIN QUERY PLAN SELECT r.id, r.report_date FROM reports r WHERE r.teacher_id = 2 ORDER BY r.report_date DESC, r.id DESC LIMIT 51;", 'idx_reports_teacher_date'],
    ['class filter cursor', "EXPLAIN QUERY PLAN SELECT r.id, r.report_date FROM reports r WHERE r.class_id = 1 ORDER BY r.report_date DESC, r.id DESC LIMIT 51;", 'idx_reports_class_date'],
    ['program filter cursor', "EXPLAIN QUERY PLAN SELECT r.id, r.report_date FROM reports r WHERE r.program_id = 1 ORDER BY r.report_date DESC, r.id DESC LIMIT 51;", 'idx_reports_program_date'],
    ['status cursor', "EXPLAIN QUERY PLAN SELECT r.id, r.report_date FROM reports r WHERE r.status = 'completed' ORDER BY r.report_date DESC, r.id DESC LIMIT 51;", 'idx_reports_status_date_id'],
    ['global cursor', "EXPLAIN QUERY PLAN SELECT r.id, r.report_date FROM reports r ORDER BY r.report_date DESC, r.id DESC LIMIT 51;", 'idx_reports_date_id'],
  ];

  for (const [name, sql, expected] of checks) {
    const output = run(sql);
    if (!output.includes(expected)) throw new Error(`QUERY_PLAN_INDEX_MISSING:${name}:${expected}`);
    if (/SCAN\s+reports(?:\s|$)/i.test(output) && !/USING(?:\s+COVERING)?\s+INDEX\s+/i.test(output)) {
      throw new Error(`QUERY_PLAN_FULL_SCAN:${name}`);
    }
  }

  console.log('[littlewins] DB query plan/index checks: PASS');
});
