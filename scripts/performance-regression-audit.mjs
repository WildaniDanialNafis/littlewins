import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dir = join(root, 'audit', 'performance');
const baselinePath = join(root, 'audit', 'performance-baseline.json');
if (!existsSync(dir) || !existsSync(baselinePath)) throw new Error('PERFORMANCE_REGRESSION_BASELINE_MISSING');
const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
const files = readdirSync(dir).filter((name) => name.endsWith('.json'));
const load = (name) => { try { return JSON.parse(readFileSync(join(dir, name), 'utf8')); } catch { return null; } };
const reports = files
  .map((name) => { try { return { name, report: load(name), mtimeMs: statSync(join(dir, name)).mtimeMs }; } catch { return null; } })
  .filter((item) => item?.report);
const newest = (predicate) => reports.filter(predicate).sort((a,b) => b.mtimeMs - a.mtimeMs)[0]?.report;
const api = newest((x) => x.name.startsWith('full-api-'));
const realistic = newest((x) => x.name.startsWith('realistic-load-'));
const current = {
  normalP95Ms: Number(api?.quality?.normalP95Ms ?? api?.overall?.p95Ms ?? api?.report?.quality?.normalP95Ms ?? api?.report?.overall?.p95Ms),
  normalP99Ms: Number(api?.quality?.normalP99Ms ?? api?.overall?.p99Ms ?? api?.report?.quality?.normalP99Ms ?? api?.report?.overall?.p99Ms),
  approxRps: Number(api?.quality?.waveRpsP05 ?? api?.report?.quality?.waveRpsP05),
  mixedP95Ms: Number(realistic?.quality?.normalP95Ms ?? realistic?.overall?.p95Ms ?? realistic?.report?.quality?.normalP95Ms ?? realistic?.report?.overall?.p95Ms),
  mixedP99Ms: Number(realistic?.quality?.normalP99Ms ?? realistic?.overall?.p99Ms ?? realistic?.report?.quality?.normalP99Ms ?? realistic?.report?.overall?.p99Ms),
};
const currentValues = Object.fromEntries(Object.entries(current).filter(([,v]) => Number.isFinite(v)));
if (!Object.keys(currentValues).length) throw new Error('PERFORMANCE_CURRENT_METRICS_MISSING');
const methodologyVersion = 'V119-equivalent-normal-concurrency-v1';
const workloadSignature = '12-endpoints|levels=1,3,5,10,20|samples>=7|waves>=5';
const baselineCompatible = baseline.methodologyVersion === methodologyVersion
  && baseline.workloadSignature === workloadSignature;
if (!baselineCompatible) throw new Error('PERFORMANCE_BASELINE_OUTDATED:rebaseline_required_for_V119_methodology');
const baselineValues = {
  normalP95Ms: Number(baseline.normalP95Ms),
  normalP99Ms: Number(baseline.normalP99Ms),
  approxRps: Number(baseline.approxRps),
  mixedP95Ms: Number(baseline.mixedP95Ms),
  mixedP99Ms: Number(baseline.mixedP99Ms),
};
const tolerance = Math.max(0, Number(process.env.PERF_REGRESSION_TOLERANCE_PCT ?? 10));
const regressions = [];
for (const [key, value] of Object.entries(currentValues)) {
  const base = baselineValues[key];
  if (!Number.isFinite(base) || base <= 0) {
    throw new Error(`PERFORMANCE_BASELINE_METRIC_MISSING:${key}`);
  }
  const higherIsBetter = key === 'approxRps';
  const deltaPct = ((value - base) / base) * 100;
  const bad = higherIsBetter ? deltaPct < -tolerance : deltaPct > tolerance;
  if (bad) regressions.push(`${key}:${deltaPct.toFixed(2)}%`);
}
const report = { timestamp: new Date().toISOString(), status: 'CHECKED', methodology: methodologyVersion, workloadSignature, tolerancePct: tolerance, baseline: baselineValues, current: currentValues, regressions };
writeFileSync(join(dir, 'latest-regression.json'), JSON.stringify(report, null, 2));
if (regressions.length) throw new Error(`PERFORMANCE_REGRESSION_FAILED:${regressions.join(',')}`);
console.log('[PERF-REGRESSION] PASS — current benchmarks are within baseline regression budget.');
