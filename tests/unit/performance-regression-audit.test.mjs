import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const script = resolve('scripts/performance-regression-audit.mjs');

function makeFixture({ includeThroughputBaseline = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'littlewins-perf-regression-'));
  mkdirSync(join(root, 'audit', 'performance'), { recursive: true });
  const baseline = {
    methodologyVersion: 'V119-equivalent-normal-concurrency-v1',
    workloadSignature: '12-endpoints|levels=1,3,5,10,20|samples>=7|waves>=5',
    normalP95Ms: 100,
    normalP99Ms: 150,
    mixedP95Ms: 110,
    mixedP99Ms: 160,
    ...(includeThroughputBaseline ? { approxRps: 40 } : {}),
  };
  writeFileSync(join(root, 'audit', 'performance-baseline.json'), JSON.stringify(baseline));
  writeFileSync(join(root, 'audit', 'performance', 'full-api-current.json'), JSON.stringify({
    quality: { normalP95Ms: 95, normalP99Ms: 140, waveRpsP05: 42 },
    overall: { p95Ms: 95, p99Ms: 140 },
  }));
  writeFileSync(join(root, 'audit', 'performance', 'realistic-load-current.json'), JSON.stringify({
    quality: { normalP95Ms: 105, normalP99Ms: 155 },
    overall: { p95Ms: 105, p99Ms: 155 },
  }));
  return root;
}

test('performance regression audit compares throughput when a baseline exists', () => {
  const root = makeFixture();
  try {
    const result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const report = JSON.parse(readFileSync(join(root, 'audit', 'performance', 'latest-regression.json'), 'utf8'));
    assert.equal(report.baseline.approxRps, 40);
    assert.equal(report.current.approxRps, 42);
    assert.deepEqual(report.regressions, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('performance regression audit fails closed when the throughput baseline is missing', () => {
  const root = makeFixture({ includeThroughputBaseline: false });
  try {
    const result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /PERFORMANCE_BASELINE_METRIC_MISSING:approxRps/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
