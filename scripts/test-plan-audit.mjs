import { jobs, phaseOrder, RESOURCE, validatePlan } from './test-plan.mjs';

const errors = [...validatePlan(jobs)];
const byId = new Map(jobs.map((job) => [job.id, job]));
for (const job of jobs) {
  for (const dep of job.deps) {
    const dependency = byId.get(dep);
    if (!dependency) continue;
    if (phaseOrder.indexOf(dependency.phase) > phaseOrder.indexOf(job.phase)) {
      errors.push(`BACKWARD_PHASE_DEP:${job.id}:${dep}`);
    }
  }
}
if (!jobs.some((job) => job.id === 'fixture' && job.phase === 'prepare' && job.resources.includes(RESOURCE.D1_WRITE))) errors.push('D1_FIXTURE_JOB_MISSING');
if (!jobs.some((job) => job.id === 'perf-report' && job.phase === 'prepare' && job.resources.includes(RESOURCE.PERFORMANCE))) errors.push('PERFORMANCE_REPORT_PREP_RESOURCE_MISSING');
if (!jobs.some((job) => job.id === 'build' && job.phase === 'prepare')) errors.push('BUILD_JOB_MISSING');
if (!jobs.some((job) => job.id === 'build' && job.deps.includes('fixture') && job.resources.includes(RESOURCE.D1_WRITE))) errors.push('BUILD_D1_SERIALIZATION_GUARD_MISSING');
const securityJob = byId.get('security');
const packageManifest = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const securityPreparedScript = packageManifest.scripts?.['test:security:prepared'] ?? '';
if (!securityJob?.command?.includes('test:security:prepared')) errors.push('FULL_SUITE_SECURITY_JOB_MUST_USE_PREPARED_FIXTURE');
if (!securityPreparedScript.includes('assert-prepared-local-d1.mjs')) errors.push('PREPARED_SECURITY_FIXTURE_ASSERTION_MISSING');
if (/test-db-fixture\.mjs\s+--reset|db:local:reset/.test(securityPreparedScript)) errors.push('FULL_SUITE_SECURITY_SCRIPT_MUST_NOT_RESET_SHARED_D1');
if (!String(packageManifest.scripts?.['test:security'] ?? '').includes('test-db-fixture.mjs --reset')) errors.push('STANDALONE_SECURITY_SCRIPT_RESET_CONTRACT_MISSING');

import fs from 'node:fs';
const smokeSource = fs.readFileSync(new URL('./production-smoke.mjs', import.meta.url), 'utf8');
if (/api\/auth\/login|method:\s*"POST"|readProductionCredentials/.test(smokeSource)) errors.push('PRODUCTION_SMOKE_DB_WRITE_FORBIDDEN');
if (!smokeSource.includes('method: "GET"')) errors.push('PRODUCTION_SMOKE_GET_ONLY_GUARD_MISSING');
const deploySource = fs.readFileSync(new URL('./production-finish.mjs', import.meta.url), 'utf8');
if (/d1\s+migrations\s+apply/i.test(deploySource)) errors.push('PRODUCTION_DEPLOY_DB_MIGRATION_WRITE_FORBIDDEN');
if (/INSERT\s+INTO\s+users|\b(UPDATE|DELETE)\s+users\b/i.test(deploySource)) errors.push('PRODUCTION_DEPLOY_USER_WRITE_FORBIDDEN');
if (/d1\s+execute[\s\S]{0,500}\b(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(deploySource)) errors.push('PRODUCTION_DEPLOY_REMOTE_SQL_WRITE_FORBIDDEN');
if (!deploySource.includes('Production D1 WRITE GATE: LOCKED')) errors.push('PRODUCTION_DEPLOY_DB_LOCK_MARKER_MISSING');
if (errors.length) throw new Error(`TEST_PLAN_AUDIT_FAILED:${errors.join(',')}`);
console.log(`[TEST-PLAN] PASS — ${jobs.length} jobs, ${phaseOrder.length} phases, dependency/resource/retry contracts validated.`);
