import { createHash } from 'node:crypto';

export const VISUAL_BASELINE_VERSION = 3;
export const DEFAULT_VISUAL_VIEWPORT = Object.freeze([1280, 720]);

const routeKey = (row) => `${row.role}:${row.route}`;
const sameArray = (left, right) => JSON.stringify(left) === JSON.stringify(right);
// Legacy V1 baselines were recorded before the authenticated workspace shell
// and before stable, data-independent fingerprints existed.
export const LEGACY_VISUAL_GEOMETRY_TOLERANCE_PX = 2;
export const LEGACY_AUTH_SHELL_Y_SHIFT_MAX_PX = 64;
const withinLegacyTolerance = (left, right, tolerance = LEGACY_VISUAL_GEOMETRY_TOLERANCE_PX) =>
  Number.isFinite(left) && Number.isFinite(right) && Math.abs(left - right) <= tolerance;

const cleanText = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);
const canonicalRouteTarget = (value) => {
  if (!value) return '';
  let target = String(value).split('#', 1)[0].split('?', 1)[0];
  target = target.replace(/\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}(?=\/|$)/ig, '/:id');
  target = target.replace(/\/\d+(?=\/|$)/g, '/:id');
  // Also canonicalize non-numeric ids for known detail-route families while
  // preserving the real static endpoints such as /new and /search.
  const detailPrefix = target.match(/^((?:\/admin|\/teacher|\/student)\/(?:classes|programs|students|teachers|reports|tutors))(\/[^/]+)(?=\/|$)/);
  if (detailPrefix) {
    const segment = detailPrefix[2].slice(1);
    if (!new Set(['new', 'search']).has(segment)) target = `${detailPrefix[1]}/:id${target.slice(detailPrefix[1].length + detailPrefix[2].length)}`;
  }
  return target || '/';
};
const canonicalActionName = (tag, value) => {
  // Link labels frequently contain mutable learner/report names. The link's
  // route pattern is retained, while dynamic label text is deliberately not
  // part of the visual fingerprint. Accessibility journeys test link names.
  if (String(tag).toUpperCase() === 'A') return '';
  return cleanText(value)
    .replace(/\b\d{4}-\d{2}-\d{2}(?:[T ][0-9:.+-Z]+)?\b/g, '<date>')
    .replace(/\b\d+(?:[.,]\d+)?\b/g, '#');
};

/**
 * Structural snapshot signature that does not change when test data creates
 * a new report id or a link label includes a different student/report name.
 * Actual main/shell geometry, headings, form labels, static button labels,
 * element classes, control counts, and route patterns remain release gates.
 */
export function normalizeVisualSignature(signature = {}) {
  const headings = Array.isArray(signature.headings) ? signature.headings.map((item) => ({
    tag: String(item?.tag ?? ''),
    name: cleanText(item?.name),
  })) : [];
  const actions = Array.isArray(signature.actions) ? signature.actions.map((item) => ({
    tag: String(item?.tag ?? ''),
    role: String(item?.role ?? ''),
    name: canonicalActionName(item?.tag, item?.name),
    target: canonicalRouteTarget(item?.target),
    disabled: Boolean(item?.disabled),
    type: String(item?.type ?? ''),
    inputMode: String(item?.inputMode ?? ''),
  })) : [];
  const regions = Array.isArray(signature.regions) ? signature.regions.map((region) =>
    (Array.isArray(region) ? region : []).map((item) => ({
      tag: String(item?.tag ?? ''),
      role: String(item?.role ?? ''),
      box: item?.box ?? null,
      visible: Boolean(item?.visible),
      childCount: Number(item?.childCount ?? 0),
    })),
  ) : [];
  const contentLayout = Array.isArray(signature.contentLayout) ? signature.contentLayout.map((item) => {
    const tag = String(item?.tag ?? '').toUpperCase();
    // The same button label is captured in `actions`; keep it there only once.
    // Heading and form-control names are static UX semantics, not record data.
    const keepName = ['H1', 'H2', 'H3', 'INPUT', 'SELECT', 'TEXTAREA'].includes(tag);
    return {
      tag,
      role: String(item?.role ?? ''),
      box: item?.box ?? null,
      className: String(item?.className ?? '').split(/\s+/).filter(Boolean).sort().join(' '),
      name: keepName ? cleanText(item?.name) : '',
    };
  }) : [];
  return { headings, actions, regions, contentLayout };
}

