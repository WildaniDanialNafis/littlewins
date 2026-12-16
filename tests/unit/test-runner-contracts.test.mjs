import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTestJobEnvironment,
  collectPerformanceJobDurationVariances,
  shouldReusePreparedFixture,
} from '../../scripts/test-runner-contracts.mjs';

test('explicit fixture reset cannot be skipped by an inherited ready marker', () => {
  assert.equal(shouldReusePreparedFixture({
    reset: true,
    readyFlag: '1',
    databaseExists: true,
    markerExists: true,
  }), false);
});

test('fixture preparation reuses only a marked database when reset was not requested', () => {
  assert.equal(shouldReusePreparedFixture({
    reset: false,
    readyFlag: '1',
    databaseExists: true,
    markerExists: true,
  }), true);
  assert.equal(shouldReusePreparedFixture({
    reset: false,
    readyFlag: '1',
    databaseExists: true,
    markerExists: false,
  }), false);
  assert.equal(shouldReusePreparedFixture({
    reset: false,
    readyFlag: '0',
    databaseExists: true,
    markerExists: true,
  }), false);
});

test('fixture job owns the local D1 reset and does not inherit shared-server flags', () => {
  const base = {
    LITTLEWINS_TEST_DB_READY: '1',
    LITTLEWINS_SKIP_DB_RESEED: '1',
    LITTLEWINS_SHARED_FIXTURE: '1',
    OTHER_FLAG: 'retained',
  };
  const fixture = buildTestJobEnvironment(base, { id: 'fixture' });
  assert.equal(fixture.LITTLEWINS_TEST_DB_READY, '0');
  assert.equal(fixture.LITTLEWINS_SKIP_DB_RESEED, '0');
  assert.equal(fixture.LITTLEWINS_SHARED_FIXTURE, '0');
  assert.equal(fixture.LITTLEWINS_TEST_PLAN_JOB, 'fixture');
  assert.equal(fixture.OTHER_FLAG, 'retained');

  const regular = buildTestJobEnvironment(base, { id: 'visual' });
  assert.equal(regular.LITTLEWINS_TEST_DB_READY, '1');
  assert.equal(regular.LITTLEWINS_SHARED_FIXTURE, '1');
});

test('job-duration variance ignores static/security timing and compares only performance phase jobs', () => {
  const plan = [
    { id: 'dependency-hygiene', phase: 'static' },
    { id: 'api-performance', phase: 'performance' },
  ];
  const previous = [
    { id: 'dependency-hygiene', elapsedMs: 1600 },
    { id: 'api-performance', elapsedMs: 2000 },
  ];
  const current = [
    { id: 'dependency-hygiene', elapsedMs: 2400 },
    { id: 'api-performance', elapsedMs: 2800 },
  ];
  assert.deepEqual(
    collectPerformanceJobDurationVariances(current, previous, plan),
    ['api-performance:40%'],
  );
  assert.deepEqual(collectPerformanceJobDurationVariances(current, null, plan), []);
});
