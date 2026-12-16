import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sources = [
  'scripts/test-one-command.mjs',
  'scripts/test-db-fixture.mjs',
  'scripts/test-runner-contracts.mjs',
  'scripts/assert-prepared-local-d1.mjs',
  'scripts/local-auth-bootstrap-audit.mjs',
  'scripts/local-seed-idempotency-audit.mjs',
  'scripts/smoke-backend.mjs',
  'scripts/backend-e2e-test.mjs',
  'scripts/http-performance.mjs',
  'scripts/full-feature-e2e.mjs',
  'scripts/browser-full-feature.mjs',
  'scripts/client-performance.mjs',
  'scripts/api-performance-full.mjs',
  'scripts/negative-feature-matrix.mjs',
  'scripts/production-like-smoke.mjs',
  'scripts/interactive-a11y-contract-audit.mjs',
];

const text = sources.map((file) => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
if ((text.match(/db:local:reset/g) ?? []).length > 4) throw new Error('TOO_MANY_RESET_REFERENCES');
if (!text.includes('LITTLEWINS_TEST_DB_READY')) throw new Error('SHARED_FIXTURE_ENV_MISSING');
if (!text.includes('shouldReusePreparedFixture')) throw new Error('FIXTURE_RESET_PRECEDENCE_CONTRACT_MISSING');
if (!text.includes('FIXTURE_RESET_REQUIRES_EXCLUSIVE_PREPARE_PHASE')) throw new Error('FIXTURE_RESET_SHARED_SERVER_GUARD_MISSING');
if (!fs.readFileSync(path.join(root, 'scripts', 'test-one-command.mjs'), 'utf8').includes('buildTestJobEnvironment')) throw new Error('FIXTURE_JOB_ENVIRONMENT_ISOLATION_MISSING');
if (!text.includes('LITTLEWINS_TEST_DB_IDEMPOTENCY_AUDIT')) throw new Error('IDEMPOTENCY_SCOPE_FLAG_MISSING');
if (!text.includes('Consolidated fixture SQL') && !text.includes('littlewins-local-fixture.sql')) throw new Error('FIXTURE_CONSOLIDATION_MISSING');
if (!fs.existsSync(path.join(root, 'scripts', 'test-db-fixture.mjs'))) throw new Error('FIXTURE_SCRIPT_MISSING');
const packageScripts = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).scripts ?? {};
if (!String(packageScripts['test:security:prepared'] ?? '').includes('assert-prepared-local-d1.mjs')) throw new Error('PREPARED_SECURITY_FIXTURE_ASSERTION_MISSING');
if (/test-db-fixture\.mjs\s+--reset|db:local:reset/.test(String(packageScripts['test:security:prepared'] ?? ''))) throw new Error('SECURITY_JOB_RESETS_SHARED_FIXTURE');
if (!String(packageScripts['test:security'] ?? '').includes('test-db-fixture.mjs --reset')) throw new Error('STANDALONE_SECURITY_RESET_MISSING');
if (!fs.readFileSync(path.join(root, 'scripts', 'test-plan.mjs'), 'utf8').includes("['npm','run','test:security:prepared']")) throw new Error('FULL_SUITE_SECURITY_JOB_NOT_USING_PREPARED_FIXTURE');
for (const file of ['browser-full-feature.mjs','client-performance.mjs','api-performance-full.mjs','negative-feature-matrix.mjs','production-like-smoke.mjs']) if (!fs.existsSync(path.join(root, 'scripts', file))) throw new Error(`TEST_LAYER_MISSING:${file}`);
for (const marker of ['test:a11y:contract','test:full-browser','test:client-performance','test:api-performance-full','test:negative','test:production-like']) if (!text.includes(marker) && !fs.readFileSync(path.join(root, 'package.json'),'utf8').includes(marker)) throw new Error(`NPM_SCRIPT_MISSING:${marker}`);
console.log('[littlewins] Testing lifecycle audit: PASS');
