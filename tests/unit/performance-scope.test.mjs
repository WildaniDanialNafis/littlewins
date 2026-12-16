import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { splitApiPerformanceRows, splitMixedLoadRows } from '../../scripts/performance-scope.mjs';

test('API endpoint latency scope treats sequential and concurrency 1/3/5 as normal', () => {
  const rows = [
    { mode: 'sequential', ms: 100 },
    { mode: 'concurrency-1', ms: 110 },
    { mode: 'concurrency-3', ms: 120 },
    { mode: 'concurrency-5', ms: 130 },
    { mode: 'concurrency-10', ms: 1400 },
    { mode: 'concurrency-20', ms: 1900 },
  ];

  const split = splitApiPerformanceRows(rows);
  assert.deepEqual(split.normal, rows.slice(0, 4));
  assert.deepEqual(split.stress, rows.slice(4));
  assert.deepEqual(split.excluded, []);
});

test('API performance scope does not silently classify warmup or unknown modes', () => {
  const rows = [{ mode: 'warmup', ms: 20 }, { mode: 'concurrency-max', ms: 30 }, { mode: 'concurrency-0', ms: 40 }];
  const split = splitApiPerformanceRows(rows);
  assert.deepEqual(split.normal, []);
  assert.deepEqual(split.stress, []);
  assert.deepEqual(split.excluded, rows);
});

test('mixed-load normal latency scope is distinct from high-concurrency stress', () => {
  const rows = [
    { level: 1, ms: 100 },
    { level: 3, ms: 110 },
    { level: 5, ms: 120 },
    { level: 10, ms: 1400 },
    { level: 20, ms: 1900 },
  ];

  const split = splitMixedLoadRows(rows);
  assert.deepEqual(split.normal, rows.slice(0, 3));
  assert.deepEqual(split.stress, rows.slice(3));
  assert.deepEqual(split.excluded, []);
});

test('mixed-load scope fails closed for missing or invalid concurrency levels', () => {
  const rows = [{ ms: 10 }, { level: 0, ms: 20 }, { level: 'unknown', ms: 30 }];
  const split = splitMixedLoadRows(rows);
  assert.deepEqual(split.normal, []);
  assert.deepEqual(split.stress, []);
  assert.deepEqual(split.excluded, rows);
});

test('API benchmark applies endpoint latency budgets only to normal scope but keeps global error and stress gates', () => {
  const source = readFileSync('scripts/api-performance-full.mjs', 'utf8');
  assert.match(source, /Object\.entries\(byEndpointNormal\)/);
  assert.match(source, /overall\.errorRate > 0/);
  assert.match(source, /stressOverall\.p95Ms > 2000/);
  assert.match(source, /wallP95 > 2000 \|\| waveRpsP05 < 5/);
  assert.match(source, /contractFailures\.length/);
  assert.doesNotMatch(source, /const failures = Object\.entries\(byEndpoint\)\.filter/);
});

test('performance quality audit uses normal latency aggregates without hiding all-request errors', () => {
  const source = readFileSync('scripts/performance-quality-audit.mjs', 'utf8');
  assert.match(source, /api\.report\.normalOverall \|\| o/);
  assert.match(source, /realism\.report\.normalOverall \|\| o/);
  assert.match(source, /metric\(o\.errorRate, Infinity\) === 0/);
  assert.match(source, /api\.stressP95Ms/);
  assert.match(source, /realism\.stressP95Ms/);
});
