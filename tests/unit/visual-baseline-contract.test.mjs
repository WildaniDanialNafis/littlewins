import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceVisualSnapshotStability,
  compareVisualBaseline,
  LEGACY_VISUAL_GEOMETRY_TOLERANCE_PX,
  LEGACY_AUTH_SHELL_Y_SHIFT_MAX_PX,
  fingerprintVisualSnapshot,
  isVisualSnapshotLayoutReady,
  migrateLegacyVisualBaseline,
  migrateVisualBaseline,
  normalizeVisualSignature,
  resolveVisualViewport,
  resolveVisualBaselineMigration,
  visualSnapshotStabilityKey,
} from '../../lib/testing/visual-baseline.mjs';

const makeRow = (overrides = {}) => ({
  role: 'admin',
  route: '/admin/dashboard',
  title: 'LittleWins — Daily Learning',
  path: '/admin/dashboard',
  viewport: [780, 437],
  layoutViewportWidth: 780,
  main: { x: 0, y: 65, w: 780, h: 1520 },
  scrollWidth: 780,
  scrollHeight: 1585,
  controls: 24,
  semanticSignature: {
    headings: [{ tag: 'H1', name: 'Dashboard' }],
    actions: [{ tag: 'BUTTON', role: '', name: 'Tambah sesi', disabled: false }],
    regions: [[{ tag: 'NAV', role: 'navigation', box: { x: 0, y: 65, w: 780, h: 48 }, visible: true, childCount: 7 }]],
    contentLayout: [{ tag: 'SECTION', role: '', box: { x: 16, y: 120, w: 748, h: 300 }, className: 'grid panel', name: '' }],
  },
  ...overrides,
});

function stableRow(overrides = {}) {
  const row = makeRow(overrides);
  const stable = { ...row };
  delete stable.semanticSignature;
  delete stable.layoutViewportWidth;
  return { ...stable, fingerprint: fingerprintVisualSnapshot(row) };
}

test('visual regression ignores zero-sized samples and requires three identical usable snapshots', () => {
  const ready = makeRow();
  const zeroWidth = { ...ready, main: { ...ready.main, w: 0 } };
  assert.equal(isVisualSnapshotLayoutReady(ready), true);
  assert.equal(isVisualSnapshotLayoutReady(zeroWidth), false);
  assert.equal(isVisualSnapshotLayoutReady({ ...ready, main: { ...ready.main, h: 0 } }), false);
  assert.equal(isVisualSnapshotLayoutReady({ ...ready, main: null }), false);

  const rejectedZero = advanceVisualSnapshotStability({ key: null, stableSamples: 0 }, zeroWidth);
  assert.deepEqual(rejectedZero, { key: null, stableSamples: 0, ready: false });
  const first = advanceVisualSnapshotStability(rejectedZero, ready);
  assert.equal(first.stableSamples, 1);
  assert.equal(first.ready, false);
  const second = advanceVisualSnapshotStability(first, structuredClone(ready));
  assert.equal(second.stableSamples, 2);
  assert.equal(second.ready, false);
  const third = advanceVisualSnapshotStability(second, structuredClone(ready));
  assert.equal(third.stableSamples, 3);
  assert.equal(third.ready, true);

  const changedWidth = advanceVisualSnapshotStability(third, {
    ...ready,
    main: { ...ready.main, w: ready.main.w + 1 },
  });
  assert.equal(changedWidth.stableSamples, 1, 'geometry changes restart the stability count');
  assert.equal(changedWidth.ready, false);
  assert.equal(visualSnapshotStabilityKey(ready), visualSnapshotStabilityKey(structuredClone(ready)));
  assert.notEqual(visualSnapshotStabilityKey(ready), visualSnapshotStabilityKey({
    ...ready,
    semanticSignature: { ...ready.semanticSignature, headings: [{ tag: 'H1', name: 'Unexpected layout' }] },
  }));
});

