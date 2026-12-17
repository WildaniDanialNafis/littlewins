import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { startChromium, createCdp, navigate, waitForExpression, replaceSessionCookie } from './cdp-utils.mjs';
import { advanceVisualSnapshotStability, compareVisualBaseline, fingerprintVisualSnapshot, migrateVisualBaseline, normalizeVisualSignature, resolveVisualViewport, resolveVisualBaselineMigration, VISUAL_BASELINE_VERSION } from '../lib/testing/visual-baseline.mjs';

const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('VISUAL_REGRESSION_REQUIRES_SHARED_SERVER');
const cookieFrom = (response) => ((typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [response.headers.get('set-cookie')].filter(Boolean))[0] ?? '').match(/([^=;]+=[^;]+)/)?.[1] ?? null;
const login = async (username) => {
  const response = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, password: 'password' }),
  });
  if (!response.ok) throw new Error(`LOGIN_FAILED:${username}`);
  return cookieFrom(response);
};

const roles = {
  admin: await login('wildani'),
  teacher: await login('laila'),
  student: await login('azka'),
};
const routeSets = {
  public: ['/', '/login'],
  admin: ['/admin/dashboard', '/admin/classes', '/admin/programs', '/admin/students', '/admin/teachers', '/admin/reports'],
  teacher: ['/teacher/dashboard', '/teacher/profile', '/teacher/reports'],
  student: ['/student/dashboard', '/student/profile', '/student/reports'],
};

const dir = join(process.cwd(), 'audit', 'visual');
mkdirSync(dir, { recursive: true });
const baselinePath = join(dir, 'baseline.json');
let previousBaseline = null;
if (existsSync(baselinePath)) previousBaseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
const targetViewport = resolveVisualViewport(previousBaseline);

const browser = await startChromium();
let cdp;
const setCookie = async (cookie) => replaceSessionCookie(cdp, cookie);
const snapshotExpression = `JSON.stringify((() => {
  const clean = (value) => String(value || '').replace(/\\s+/g, ' ').trim().slice(0, 120);
  const rect = (element) => {
    if (!element) return null;
    const box = element.getBoundingClientRect();
    return { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.width), h: Math.round(box.height) };
  };
  const main = document.querySelector('main');
  const selected = main ? [...main.querySelectorAll('h1,h2,h3,section,article,form,table,button,input,select,textarea,[role="alert"],[role="status"]')].slice(0, 80) : [];
  const semanticSignature = {
    headings: main ? [...main.querySelectorAll('h1,h2,h3')].map((element) => ({ tag: element.tagName, name: clean(element.textContent) })) : [],
    actions: main ? [...main.querySelectorAll('button,input,select,textarea,[role="button"],a[href]')].slice(0, 100).map((element) => ({
      tag: element.tagName,
      role: element.getAttribute('role') || '',
      name: clean(element.getAttribute('aria-label') || element.getAttribute('placeholder') || element.textContent || element.value || ''),
      target: element.tagName === 'A' ? (element.getAttribute('href') || '').split('#')[0].slice(0, 180) : '',
      disabled: Boolean(element.disabled),
      type: element.getAttribute('type') || '',
      inputMode: element.getAttribute('inputmode') || '',
    })) : [],
    regions: ['header','nav','aside','footer'].map((selector) => [...document.querySelectorAll(selector)].map((element) => ({
      tag: element.tagName,
      role: element.getAttribute('role') || '',
      box: rect(element),
      visible: Boolean(element.getClientRects().length) && getComputedStyle(element).visibility !== 'hidden',
      childCount: element.children.length,
    }))),
    contentLayout: selected.map((element) => ({
      tag: element.tagName,
      role: element.getAttribute('role') || '',
      box: rect(element),
      className: typeof element.className === 'string' ? element.className.split(/\\s+/).filter(Boolean).sort().join(' ') : '',
      name: ['H1','H2','H3','INPUT','SELECT','TEXTAREA'].includes(element.tagName)
        ? clean(element.getAttribute('aria-label') || element.getAttribute('placeholder') || element.textContent || element.value || '')
        : '',
    })),
  };
  const box = rect(main);
  return {
    title: document.title,
    path: location.pathname,
    viewport: [innerWidth, innerHeight],
    layoutViewportWidth: document.documentElement.clientWidth,
    main: box,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    // Keep the content contract independent from responsive shell controls.
    // The shell gets its own geometry/visibility/child-count signature above.
    controls: main ? main.querySelectorAll('button,input,textarea,select,a[href]').length : 0,
    semanticSignature,
  };
})())`;

