import { execFileSync } from 'node:child_process';

const run = (args) => execFileSync('npx', ['wrangler', 'd1', 'execute', 'littlewins-db', '--local', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
run(['--command=PRAGMA optimize;']);
const schema = run(['--command="SELECT name, type FROM sqlite_master WHERE name NOT LIKE \'sqlite_%\' ORDER BY type,name;"']);
for (const required of ['users', 'classes', 'programs', 'reports', 'report_activities', 'report_materials', 'report_photos']) {
  if (!schema.includes(required)) throw new Error(`REQUIRED_SCHEMA_OBJECT_MISSING:${required}`);
}
for (const [name, sql, expected] of [
  ['student reports', "EXPLAIN QUERY PLAN SELECT id FROM reports WHERE student_id = 1 AND status='completed' ORDER BY report_date DESC, id DESC LIMIT 51;", 'idx_reports_student_status_date'],
  ['teacher reports', "EXPLAIN QUERY PLAN SELECT id FROM reports WHERE teacher_id = 2 ORDER BY report_date DESC, id DESC LIMIT 51;", 'idx_reports_teacher_date'],
  ['global reports', "EXPLAIN QUERY PLAN SELECT id FROM reports ORDER BY report_date DESC, id DESC LIMIT 51;", 'idx_reports_date_id'],
]) {
  const out = run([`--command=${sql}`]);
  if (!out.includes(expected)) throw new Error(`QUERY_PLAN_INDEX_MISSING:${name}:${expected}`);
  const planRows = out.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const suspiciousScan = planRows.some((line) => /SCAN\s+reports(?:\s|$)/i.test(line) && !/USING(?:\s+COVERING)?\s+INDEX\s+/i.test(line));
  if (suspiciousScan) throw new Error(`QUERY_PLAN_FULL_SCAN:${name}`);
}
console.log('[littlewins] DB/schema/index guard: PASS');