/** A visual snapshot is not comparable until its primary content region has real geometry. */
export function isVisualSnapshotLayoutReady(snapshot) {
  const main = snapshot?.main;
  const viewport = snapshot?.viewport;
  return Boolean(
    main &&
    Number.isFinite(main.x) &&
    Number.isFinite(main.y) &&
    Number.isFinite(main.w) && main.w > 0 &&
    Number.isFinite(main.h) && main.h > 0 &&
    Array.isArray(viewport) && viewport.length === 2 &&
    viewport.every((value) => Number.isFinite(value) && value > 0),
  );
}

/** Geometry and semantic fields used to determine whether consecutive browser samples have settled. */
export function visualSnapshotStabilityKey(snapshot) {
  return JSON.stringify({
    title: snapshot?.title ?? '',
    path: snapshot?.path ?? '',
    viewport: snapshot?.viewport ?? null,
    layoutViewportWidth: snapshot?.layoutViewportWidth ?? null,
    main: snapshot?.main ?? null,
    scrollWidth: snapshot?.scrollWidth ?? null,
    scrollHeight: snapshot?.scrollHeight ?? null,
    controls: snapshot?.controls ?? null,
    semanticSignature: snapshot?.semanticSignature ?? null,
  });
}

/** Advance the fail-closed stable-snapshot gate used by the browser regression runner. */
export function advanceVisualSnapshotStability(previous, candidate, requiredSamples = 3) {
  if (!isVisualSnapshotLayoutReady(candidate)) {
    return { key: null, stableSamples: 0, ready: false };
  }
  const key = visualSnapshotStabilityKey(candidate);
  const stableSamples = key === previous?.key ? Number(previous?.stableSamples ?? 0) + 1 : 1;
  const required = Number.isInteger(requiredSamples) && requiredSamples >= 2 ? requiredSamples : 3;
  return { key, stableSamples, ready: stableSamples >= required };
}

export function fingerprintVisualSnapshot(snapshot) {
  const stable = {
    title: snapshot.title,
    path: snapshot.path,
    viewport: snapshot.viewport,
    main: snapshot.main,
    controls: snapshot.controls,
    visualSignature: snapshot.visualSignature ?? normalizeVisualSignature(snapshot.semanticSignature),
  };
  return createHash('sha256').update(JSON.stringify(stable)).digest('hex');
}

/**
 * The visual test must not inherit a machine's default Chromium window size.
 * When a baseline exists, its viewport is the contract. A viewport change is
 * allowed only as an explicit baseline-update operation.
 */
export function resolveVisualViewport(previous, env = process.env) {
  const explicitWidth = env.VISUAL_VIEWPORT_WIDTH;
  const explicitHeight = env.VISUAL_VIEWPORT_HEIGHT;
  const hasExplicitWidth = explicitWidth !== undefined && explicitWidth !== '';
  const hasExplicitHeight = explicitHeight !== undefined && explicitHeight !== '';
  if (hasExplicitWidth !== hasExplicitHeight) throw new Error('VISUAL_VIEWPORT_OVERRIDE_REQUIRES_WIDTH_AND_HEIGHT');

  let requested = null;
  if (hasExplicitWidth && hasExplicitHeight) {
    const width = Number(explicitWidth);
    const height = Number(explicitHeight);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 320 || width > 7680 || height < 240 || height > 4320) {
      throw new Error('VISUAL_VIEWPORT_OVERRIDE_INVALID_RANGE');
    }
    requested = [width, height];
  }

  const rows = Array.isArray(previous?.routes) ? previous.routes : [];
  const baselineViewports = [...new Map(rows
    .filter((row) => Array.isArray(row.viewport) && row.viewport.length === 2)
    .map((row) => [JSON.stringify(row.viewport), row.viewport])).values()];
  if (baselineViewports.length > 1) throw new Error('VISUAL_BASELINE_VIEWPORT_INCONSISTENT');
  const baselineViewport = baselineViewports[0] ?? null;
  if (baselineViewport && requested && !sameArray(baselineViewport, requested) && env.UPDATE_VISUAL_BASELINE !== '1') {
    throw new Error('VISUAL_VIEWPORT_OVERRIDE_REQUIRES_BASELINE_UPDATE');
  }
  return requested ?? baselineViewport ?? [...DEFAULT_VISUAL_VIEWPORT];
}

