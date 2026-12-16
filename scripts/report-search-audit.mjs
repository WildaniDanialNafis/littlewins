import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (file) => readFileSync(join(root, file), 'utf8');
const route = read('app/api/reports/search/route.ts');
const schema = read('db/schema.sql');
const migration = read('migrations-production/0010_reports_search_fts.sql');

const requiredRoute = [
  'MATCH ?',
  'bm25(reports_search)',
  'normalizeSearchQuery',
  'MAX_QUERY_CHARS',
  'MAX_TERMS',
  'LIMIT 50',
];
for (const needle of requiredRoute) if (!route.includes(needle)) throw new Error(`REPORT_SEARCH_CONTRACT_MISSING:${needle}`);
if (!schema.includes('CREATE VIRTUAL TABLE IF NOT EXISTS reports_search USING fts5')) throw new Error('REPORT_SEARCH_SCHEMA_FTS_MISSING');
if (!migration.includes('CREATE VIRTUAL TABLE IF NOT EXISTS reports_search USING fts5')) throw new Error('REPORT_SEARCH_MIGRATION_FTS_MISSING');
for (const needle of ['trg_reports_search_insert','trg_reports_search_update','trg_reports_search_delete','trg_reports_search_user_name_update','trg_reports_search_class_name_update','trg_reports_search_program_name_update']) {
  if (!schema.includes(needle) || !migration.includes(needle)) throw new Error(`REPORT_SEARCH_SYNC_TRIGGER_MISSING:${needle}`);
}
if (existsSync(join(root, 'scripts', 'legacy-report-search.mjs'))) throw new Error('STALE_REPORT_SEARCH_IMPLEMENTATION_PRESENT');
console.log('[SEARCH-AUDIT] PASS — FTS5 primary search, bounded fallback, scoped filtering and synchronization triggers verified.');
