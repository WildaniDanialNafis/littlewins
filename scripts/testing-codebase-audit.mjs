import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const failures = [];
const checked = [];
const text = (file) => readFileSync(join(root, file), 'utf8');

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.wrangler'].includes(entry.name)) continue;
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) walk(abs, out);
    else if ((entry.name.endsWith('.mjs') || entry.name.endsWith('.js')) && (dir.includes('scripts') || dir.includes('tests'))) out.push(relative(root, abs));
  }
  return out;
}

const files = walk(join(root, 'scripts')).concat(walk(join(root, 'tests')));
for (const file of files) checked.push(file);

// Detect stale cookie defaults in executable source, not in audit assertions themselves.
// Audit scripts are allowed to mention the forbidden pattern as data used by the auditor.
const executableCookieSources = [
  'scripts/cdp-utils.mjs',
  'scripts/browser-full-feature.mjs',
  'scripts/accessibility-journey.mjs',
  'scripts/client-performance.mjs',
  'scripts/api-performance-full.mjs',
];
for (const file of executableCookieSources) {
  if (!existsSync(join(root, file))) { failures.push(`MISSING_COOKIE_SOURCE:${file}`); continue; }
  const body = text(file);
  if (/LITTLEWINS_SESSION_COOKIE_NAME\s*\|\|\s*['"]session['"]/.test(body)) failures.push(`STALE_COOKIE_DEFAULT:${file}`);
}

const requiredSharedServer = [
  'scripts/smoke-backend.mjs',
  'scripts/backend-e2e-test.mjs',
  'scripts/http-performance.mjs',
  'scripts/browser-smoke.mjs',
  'scripts/local-dev-bootstrap-smoke.mjs',
  'scripts/client-performance.mjs',
  'scripts/api-performance-full.mjs',
  'scripts/load-realism.mjs',
  'scripts/full-feature-e2e.mjs',
  'scripts/feature-behavior-matrix.mjs',
  'scripts/failure-recovery-matrix.mjs',
  'scripts/accessibility-journey.mjs',
  'scripts/visual-integrity-regression.mjs',
];
for (const file of requiredSharedServer) {
  if (!existsSync(join(root, file))) failures.push(`MISSING_TEST_SCRIPT:${file}`);
  else if (!text(file).includes('LITTLEWINS_SHARED_SERVER_URL')) failures.push(`SHARED_SERVER_CONTRACT_MISSING:${file}`);
}

const browserScripts = [
  'scripts/browser-full-feature.mjs',
  'scripts/visual-integrity-regression.mjs',
  'scripts/accessibility-journey.mjs',
  'scripts/client-performance.mjs',
];
for (const file of browserScripts) {
  const body = text(file);
  if (!body.includes('startChromium')) failures.push(`BROWSER_ISOLATION_ENTRY_MISSING:${file}`);
}

const orchestrator = text('scripts/test-one-command.mjs');
const { jobs: planJobs } = await import('./test-plan.mjs');
for (const token of ['runReadyDag', 'activeResources', 'LITTLEWINS_SHARED_SERVER_URL', '--fast', '--affected', '--release']) {
  if (!orchestrator.includes(token)) failures.push(`ORCHESTRATOR_CONTRACT_MISSING:${token}`);
}
if (!orchestrator.includes('validatePlan(jobs)')) failures.push('CANONICAL_PLAN_VALIDATION_MISSING');
if (!orchestrator.includes('startSharedServer')) failures.push('SHARED_SERVER_ORCHESTRATION_MISSING');
if (!orchestrator.includes('scripts/test-runtime-preflight.mjs')) failures.push('DEPENDENCY_PREFLIGHT_MISSING');
if (!planJobs.some((job) => job.id === 'performance-regression')) failures.push('PERFORMANCE_REGRESSION_JOB_MISSING');
if (!planJobs.some((job) => job.id === 'perf-report')) failures.push('PERFORMANCE_REPORT_PREPARATION_MISSING');
if (!planJobs.some((job) => job.id === 'fixture')) failures.push('D1_FIXTURE_PREPARATION_MISSING');
if (!planJobs.some((job) => job.id === 'report-search-audit')) failures.push('REPORT_SEARCH_AUDIT_MISSING');
if (!existsSync(join(root, 'scripts', 'report-search-audit.mjs'))) failures.push('REPORT_SEARCH_AUDIT_SCRIPT_MISSING');

const cdp = text('scripts/cdp-utils.mjs');
if (!cdp.includes('Network.deleteCookies') || !cdp.includes('Network.setCookie')) failures.push('CDP_COOKIE_LIFECYCLE_MISSING');

const plan = text('scripts/test-plan.mjs');
if (!plan.includes('export const jobs')) failures.push('CANONICAL_TEST_PLAN_MISSING');
if (!plan.includes('validatePlan')) failures.push('TEST_PLAN_VALIDATOR_MISSING');
if (!existsSync(join(root, 'scripts', 'test-flaky.mjs'))) failures.push('FLAKY_RUNNER_MISSING');
if (!existsSync(join(root, 'scripts', 'test-affected.mjs'))) failures.push('AFFECTED_SELECTOR_MISSING');
if (!existsSync(join(root, 'scripts', 'performance-regression-audit.mjs'))) failures.push('PERFORMANCE_REGRESSION_AUDIT_MISSING');

const packageJson = JSON.parse(text('package.json'));
const scripts = packageJson.scripts ?? {};
if (scripts.test !== 'node scripts/test-one-command.mjs') failures.push('CANONICAL_NPM_TEST_ENTRYPOINT_MISSING');
if (scripts['test:all'] !== scripts.test || scripts['test:full'] !== scripts.test) failures.push('DUPLICATE_TEST_ENTRYPOINT_DRIFT');
for (const required of ['test:all', 'test:surface', 'test:deterministic', 'test:failure', 'test:property', 'test:race', 'test:security', 'test:feature-matrix', 'test:failure-recovery', 'test:accessibility', 'test:full-browser', 'test:api-performance-full', 'test:load-realism']) {
  if (!scripts[required]) failures.push(`NPM_SCRIPT_CONTRACT_MISSING:${required}`);
}

const appAuth = text('lib/server/auth.ts');
if (!appAuth.includes('const COOKIE_NAME = "littlewins-session"')) failures.push('APP_SESSION_COOKIE_CANONICAL_MISSING');
const cdpCookie = text('scripts/cdp-utils.mjs');
if (!cdpCookie.includes("process.env.LITTLEWINS_SESSION_COOKIE_NAME || 'littlewins-session'")) failures.push('CDP_SESSION_COOKIE_CANONICAL_MISSING');
if (!cdpCookie.includes('Network.deleteCookies') || !cdpCookie.includes('Network.setCookie')) failures.push('CDP_COOKIE_REPLACEMENT_INCOMPLETE');
if (!cdpCookie.includes("sameSite: 'Lax'")) failures.push('CDP_COOKIE_POLICY_MISSING');
if (!cdp.includes("sameSite: 'Lax'")) failures.push('CDP_COOKIE_SAMESITE_MISSING');

const perf = text('scripts/performance-quality-audit.mjs');
if (!perf.includes('pickNewest')) failures.push('PERFORMANCE_REPORT_SELECTION_MISSING');
if (!perf.includes('Missing benchmark metrics fail closed') && !perf.includes('metric(q.waveRpsP05, 0)')) failures.push('PERFORMANCE_FAIL_CLOSED_CONTRACT_MISSING');

if (failures.length) throw new Error(`TESTING_CODEBASE_AUDIT_FAILED:${failures.join(',')}`);
console.log(`[TESTING-CODEBASE] PASS — audited ${checked.length} testing/audit scripts across orchestration, DB lifecycle, browser isolation, session handling, and performance reporting.`);