test('visual fingerprint is deterministic for the same scoped content and layout', () => {
  const snapshot = makeRow();
  assert.equal(fingerprintVisualSnapshot(snapshot), fingerprintVisualSnapshot(structuredClone(snapshot)));
});

test('visual fingerprint detects headings, actions, links, and element geometry changes', () => {
  assert.notEqual(fingerprintVisualSnapshot(makeRow()), fingerprintVisualSnapshot(makeRow({
    semanticSignature: { headings: [{ tag: 'H1', name: 'Overview' }] },
  })));
  assert.notEqual(fingerprintVisualSnapshot(makeRow()), fingerprintVisualSnapshot(makeRow({
    semanticSignature: { actions: [{ tag: 'A', role: '', name: 'Buka laporan', target: '/admin/reports', disabled: false }] },
  })));
  assert.notEqual(fingerprintVisualSnapshot(makeRow()), fingerprintVisualSnapshot(makeRow({
    main: { x: 0, y: 65, w: 780, h: 1521 },
  })));
});

test('legacy v1 migration accepts only a coherent shared authenticated-shell offset', () => {
  const routeSpecs = [
    ['public', '/'], ['public', '/login'],
    ['admin', '/admin/dashboard'], ['admin', '/admin/classes'], ['admin', '/admin/programs'],
    ['admin', '/admin/students'], ['admin', '/admin/teachers'], ['admin', '/admin/reports'],
    ['teacher', '/teacher/dashboard'], ['teacher', '/teacher/profile'], ['teacher', '/teacher/reports'],
    ['student', '/student/dashboard'], ['student', '/student/profile'], ['student', '/student/reports'],
  ];
  const legacyRows = routeSpecs.map(([role, route]) => stableRow({
    role,
    route,
    path: route,
    main: { x: 0, y: role === 'public' ? 0 : 65, w: 780, h: 1520 },
  }));
  const previous = { version: 1, routes: legacyRows.map((row) => ({
    ...row,
    controls: 46,
    fingerprint: 'legacy-global-navigation-copy',
  })) };
  const currentRows = legacyRows.map((row) => stableRow({
    role: row.role,
    route: row.route,
    path: row.path,
    main: { x: 0, y: row.role === 'public' ? 0 : 124, w: 780, h: 1520 },
  }));

  const migrated = migrateLegacyVisualBaseline(previous, currentRows);
  assert.equal(migrated.version, 3);
  assert.equal(migrated.routes.length, 14);
  assert.equal(migrated.routes.find((row) => row.route === '/admin/dashboard').main.y, 124);
  assert.equal(LEGACY_VISUAL_GEOMETRY_TOLERANCE_PX, 2);
  assert.equal(LEGACY_AUTH_SHELL_Y_SHIFT_MAX_PX, 64);

  // One page that moves independently is still a regression, even if the rest
  // of the authenticated shell has the same offset.
  const isolatedRouteShift = currentRows.map((row) => ({ ...row, main: { ...row.main } }));
  isolatedRouteShift.find((row) => row.route === '/admin/dashboard').main.y = 125;
  assert.throws(() => migrateLegacyVisualBaseline(previous, isolatedRouteShift), /VISUAL_BASELINE_AUTH_SHELL_OFFSET_INCONSISTENT/);

  const movedPublic = currentRows.map((row) => ({ ...row, main: { ...row.main } }));
  movedPublic.find((row) => row.route === '/').main.y = 3;
  assert.throws(() => migrateLegacyVisualBaseline(previous, movedPublic), /VISUAL_BASELINE_LAYOUT_CHANGED.*public-routes-must-remain-aligned/);

  const excessiveShift = currentRows.map((row) => ({ ...row, main: { ...row.main } }));
  for (const row of excessiveShift.filter((item) => ['admin', 'teacher', 'student'].includes(item.role))) row.main.y = 200;
  assert.throws(() => migrateLegacyVisualBaseline(previous, excessiveShift), /VISUAL_BASELINE_AUTH_SHELL_SHIFT_EXCEEDS_LIMIT/);

  const widthChanged = currentRows.map((row) => ({ ...row, main: { ...row.main } }));
  widthChanged.find((row) => row.route === '/admin/dashboard').main.w = 777;
  assert.throws(() => migrateLegacyVisualBaseline(previous, widthChanged), /VISUAL_BASELINE_LAYOUT_CHANGED.*main.w/);

  const overflow = currentRows.map((row) => ({ ...row, scrollWidth: row.scrollWidth }));
  overflow.find((row) => row.route === '/admin/dashboard').scrollWidth = 790;
  assert.throws(() => migrateLegacyVisualBaseline(previous, overflow), /VISUAL_BASELINE_SCROLL_WIDTH_CHANGED/);
});