function assertLegacyStructureMatches(old, current, { compareMainY = true } = {}) {
  if (!sameArray(old.viewport, current.viewport)) {
    throw new Error(`VISUAL_BASELINE_VIEWPORT_CHANGED:${current.role}:${current.route}`);
  }
  if (old.path !== current.path) {
    throw new Error(`VISUAL_BASELINE_PATH_CHANGED:${current.role}:${current.route}`);
  }
  const oldMain = old.main ?? {};
  const currentMain = current.main ?? {};
  for (const property of ['x', 'w']) {
    if (!withinLegacyTolerance(oldMain[property], currentMain[property])) {
      throw new Error(`VISUAL_BASELINE_LAYOUT_CHANGED:${current.role}:${current.route}:main.${property}:legacy=${oldMain[property]}:current=${currentMain[property]}:tolerance=${LEGACY_VISUAL_GEOMETRY_TOLERANCE_PX}px`);
    }
  }
  if (compareMainY && !withinLegacyTolerance(oldMain.y, currentMain.y)) {
    throw new Error(`VISUAL_BASELINE_LAYOUT_CHANGED:${current.role}:${current.route}:main.y:legacy=${oldMain.y}:current=${currentMain.y}:tolerance=${LEGACY_VISUAL_GEOMETRY_TOLERANCE_PX}px`);
  }
  // A one-time browser/scrollbar normalization can shift document scrollWidth
  // by a pixel even when current content does not overflow. The current runner
  // separately enforces scrollWidth <= viewport + 1 before reaching migration.
  if (!withinLegacyTolerance(old.scrollWidth, current.scrollWidth)) {
    throw new Error(`VISUAL_BASELINE_SCROLL_WIDTH_CHANGED:${current.role}:${current.route}:legacy=${old.scrollWidth}:current=${current.scrollWidth}:tolerance=${LEGACY_VISUAL_GEOMETRY_TOLERANCE_PX}px`);
  }
}

const AUTHENTICATED_VISUAL_ROLES = new Set(['admin', 'teacher', 'student']);

function assertLegacyVerticalOffsetsAreCoherent(oldByKey, currentByKey) {
  const authenticatedDeltas = [];
  for (const [key, current] of currentByKey) {
    const old = oldByKey.get(key);
    const delta = Number(current?.main?.y) - Number(old?.main?.y);
    if (!Number.isFinite(delta)) throw new Error(`VISUAL_BASELINE_LAYOUT_MISSING:${key}:main.y`);
    if (AUTHENTICATED_VISUAL_ROLES.has(current.role)) authenticatedDeltas.push({ key, delta });
    else if (!withinLegacyTolerance(delta, 0)) {
      throw new Error(`VISUAL_BASELINE_LAYOUT_CHANGED:${key}:main.y:legacy=${old?.main?.y}:current=${current?.main?.y}:public-routes-must-remain-aligned`);
    }
  }

  const representedRoles = new Set([...currentByKey.values()].filter((row) => AUTHENTICATED_VISUAL_ROLES.has(row.role)).map((row) => row.role));
  for (const role of AUTHENTICATED_VISUAL_ROLES) {
    if (!representedRoles.has(role)) throw new Error(`VISUAL_BASELINE_AUTH_ROLE_MISSING:${role}`);
  }
  if (!authenticatedDeltas.length) throw new Error('VISUAL_BASELINE_AUTH_SHELL_SHIFT_NOT_MEASURABLE');

  const distinctDeltas = [...new Set(authenticatedDeltas.map(({ delta }) => delta))];
  if (distinctDeltas.length !== 1) {
    const detail = authenticatedDeltas.map(({ key, delta }) => `${key}=${delta}`).join(',');
    throw new Error(`VISUAL_BASELINE_AUTH_SHELL_OFFSET_INCONSISTENT:${detail}`);
  }
  const [sharedDelta] = distinctDeltas;
  if (Math.abs(sharedDelta) > LEGACY_AUTH_SHELL_Y_SHIFT_MAX_PX) {
    throw new Error(`VISUAL_BASELINE_AUTH_SHELL_SHIFT_EXCEEDS_LIMIT:${sharedDelta}:max=${LEGACY_AUTH_SHELL_Y_SHIFT_MAX_PX}`);
  }
}

