import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.cwd(), 'audit', 'performance');
if (!existsSync(dir)) throw new Error('PERFORMANCE_REPORT_DIR_MISSING');

const files = readdirSync(dir).filter((name) => name.endsWith('.json'));
if (!files.length) throw new Error('PERFORMANCE_REPORT_MISSING');

const load = (name) => {
  try {
    return JSON.parse(readFileSync(join(dir, name), 'utf8'));
  } catch {
    return null;
  }
};

const timestampOf = (report, name) => {
  const t = Date.parse(report?.timestamp || '');
  return Number.isFinite(t) ? t : Number(name.match(/(\\d{10,})/)?.[1] || 0);
};

// Never trust directory order: the benchmark files can be created by different
// workers with different filenames. Select the newest report per benchmark kind.
const reports = files
  .map((name) => ({ name, report: load(name) }))
  .filter((item) => item.report && typeof item.report === 'object');

const pickNewest = (predicate) => reports
  .filter(predicate)
  .sort((a, b) => timestampOf(b.report, b.name) - timestampOf(a.report, a.name))[0] || null;

const api = pickNewest(({ name, report }) => name.startsWith('full-api-') || Array.isArray(report?.waveReports));
const realism = pickNewest(({ name, report }) => name.startsWith('realistic-load-') || Array.isArray(report?.waves));

if (!api && !realism) throw new Error('PERFORMANCE_BENCHMARK_REPORT_MISSING');

const failures = [];
const check = (label, condition) => { if (!condition) failures.push(label); };

const finite = (value) => Number.isFinite(Number(value));
const metric = (value, fallback = 0) => finite(value) ? Number(value) : fallback;

if (api) {
  const q = api.report.quality || {};
  const o = api.report.overall || {};
  const normal = api.report.normalOverall || o;
  check(`api.contractFailures:${api.name}`, metric(q.contractFailures, 0) === 0);
  check(`api.wallP95Ms:${api.name}`, metric(q.wallP95Ms, Infinity) <= 2000);
  check(`api.waveRpsP05:${api.name}`, metric(q.waveRpsP05, 0) >= 5);
  check(`api.coefficientOfVariation:${api.name}`, metric(q.coefficientOfVariation, Infinity) <= 2);
  check(`api.errorRate:${api.name}`, metric(o.errorRate, Infinity) === 0);
  check(`api.normalP99Ms:${api.name}`, metric(q.globalP99Ms ?? normal.p99Ms, Infinity) <= 2000);
  check(`api.stressP95Ms:${api.name}`, metric(q.stressP95Ms, Infinity) <= 2000);
}

if (realism) {
  const q = realism.report.quality || {};
  const o = realism.report.overall || {};
  const normal = realism.report.normalOverall || o;
  check(`realism.wallP95Ms:${realism.name}`, metric(q.wallP95Ms, Infinity) <= 2000);
  check(`realism.waveRpsP05:${realism.name}`, metric(q.rpsP05, 0) >= 5);
  check(`realism.coefficientOfVariation:${realism.name}`, metric(q.coefficientOfVariation, Infinity) <= 2);
  check(`realism.errorRate:${realism.name}`, metric(o.errorRate, Infinity) === 0);
  check(`realism.normalP99Ms:${realism.name}`, metric(q.normalGlobalP99Ms ?? normal.p99Ms, Infinity) <= 2500);
  check(`realism.stressP95Ms:${realism.name}`, metric(q.stressP95Ms, Infinity) <= 2000);
}

if (failures.length) {
  throw new Error(`PERFORMANCE_QUALITY_FAILED:${failures.join(',')}`);
}

const sources = [api?.name, realism?.name].filter(Boolean).join(' + ');
console.log(`[PERF-QUALITY] PASS — validated benchmark reports: ${sources}`);