try {
  cdp = await createCdp(browser.pageWsUrl);
  // Normalize viewport geometry and scrollbar behavior across Chromium builds
  // and host operating systems. A host's reserved vertical scrollbar must not
  // shrink only the public <main> and look like an application regression.
  await cdp.sendRetry('Emulation.setDeviceMetricsOverride', {
    width: targetViewport[0],
    height: targetViewport[1],
    deviceScaleFactor: 1,
    mobile: false,
    screenWidth: targetViewport[0],
    screenHeight: targetViewport[1],
  }, { attempts: 3, timeoutMs: 5000 });
  await cdp.sendRetry('Emulation.setScrollbarsHidden', { hidden: true }, { attempts: 3, timeoutMs: 5000 });
  const rows = [];
  for (const [role, routes] of Object.entries(routeSets)) {
    await setCookie(roles[role] ?? '');
    for (const route of routes) {
      await navigate(cdp, `${base}${route}`);
      // Wait for the app shell, web fonts, and a settled layout before taking
      // the structural snapshot; readyState alone does not guarantee hydration
      // or font metrics are stable.
      await waitForExpression(cdp, 'document.readyState === "complete" && !!document.querySelector("main") && (!document.fonts || document.fonts.status === "loaded")');
      // A completed document and two animation frames do not guarantee that the
      // primary region has completed its first layout (notably on the public
      // route during a concurrent release test run). Sample the full structural
      // snapshot until the main box is non-zero and the geometry/semantics are
      // identical across three consecutive samples. This never changes or
      // accepts a baseline; a persistently zero-width page still fails closed.
      const layoutDeadline = Date.now() + 10000;
      let snapshot = null;
      let stabilityState = { key: null, stableSamples: 0, ready: false };
      let lastMain = null;
      while (Date.now() < layoutDeadline) {
        const candidate = JSON.parse(await waitForExpression(cdp, snapshotExpression));
        if (candidate.path !== route) throw new Error(`VISUAL_ROUTE_REDIRECT:${role}:${route}:${candidate.path}`);
        if (candidate.viewport[0] !== targetViewport[0] || candidate.viewport[1] !== targetViewport[1]) {
          throw new Error(`VISUAL_VIEWPORT_NOT_APPLIED:${role}:${route}:expected=${targetViewport.join('x')}:actual=${candidate.viewport.join('x')}`);
        }
        if (candidate.layoutViewportWidth !== targetViewport[0]) {
          throw new Error(`VISUAL_LAYOUT_VIEWPORT_NOT_NORMALIZED:${role}:${route}:expected=${targetViewport[0]}:actual=${candidate.layoutViewportWidth}`);
        }
        lastMain = candidate.main;
        stabilityState = advanceVisualSnapshotStability(stabilityState, candidate, 3);
        if (stabilityState.ready) {
          snapshot = candidate;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 80));
      }
      if (!snapshot) {
        throw new Error(`VISUAL_MAIN_LAYOUT_NOT_STABLE:${role}:${route}:last=${JSON.stringify(lastMain)}:stableSamples=${stabilityState.stableSamples}`);
      }
      if (snapshot.scrollWidth > snapshot.viewport[0] + 1) throw new Error(`VISUAL_HORIZONTAL_OVERFLOW:${role}:${route}`);
      const visualSignature = normalizeVisualSignature(snapshot.semanticSignature);
      const fingerprint = fingerprintVisualSnapshot({ ...snapshot, visualSignature });
      const stable = { ...snapshot, visualSignature };
      delete stable.semanticSignature;
      delete stable.layoutViewportWidth;
      rows.push({ role, route, ...stable, fingerprint });
    }
  }

  let baselineStatus;
  // Retain the normalized snapshot independently of the checked-in baseline so
  // a failed comparison provides field-level evidence instead of only a hash.
  writeFileSync(join(dir, 'latest-current.json'), JSON.stringify({ version: VISUAL_BASELINE_VERSION, routes: rows }, null, 2));
  if (!existsSync(baselinePath)) {
    if (process.env.UPDATE_VISUAL_BASELINE !== '1') throw new Error('VISUAL_BASELINE_MISSING:review audit/visual/latest-current.json, then set UPDATE_VISUAL_BASELINE=1 to create it');
    writeFileSync(baselinePath, JSON.stringify({ version: VISUAL_BASELINE_VERSION, routes: rows }, null, 2));
    baselineStatus = `initialized explicitly approved v${VISUAL_BASELINE_VERSION} baseline for ${rows.length} routes`;
  } else {
    const previous = JSON.parse(readFileSync(baselinePath, 'utf8'));
    if (process.env.UPDATE_VISUAL_BASELINE === '1') {
      writeFileSync(baselinePath, JSON.stringify({ version: VISUAL_BASELINE_VERSION, routes: rows }, null, 2));
      baselineStatus = `explicitly updated reviewed v${VISUAL_BASELINE_VERSION} baseline for ${rows.length} routes`;
    } else if (previous.version === 1 || previous.version === 2) {
      // Legacy migration validates supported invariants but is derived from the
      // current host's browser/font rendering. Keep it in memory: never rewrite
      // the checked-in source baseline or bake a CI-host snapshot into a release.
      const migration = resolveVisualBaselineMigration(previous, rows);
      if (migration.persist) writeFileSync(baselinePath, JSON.stringify(migration.baseline, null, 2));
      baselineStatus = migration.status;
    } else {
      try {
        compareVisualBaseline(previous, rows);
        baselineStatus = `${rows.length} routes match the stable v${VISUAL_BASELINE_VERSION} visual baseline`;
      } catch (error) {
        const oldByKey = new Map((previous.routes ?? []).map((row) => [`${row.role}:${row.route}`, row]));
        const changed = rows.flatMap((current) => {
          const old = oldByKey.get(`${current.role}:${current.route}`);
          if (!old) return [{ role: current.role, route: current.route, changes: ['route-missing-from-baseline'] }];
          const changes = [];
          for (const property of ['x', 'y', 'w', 'h']) if (old.main?.[property] !== current.main?.[property]) changes.push(`main.${property}`);
          if (old.controls !== current.controls) changes.push('controls');
          if (old.fingerprint !== current.fingerprint) {
            for (const key of ['headings', 'actions', 'regions', 'contentLayout']) {
              if (JSON.stringify(old.visualSignature?.[key] ?? null) !== JSON.stringify(current.visualSignature?.[key] ?? null)) changes.push(`visualSignature.${key}`);
            }
            if (!changes.length) changes.push('fingerprint');
          }
          return changes.length ? [{ role: current.role, route: current.route, changes, baselineMain: old.main, currentMain: current.main, baselineControls: old.controls, currentControls: current.controls }] : [];
        });
        writeFileSync(join(dir, 'latest-diff.json'), JSON.stringify({ baselineVersion: previous.version, currentVersion: VISUAL_BASELINE_VERSION, error: String(error?.message ?? error), changed }, null, 2));
        throw error;
      }
    }
  }

  const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  writeFileSync(join(dir, `run-${Date.now()}.json`), JSON.stringify({ hash: hash(rows), routes: rows }, null, 2));
  console.log(`[VISUAL] PASS — ${baselineStatus}.`);
} finally {
  cdp?.close();
  browser.kill();
}