test('legacy visual baseline migration is validated in memory and never persisted automatically', () => {
  const legacyRows = [
    stableRow({ role: 'public', route: '/', path: '/', main: { x: 0, y: 0, w: 780, h: 4590 } }),
    stableRow({ role: 'public', route: '/login', path: '/login', main: { x: 0, y: 0, w: 780, h: 900 } }),
    stableRow({ role: 'admin', route: '/admin/dashboard', path: '/admin/dashboard', main: { x: 0, y: 65, w: 780, h: 1520 } }),
    stableRow({ role: 'teacher', route: '/teacher/dashboard', path: '/teacher/dashboard', main: { x: 0, y: 65, w: 780, h: 1520 } }),
    stableRow({ role: 'student', route: '/student/dashboard', path: '/student/dashboard', main: { x: 0, y: 65, w: 780, h: 1520 } }),
  ];
  const previous = {
    version: 1,
    routes: legacyRows.map((row) => ({ ...row, controls: 46, fingerprint: 'legacy-v1' })),
  };
  const original = structuredClone(previous);
  const currentRows = legacyRows.map((row) => ({
    ...row,
    main: { ...row.main, h: row.main.h + 184 },
    fingerprint: 'current-host-fingerprint',
  }));

  const result = resolveVisualBaselineMigration(previous, currentRows);
  assert.equal(result.baseline.version, 3);
  assert.equal(result.baseline.routes[0].main.h, 4774);
  assert.equal(result.persist, false);
  assert.match(result.status, /in memory/);
  assert.match(result.status, /original baseline retained/);
  assert.deepEqual(previous, original, 'migration must not mutate the checked-in legacy baseline');

  assert.throws(
    () => resolveVisualBaselineMigration({ version: 3, routes: [] }, currentRows),
    /VISUAL_BASELINE_MIGRATION_REQUIRES_V1_OR_V2_BASELINE/,
  );
});

test('visual signature ignores dynamic link labels and record IDs but preserves route patterns', () => {
  const base = makeRow({ semanticSignature: {
    headings: [{ tag: 'H1', name: 'Dashboard' }],
    actions: [
      { tag: 'A', role: '', name: 'Laporan Nafis', target: '/admin/reports/17', disabled: false },
      { tag: 'BUTTON', role: '', name: 'Tambah laporan', target: '', disabled: false },
    ],
    regions: [],
    contentLayout: [],
  } });
  const dataChanged = makeRow({ semanticSignature: {
    headings: [{ tag: 'H1', name: 'Dashboard' }],
    actions: [
      { tag: 'A', role: '', name: 'Laporan Azka', target: '/admin/reports/42', disabled: false },
      { tag: 'BUTTON', role: '', name: 'Tambah laporan', target: '', disabled: false },
    ],
    regions: [],
    contentLayout: [],
  } });
  assert.deepEqual(normalizeVisualSignature(base.semanticSignature), normalizeVisualSignature(dataChanged.semanticSignature));
  assert.equal(fingerprintVisualSnapshot(base), fingerprintVisualSnapshot(dataChanged));
  assert.deepEqual(
    normalizeVisualSignature({ actions: [{ tag: 'A', target: '/admin/reports/custom-id', name: 'Report A' }] }).actions,
    normalizeVisualSignature({ actions: [{ tag: 'A', target: '/admin/reports/another-id', name: 'Report B' }] }).actions,
    'non-numeric detail IDs should canonicalize to one route shape',
  );
  assert.notDeepEqual(
    normalizeVisualSignature({ actions: [{ tag: 'A', target: '/admin/reports/new', name: 'New report' }] }).actions,
    normalizeVisualSignature({ actions: [{ tag: 'A', target: '/admin/reports/another-id', name: 'Open report' }] }).actions,
    'static create routes must remain distinct from detail routes',
  );
  const buttonChanged = makeRow({ semanticSignature: {
    ...base.semanticSignature,
    actions: [base.semanticSignature.actions[0], { ...base.semanticSignature.actions[1], name: 'Hapus laporan' }],
  } });
  assert.notEqual(fingerprintVisualSnapshot(base), fingerprintVisualSnapshot(buttonChanged));
});

