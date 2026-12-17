import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const performanceDir = join(root, "audit", "performance");
const baselinePath = join(root, "audit", "performance-baseline.json");
const methodologyVersion = "V119-equivalent-normal-concurrency-v1";
const workloadSignature = "12-endpoints|levels=1,3,5,10,20|samples>=7|waves>=5";
const maxReportAgeMs = 30 * 60 * 1000;
const maxPairSkewMs = 15 * 60 * 1000;

function requireCondition(condition, code) {
  if (!condition) throw new Error(code);
}

function readReport(name) {
  try {
    const report = JSON.parse(readFileSync(join(performanceDir, name), "utf8"));
    const timestamp = Date.parse(report.timestamp ?? "");
    if (!Number.isFinite(timestamp)) return null;
    return { name, report, timestamp, mtimeMs: statSync(join(performanceDir, name)).mtimeMs };
  } catch {
    return null;
  }
}

function newest(prefix) {
  return readdirSync(performanceDir)
    .filter((name) => name.startsWith(prefix) && name.endsWith(".json"))
    .map(readReport)
    .filter(Boolean)
    .sort((a, b) => b.timestamp - a.timestamp)[0] ?? null;
}

function validateApiReport(entry, now) {
  const { report, timestamp, name } = entry;
  const quality = report.quality ?? {};
  const overall = report.overall ?? {};
  requireCondition(now - timestamp >= -60_000 && now - timestamp <= maxReportAgeMs, `PERFORMANCE_BASELINE_API_REPORT_NOT_FRESH:${name}`);
  requireCondition(quality.methodologyVersion === methodologyVersion, `PERFORMANCE_BASELINE_API_METHODOLOGY_MISMATCH:${name}`);
  requireCondition(quality.workloadSignature === workloadSignature, `PERFORMANCE_BASELINE_API_WORKLOAD_MISMATCH:${name}`);
  requireCondition(report.endpointCount === 12 && report.samples >= 7 && report.waveRounds >= 5, `PERFORMANCE_BASELINE_API_SAMPLE_CONTRACT_FAILED:${name}`);
  requireCondition(Array.isArray(report.concurrencyLevels) && report.concurrencyLevels.join(",") === "1,3,5,10,20", `PERFORMANCE_BASELINE_API_CONCURRENCY_CONTRACT_FAILED:${name}`);
  requireCondition(Number(quality.contractFailures) === 0, `PERFORMANCE_BASELINE_API_CONTRACT_FAILURES:${name}`);
  requireCondition(Number(overall.errorRate) === 0, `PERFORMANCE_BASELINE_API_ERRORS:${name}`);
  requireCondition(Number.isFinite(Number(quality.waveRpsP05)) && Number(quality.waveRpsP05) >= 5, `PERFORMANCE_BASELINE_API_THROUGHPUT_INVALID:${name}`);
  requireCondition(Number(quality.wallP95Ms) <= 2000, `PERFORMANCE_BASELINE_API_WAVE_LATENCY_INVALID:${name}`);
  requireCondition(Number(quality.coefficientOfVariation) <= 2, `PERFORMANCE_BASELINE_API_VARIANCE_INVALID:${name}`);
  requireCondition(Number(quality.globalP99Ms) <= 2000, `PERFORMANCE_BASELINE_API_P99_INVALID:${name}`);
  requireCondition(Number(quality.stressP95Ms) <= 2000, `PERFORMANCE_BASELINE_API_STRESS_INVALID:${name}`);
}

function validateLoadReport(entry, now) {
  const { report, timestamp, name } = entry;
  const quality = report.quality ?? {};
  const overall = report.overall ?? {};
  requireCondition(now - timestamp >= -60_000 && now - timestamp <= maxReportAgeMs, `PERFORMANCE_BASELINE_LOAD_REPORT_NOT_FRESH:${name}`);
  requireCondition(quality.methodologyVersion === methodologyVersion, `PERFORMANCE_BASELINE_LOAD_METHODOLOGY_MISMATCH:${name}`);
  requireCondition(quality.workloadSignature === workloadSignature, `PERFORMANCE_BASELINE_LOAD_WORKLOAD_MISMATCH:${name}`);
  requireCondition(Array.isArray(report.levels) && report.levels.join(",") === "1,3,5,10,20" && Number(report.rounds) >= 4, `PERFORMANCE_BASELINE_LOAD_SAMPLE_CONTRACT_FAILED:${name}`);
  requireCondition(Number(report.totalRequests) > 0, `PERFORMANCE_BASELINE_LOAD_REQUEST_COUNT_INVALID:${name}`);
  requireCondition(Number(overall.errorRate) === 0, `PERFORMANCE_BASELINE_LOAD_ERRORS:${name}`);
  requireCondition(Number(quality.rpsP05) >= 5, `PERFORMANCE_BASELINE_LOAD_THROUGHPUT_INVALID:${name}`);
  requireCondition(Number(quality.wallP95Ms) <= 2000, `PERFORMANCE_BASELINE_LOAD_WAVE_LATENCY_INVALID:${name}`);
  requireCondition(Number(quality.coefficientOfVariation) <= 2, `PERFORMANCE_BASELINE_LOAD_VARIANCE_INVALID:${name}`);
  requireCondition(Number(quality.normalGlobalP99Ms) <= 2500, `PERFORMANCE_BASELINE_LOAD_P99_INVALID:${name}`);
  requireCondition(Number(quality.stressP95Ms) <= 2000, `PERFORMANCE_BASELINE_LOAD_STRESS_INVALID:${name}`);
}

if (!existsSync(baselinePath) || !existsSync(performanceDir)) {
  throw new Error("PERFORMANCE_BASELINE_BOOTSTRAP_INPUT_MISSING");
}

const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
if (Number.isFinite(Number(baseline.approxRps)) && Number(baseline.approxRps) > 0) {
  console.log("[PERF-BASELINE] Existing throughput baseline is present; no refresh needed.");
  process.exit(0);
}

const api = newest("full-api-");
const load = newest("realistic-load-");
requireCondition(api, "PERFORMANCE_BASELINE_API_REPORT_MISSING");
requireCondition(load, "PERFORMANCE_BASELINE_LOAD_REPORT_MISSING");

const now = Date.now();
validateApiReport(api, now);
validateLoadReport(load, now);
requireCondition(Math.abs(api.timestamp - load.timestamp) <= maxPairSkewMs, "PERFORMANCE_BASELINE_REPORT_PAIR_SKEW_EXCEEDED");

const throughput = Number(Number(api.report.quality.waveRpsP05).toFixed(2));
requireCondition(Number.isFinite(throughput) && throughput >= 5, "PERFORMANCE_BASELINE_DERIVED_THROUGHPUT_INVALID");

const updated = {
  ...baseline,
  approxRps: throughput,
  throughputBaseline: {
    value: throughput,
    unit: "requests/second",
    methodologyVersion,
    workloadSignature,
    sourceReport: `audit/performance/${api.name}`,
    sourceMeasuredAt: api.report.timestamp,
    pairedLoadReport: `audit/performance/${load.name}`,
    pairedLoadMeasuredAt: load.report.timestamp,
    githubRunId: process.env.GITHUB_RUN_ID ?? null,
    githubCommit: process.env.GITHUB_SHA ?? null,
  },
};

writeFileSync(baselinePath, `${JSON.stringify(updated, null, 2)}\\n`);
console.log(`[PERF-BASELINE] Recorded measured approxRps=${throughput} from ${api.name}; paired with ${load.name}. A later independent suite run must pass the regression comparison.`);