export function migrateLegacyVisualBaseline(previous, currentRows) {
  if (previous?.version !== 1 || !Array.isArray(previous.routes)) {
    throw new Error('VISUAL_BASELINE_MIGRATION_REQUIRES_V1_BASELINE');
  }
  const oldByKey = new Map(previous.routes.map((row) => [routeKey(row), row]));
  const currentByKey = new Map(currentRows.map((row) => [routeKey(row), row]));
  if (oldByKey.size !== currentByKey.size) {
    throw new Error(`VISUAL_BASELINE_ROUTE_COUNT_CHANGED:${oldByKey.size}:${currentByKey.size}`);
  }
  for (const [key, current] of currentByKey) {
    const old = oldByKey.get(key);
    if (!old) throw new Error(`VISUAL_BASELINE_ROUTE_MISSING:${key}`);
    // V1 stored global navigation text rather than a content fingerprint.
    // Compare route/viewport/width/overflow invariants first. Vertical offsets
    // are checked as a separate cohort contract below because the shared signed-in
    // shell was deliberately changed since V1, while public routes must stay put.
    assertLegacyStructureMatches(old, current, { compareMainY: false });
  }
  assertLegacyVerticalOffsetsAreCoherent(oldByKey, currentByKey);
  for (const key of oldByKey.keys()) {
    if (!currentByKey.has(key)) throw new Error(`VISUAL_BASELINE_ROUTE_REMOVED:${key}`);
  }
  return { version: VISUAL_BASELINE_VERSION, routes: currentRows };
}

function assertV2LayoutMatches(old, current) {
  if (old.role !== current.role || old.path !== current.path || !sameArray(old.viewport, current.viewport)) {
    throw new Error(`VISUAL_BASELINE_V2_MIGRATION_ROUTE_OR_VIEWPORT_CHANGED:${routeKey(current)}`);
  }
  for (const property of ['x', 'y', 'w', 'h']) {
    if ((old.main ?? {})[property] !== (current.main ?? {})[property]) {
      throw new Error(`VISUAL_BASELINE_V2_MIGRATION_LAYOUT_CHANGED:${routeKey(current)}:main.${property}:old=${old.main?.[property]}:current=${current.main?.[property]}`);
    }
  }
  if (old.controls !== current.controls) {
    throw new Error(`VISUAL_BASELINE_V2_MIGRATION_CONTROLS_CHANGED:${routeKey(current)}:old=${old.controls}:current=${current.controls}`);
  }
  if (old.scrollWidth !== current.scrollWidth) {
    throw new Error(`VISUAL_BASELINE_V2_MIGRATION_SCROLL_WIDTH_CHANGED:${routeKey(current)}:old=${old.scrollWidth}:current=${current.scrollWidth}`);
  }
}