test('v2 migration refreshes only fingerprint semantics when route geometry and controls are unchanged', () => {
  const current = stableRow({ visualSignature: normalizeVisualSignature(makeRow().semanticSignature) });
  const old = { ...current, fingerprint: 'v2-volatile-fingerprint' };
  const migrated = migrateVisualBaseline({ version: 2, routes: [old] }, [current]);
  assert.equal(migrated.version, 3);
  assert.equal(migrated.routes[0].fingerprint, current.fingerprint);
  assert.throws(() => migrateVisualBaseline({ version: 2, routes: [old] }, [stableRow({ main: { ...current.main, y: current.main.y + 1 } })]), /VISUAL_BASELINE_V2_MIGRATION_LAYOUT_CHANGED/);
});

test('v2 visual baseline fails on semantic or structural regressions', () => {
  const baseline = { version: 3, routes: [stableRow()] };
  assert.equal(compareVisualBaseline(baseline, [stableRow()]), true);
  const changedFingerprint = stableRow();
  changedFingerprint.fingerprint = 'changed';
  assert.throws(() => compareVisualBaseline(baseline, [changedFingerprint]), /VISUAL_REGRESSION/);
  assert.throws(() => compareVisualBaseline(baseline, [{ ...stableRow({ controls: 23 }), fingerprint: baseline.routes[0].fingerprint }]), /VISUAL_REGRESSION_CONTROLS/);
});

test('visual viewport is pinned to the baseline instead of a host Chromium default', () => {
  const baseline = { version: 1, routes: [makeRow()] };
  assert.deepEqual(resolveVisualViewport(baseline, {}), [780, 437]);
  assert.deepEqual(resolveVisualViewport(null, {}), [1280, 720]);
  assert.throws(
    () => resolveVisualViewport(baseline, { VISUAL_VIEWPORT_WIDTH: '1024', VISUAL_VIEWPORT_HEIGHT: '768' }),
    /VISUAL_VIEWPORT_OVERRIDE_REQUIRES_BASELINE_UPDATE/,
  );
  assert.deepEqual(resolveVisualViewport(baseline, {
    VISUAL_VIEWPORT_WIDTH: '1024',
    VISUAL_VIEWPORT_HEIGHT: '768',
    UPDATE_VISUAL_BASELINE: '1',
  }), [1024, 768]);
});

test('visual viewport rejects partial, invalid, or internally inconsistent contracts', () => {
  assert.throws(() => resolveVisualViewport(null, { VISUAL_VIEWPORT_WIDTH: '1024' }), /VISUAL_VIEWPORT_OVERRIDE_REQUIRES_WIDTH_AND_HEIGHT/);
  assert.throws(() => resolveVisualViewport(null, { VISUAL_VIEWPORT_WIDTH: '100', VISUAL_VIEWPORT_HEIGHT: '768' }), /VISUAL_VIEWPORT_OVERRIDE_INVALID_RANGE/);
  assert.throws(() => resolveVisualViewport({ version: 2, routes: [makeRow(), makeRow({ route: '/other', viewport: [1024, 768] })] }, {}), /VISUAL_BASELINE_VIEWPORT_INCONSISTENT/);
});
