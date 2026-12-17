import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const script = resolve("scripts/bootstrap-performance-throughput-baseline.mjs");
const methodologyVersion = "V119-equivalent-normal-concurrency-v1";
const workloadSignature = "12-endpoints|levels=1,3,5,10,20|samples>=7|waves>=5";

function fixture({ existingBaseline = false, apiOverrides = {}, loadOverrides = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), "littlewins-performance-baseline-"));
  const performanceDir = join(root, "audit", "performance");
  mkdirSync(performanceDir, { recursive: true });
  const baseline = {
    source: "LittleWins V119 equivalent workload baseline",
    createdAt: "2026-08-29",
    methodologyVersion,
    workloadSignature,
    normalP95Ms: 301,
    normalP99Ms: 317,
    mixedP95Ms: 288,
    mixedP99Ms: 290,
    ...(existingBaseline ? { approxRps: 45 } : {}),
  };
  writeFileSync(join(root, "audit", "performance-baseline.json"), JSON.stringify(baseline));
  const timestamp = new Date().toISOString();
  writeFileSync(join(performanceDir, "full-api-1780000000000.json"), JSON.stringify({
    timestamp,
    samples: 7,
    waveRounds: 5,
    endpointCount: 12,
    concurrencyLevels: [1, 3, 5, 10, 20],
    overall: { errorRate: 0 },
    quality: {
      methodologyVersion,
      workloadSignature,
      contractFailures: 0,
      wallP95Ms: 100,
      waveRpsP05: 48.37,
      coefficientOfVariation: 0.3,
      globalP99Ms: 180,
      stressP95Ms: 250,
      ...apiOverrides,
    },
  }));
  writeFileSync(join(performanceDir, "realistic-load-1780000000001.json"), JSON.stringify({
    timestamp: new Date(Date.parse(timestamp) + 1000).toISOString(),
    rounds: 5,
    levels: [1, 3, 5, 10, 20],
    totalRequests: 250,
    overall: { errorRate: 0 },
    quality: {
      methodologyVersion,
      workloadSignature,
      wallP95Ms: 110,
      rpsP05: 46,
      coefficientOfVariation: 0.35,
      normalGlobalP99Ms: 210,
      stressP95Ms: 280,
      ...loadOverrides,
    },
  }));
  return root;
}

test("bootstrap records throughput from a fresh paired benchmark report with provenance", () => {
  const root = fixture();
  try {
    const result = spawnSync(process.execPath, [script], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, GITHUB_RUN_ID: "test-run-1", GITHUB_SHA: "test-commit" },
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const baseline = JSON.parse(readFileSync(join(root, "audit", "performance-baseline.json"), "utf8"));
    assert.equal(baseline.approxRps, 48.37);
    assert.equal(baseline.throughputBaseline.value, 48.37);
    assert.equal(baseline.throughputBaseline.sourceReport, "audit/performance/full-api-1780000000000.json");
    assert.equal(baseline.throughputBaseline.pairedLoadReport, "audit/performance/realistic-load-1780000000001.json");
    assert.equal(baseline.throughputBaseline.githubRunId, "test-run-1");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("bootstrap refuses to promote a benchmark with contract errors", () => {
  const root = fixture({ apiOverrides: { contractFailures: 1 } });
  try {
    const result = spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /PERFORMANCE_BASELINE_API_CONTRACT_FAILURES/);
    const baseline = JSON.parse(readFileSync(join(root, "audit", "performance-baseline.json"), "utf8"));
    assert.equal(baseline.approxRps, undefined);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("bootstrap leaves an existing throughput baseline unchanged", () => {
  const root = fixture({ existingBaseline: true });
  try {
    const result = spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const baseline = JSON.parse(readFileSync(join(root, "audit", "performance-baseline.json"), "utf8"));
    assert.equal(baseline.approxRps, 45);
    assert.equal(baseline.throughputBaseline, undefined);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
