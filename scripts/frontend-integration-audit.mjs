import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const reportsPage = read('components/reports/reports-page.tsx');
const clientApi = read('lib/client-api.ts');
const simulation = read('components/simulation/simulation-provider.tsx');

const checks = [
  ['reports page uses paginated API', reportsPage.includes('listReportsPage')],
  ['reports search uses API', reportsPage.includes('searchReports')],
  ['reports page avoids synchronous loading setState in effect', !/useEffect\([\s\S]*?setLoadingPage\(/.test(reportsPage)],
  ['client API exposes dashboard summary', clientApi.includes('getDashboardSummary')],
  ['client API maps report scope ids', ['studentId', 'teacherId', 'classId', 'programId'].every((key) => clientApi.includes(key))],
  ['simulation provider marks API as source', simulation.includes('dataSource: "api"')],
  ['simulation provider has API refresh', simulation.includes('refreshFromApi')],
];

const failed = checks.filter(([, ok]) => !ok);
if (failed.length) {
  for (const [name] of failed) console.error(`[littlewins] FRONTEND_INTEGRATION_CHECK_FAILED:${name}`);
  process.exit(1);
}
console.log('[littlewins] Frontend integration audit: PASS');
