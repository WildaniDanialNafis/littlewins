import fs from 'node:fs';
import path from 'node:path';
const file = path.resolve('lib/db/repositories/reports.ts');
const source = fs.readFileSync(file, 'utf8');
if (source.includes('last_insert_rowid(), ?') || source.includes('(last_insert_rowid(), ?)')) {
  throw new Error('REPORT_CHILD_CREATE_USES_UNSAFE_LAST_INSERT_ROWID');
}
if (!source.includes('const [reportResult] = await db.batch([reportInsert]);')) {
  throw new Error('REPORT_CREATE_INSERT_NOT_ISOLATED');
}
if (!source.includes('flatMap((item) => [reportId, item.title])')) {
  throw new Error('REPORT_CHILD_ROWS_NOT_BOUND_TO_REPORT_ID');
}
console.log('[littlewins] report child-create safety audit: PASS');
