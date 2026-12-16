import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const required = ['package.json','app','components','db/schema.sql','db/seed.sql','lib/db/get-db.ts'];
for (const p of required) if (!fs.existsSync(path.join(root,p))) throw new Error(`REQUIRED_MISSING:${p}`);

const legacyMarkers = [
  'class_students', 'class_teachers', 'domain_events', 'outbox_events',
  'aggregate_versions', 'dashboard_summary', 'user_report_summary'
];
const runtimeFiles = [];
function walkRuntime(dir){
  for(const name of fs.readdirSync(dir,{withFileTypes:true})){
    const full=path.join(dir,name.name);
    if(name.isDirectory()) walkRuntime(full); else runtimeFiles.push(full);
  }
}
walkRuntime(path.join(root,'app')); walkRuntime(path.join(root,'lib')); walkRuntime(path.join(root,'db'));
for(const marker of legacyMarkers){
  for(const file of runtimeFiles){
    const text=fs.readFileSync(file,'utf8');
    if(text.includes(marker)) throw new Error(`LEGACY_RUNTIME_REFERENCE:${marker}:${path.relative(root,file)}`);
  }
}
const logoutTest = read('scripts/backend-e2e-test.mjs');
if(!logoutTest.includes('LOGOUT_SESSION_INVALIDATION')) throw new Error('LOGOUT_E2E_GUARD_MISSING');
const staticAudit = read('scripts/backend-static-audit.mjs');
if(!staticAudit.includes('readFileSync')) throw new Error('STATIC_AUDIT_FS_MISSING');
const schema = read('db/schema.sql');
if (!schema.includes('CREATE VIRTUAL TABLE IF NOT EXISTS reports_search USING fts5')) throw new Error('REPORT_SEARCH_FTS_SCHEMA_MISSING');
if (!schema.includes("tokenize = 'unicode61 remove_diacritics 2'")) throw new Error('REPORT_SEARCH_FTS_TOKENIZER_MISSING');
console.log('[littlewins] Backend scale audit: PASS');
