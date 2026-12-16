/** Pure contracts shared by the test orchestrator, fixture lifecycle, and unit tests. */

export function shouldReusePreparedFixture({
  reset = false,
  readyFlag,
  databaseExists = false,
  markerExists = false,
} = {}) {
  // An explicit reset must always win over inherited READY flags and stale markers.
  return !reset && readyFlag === '1' && databaseExists && markerExists;
}

export function buildTestJobEnvironment(baseEnvironment, job) {
  const environment = {
    ...baseEnvironment,
    LITTLEWINS_TEST_PLAN_JOB: job.id,
  };

  if (job.id === 'fixture') {
    // Fixture preparation runs before the shared app server starts. It owns the
    // local test database exclusively and must not inherit the normal runtime's
    // shared-fixture/reuse flags, otherwise --reset silently becomes a no-op.
    environment.LITTLEWINS_TEST_DB_READY = '0';
    environment.LITTLEWINS_SKIP_DB_RESEED = '0';
    environment.LITTLEWINS_SHARED_FIXTURE = '0';
  }

  return environment;
}

export function collectPerformanceJobDurationVariances(
  currentResults,
  previousResults,
  plan,
  { minimumBaselineMs = 1000, increaseRatio = 1.35 } = {},
) {
  if (!Array.isArray(previousResults) || !Array.isArray(currentResults)) return [];

  const previousById = new Map(previousResults.map((item) => [item.id, item.elapsedMs]));
  const definitions = new Map(plan.map((item) => [item.id, item]));
  const variances = [];

  for (const current of currentResults) {
    // Static/security job wall time is network/cache/scheduler-sensitive and is
    // not an application-performance measurement. The dedicated performance
    // phase already has metric-based quality/regression gates.
    if (definitions.get(current.id)?.phase !== 'performance') continue;

    const before = Number(previousById.get(current.id));
    const now = Number(current.elapsedMs);
    if (!Number.isFinite(before) || !Number.isFinite(now) || before <= minimumBaselineMs) continue;
    if (now > before * increaseRatio) {
      variances.push(`${current.id}:${Math.round((now / before - 1) * 100)}%`);
    }
  }

  return variances;
}
