import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { jobs, validatePlan } from './test-plan.mjs';

const errors = validatePlan(jobs);
if (errors.length) throw new Error(`TEST_PLAN_INVALID:${errors.join(',')}`);
const reportPath = join(process.cwd(), 'audit', 'test-runner', 'latest-run.json');
if (!existsSync(reportPath)) throw new Error('TEST_RUN_REPORT_MISSING');
const report = JSON.parse(readFileSync(reportPath, 'utf8'));
const failed = report.results?.filter((item) => item.code !== 0) ?? [];
const criticalFlaky = report.results?.filter((item) => item.flaky && item.critical !== false && Number(item.flakyBudget ?? 0) <= 0) ?? [];
const runtimeRegressions = report.runtimeRegressions ?? [];
const perfRegressionPath = join(process.cwd(), 'audit', 'performance', 'latest-regression.json');
if (failed.length) throw new Error(`QUALITY_GATE_FAILED:${failed.map((item) => item.id).join(',')}`);
if (criticalFlaky.length) throw new Error(`QUALITY_GATE_FLAKY:${criticalFlaky.map((item) => item.id).join(',')}`);
if (runtimeRegressions.length) throw new Error(`QUALITY_GATE_RUNTIME_REGRESSION:${runtimeRegressions.join(',')}`);
if (existsSync(perfRegressionPath)) { const perf = JSON.parse(readFileSync(perfRegressionPath, 'utf8')); if ((perf.regressions ?? []).length) throw new Error(`QUALITY_GATE_PERFORMANCE_REGRESSION:${perf.regressions.join(',')}`); }
console.log(`[QUALITY-GATE] PASS — ${report.results?.length ?? 0} jobs, no failed critical jobs, no disallowed flakiness, no test-runtime regressions.`);
