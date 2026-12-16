import { execFileSync } from 'node:child_process';
import { withD1TestLock } from './d1-test-lock.mjs';

const root = process.cwd();
const wrangler = process.platform === 'win32'
  ? `${root}/node_modules/.bin/wrangler.cmd`
  : `${root}/node_modules/.bin/wrangler`;

function run(command) {
  return execFileSync(command[0], command.slice(1), { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

await withD1TestLock(async () => {
  if (process.env.LITTLEWINS_TEST_DB_READY !== '1') run(['npm', 'run', 'db:local:reset']);
  const output = run([wrangler, 'd1', 'execute', 'littlewins-db', '--local', "--command=SELECT name, type FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name;"]);
  const forbidden = ['class_students','class_teachers','domain_events','outbox_events','aggregate_versions','user_report_summary','dashboard_summary'];
  for (const name of forbidden) if (output.includes(name)) throw new Error(`FORBIDDEN_SCHEMA_OBJECT:${name}`);
  const fts = run([wrangler, 'd1', 'execute', 'littlewins-db', '--local', "--command=SELECT sql FROM sqlite_master WHERE name='reports_search' AND type='table';"]);
  if (!fts.includes('USING fts5')) throw new Error('REPORT_SEARCH_FTS5_MISSING');
  const required = ['users','classes','programs','reports','report_activities','report_materials','report_photos','auth_rate_limits','reports_search'];
  for (const name of required) if (!output.includes(name)) throw new Error(`REQUIRED_SCHEMA_OBJECT_MISSING:${name}`);

  const indexOutput = run([wrangler, 'd1', 'execute', 'littlewins-db', '--local', "--command=SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='reports' ORDER BY name;"]);
  for (const name of ['idx_reports_student_status_date','idx_reports_teacher_date','idx_reports_teacher_status_date','idx_reports_class_date','idx_reports_class_status_date','idx_reports_program_date','idx_reports_program_status_date','idx_reports_status_date_id','idx_reports_date_id']) {
    if (!indexOutput.includes(name)) throw new Error(`REQUIRED_REPORT_INDEX_MISSING:${name}`);
  }
  console.log('[littlewins] Canonical schema integrity: PASS');
});