/** One-time migration of V1 or V2 into the stable V3 visual contract. */
export function migrateVisualBaseline(previous, currentRows) {
  if (previous?.version === 1) return migrateLegacyVisualBaseline(previous, currentRows);
  if (previous?.version !== 2 || !Array.isArray(previous.routes)) throw new Error('VISUAL_BASELINE_MIGRATION_REQUIRES_V1_OR_V2_BASELINE');
  const oldByKey = new Map(previous.routes.map((row) => [routeKey(row), row]));
  const currentByKey = new Map(currentRows.map((row) => [routeKey(row), row]));
  if (oldByKey.size !== currentByKey.size) throw new Error(`VISUAL_BASELINE_ROUTE_COUNT_CHANGED:${oldByKey.size}:${currentByKey.size}`);
  for (const [key, current] of currentByKey) {
    const old = oldByKey.get(key);
    if (!old) throw new Error(`VISUAL_BASELINE_ROUTE_MISSING:${key}`);
    assertV2LayoutMatches(old, current);
  }
  for (const key of oldByKey.keys()) if (!currentByKey.has(key)) throw new Error(`VISUAL_BASELINE_ROUTE_REMOVED:${key}`);
  return { version: VISUAL_BASELINE_VERSION, routes: currentRows };
}

function signatureDiffKeys(oldSignature, currentSignature) {
  const left = oldSignature && typeof oldSignature === 'object' ? oldSignature : {};
  const right = currentSignature && typeof currentSignature === 'object' ? currentSignature : {};
  return ['headings', 'actions', 'regions', 'contentLayout']
    .filter((key) => JSON.stringify(left[key] ?? null) !== JSON.stringify(right[key] ?? null));
}

export function compareVisualBaseline(previous, currentRows) {
  if (previous?.version !== VISUAL_BASELINE_VERSION || !Array.isArray(previous.routes)) {
    throw new Error('VISUAL_BASELINE_VERSION_UNSUPPORTED');
  }
  const oldByKey = new Map(previous.routes.map((row) => [routeKey(row), row]));
  const currentByKey = new Map(currentRows.map((row) => [routeKey(row), row]));
  if (oldByKey.size !== currentByKey.size) throw new Error(`VISUAL_BASELINE_ROUTE_COUNT_CHANGED:${oldByKey.size}:${currentByKey.size}`);
  for (const [key, current] of currentByKey) {
    const old = oldByKey.get(key);
    if (!old) throw new Error(`VISUAL_BASELINE_ROUTE_MISSING:${key}`);
    for (const property of ['x', 'y', 'w', 'h']) {
      if ((old.main ?? {})[property] !== (current.main ?? {})[property]) {
        throw new Error(`VISUAL_REGRESSION_LAYOUT:${current.role}:${current.route}:main.${property}:baseline=${old.main?.[property]}:current=${current.main?.[property]}`);
      }
    }
    if (old.controls !== current.controls) {
      throw new Error(`VISUAL_REGRESSION_CONTROLS:${current.role}:${current.route}:baseline=${old.controls}:current=${current.controls}`);
    }
    if (old.fingerprint !== current.fingerprint) {
      const diffs = signatureDiffKeys(old.visualSignature, current.visualSignature);
      throw new Error(`VISUAL_REGRESSION:${current.role}:${current.route}:changed=${diffs.join(',') || 'fingerprint-only'}`);
    }
  }
  for (const key of oldByKey.keys()) if (!currentByKey.has(key)) throw new Error(`VISUAL_BASELINE_ROUTE_REMOVED:${key}`);
  return true;
}


/**
 * Validate a legacy visual baseline without persisting machine-specific geometry.
 *
 * V1/V2 snapshots predate the current stable signature contract. Their migration
 * can validate legacy route, viewport, width, shell-offset, and overflow invariants,
 * but the resulting V3 snapshot is derived from the current browser environment.
 * It must stay in memory unless the operator explicitly approves an update through
 * UPDATE_VISUAL_BASELINE=1 in the runner.
 */
export function resolveVisualBaselineMigration(previous, currentRows) {
  if (![1, 2].includes(previous?.version)) {
    throw new Error('VISUAL_BASELINE_MIGRATION_REQUIRES_V1_OR_V2_BASELINE');
  }
  const baseline = migrateVisualBaseline(previous, currentRows);
  return {
    baseline,
    persist: false,
    status: `validated legacy v${previous.version} baseline in memory for ${currentRows.length} routes; original baseline retained (review audit/visual/latest-current.json and set UPDATE_VISUAL_BASELINE=1 only to persist an approved V3 baseline)`,
  };
}
