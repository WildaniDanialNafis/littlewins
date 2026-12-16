import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { startChromium, createCdp, navigate, waitForExpression, replaceSessionCookie, initPageDomains } from './cdp-utils.mjs';

const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('ACCESSIBILITY_JOURNEY_REQUIRES_SHARED_SERVER');

const fetchJson = async (path, init = {}) => {
  const response = await fetch(`${base}${path}`, init);
  return {
    response,
    payload: response.headers.get('content-type')?.includes('application/json')
      ? await response.json().catch(() => null)
      : null,
  };
};

const cookieFrom = (response) => {
  const values = typeof response.headers.getSetCookie === 'function'
    ? response.headers.getSetCookie()
    : [response.headers.get('set-cookie')].filter(Boolean);
  return (values[0] ?? '').match(/([^=;]+=[^;]+)/)?.[1] ?? null;
};

const login = async (username) => {
  const result = await fetchJson('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, password: 'password' }),
  });
  if (result.response.status !== 200) throw new Error(`LOGIN_FAILED:${username}`);
  return cookieFrom(result.response);
};

const admin = await login('wildani');
const teacher = await login('laila');
const student = await login('azka');
const roles = { admin, teacher, student };
const routes = {
  public: ['/', '/login'],
  admin: ['/settings','/admin/dashboard','/admin/classes','/admin/classes/new','/admin/programs','/admin/programs/new','/admin/students','/admin/students/new','/admin/teachers','/admin/teachers/new','/admin/reports','/admin/reports/new'],
  teacher: ['/teacher/dashboard','/teacher/profile','/teacher/reports','/teacher/reports/new'],
  student: ['/student/dashboard','/student/profile','/student/reports'],
};

const browser = await startChromium();
const cdp = await createCdp(browser.pageWsUrl);
const checks = [];

const setCookie = async (cookie) => {
  await initPageDomains(cdp);
  if (!cookie) {
    const known = process.env.LITTLEWINS_SESSION_COOKIE_NAME || 'littlewins-session';
    try { await cdp.sendRetry('Network.deleteCookies', { name: known, domain: '127.0.0.1', path: '/' }, { attempts: 4, timeoutMs: 3500 }); } catch {}
    return;
  }
  await replaceSessionCookie(cdp, cookie);
};

const INSPECT_EXPRESSION = `(() => {
  const styleVisible = (e) => {
    try {
      const s = getComputedStyle(e);
      return s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
    } catch { return false; }
  };
  const isRenderedControl = (e) => {
    if (!styleVisible(e)) return false;
    if (e.hidden || e.getAttribute('aria-hidden') === 'true') return false;
    const s = getComputedStyle(e);
    if (s.pointerEvents === 'none') return false;
    const r = e.getBoundingClientRect();
    if (r.width <= 0 && r.height <= 0) return false;
    return true;
  };
  const controls = [...document.querySelectorAll('button,input,textarea,select')].filter(isRenderedControl);
  const links = [...document.querySelectorAll('a[href]')].filter(isRenderedControl);
  const accessibleName = (e) => {
    try {
      const aria = e.getAttribute('aria-label');
      if (aria && aria.trim()) return aria.trim();
      const labelledBy = e.getAttribute('aria-labelledby');
      if (labelledBy) {
        const text = labelledBy.split(/\\s+/).map((id) => document.getElementById(id)?.innerText || '').join(' ').trim();
        if (text) return text;
      }
      if (e.labels && e.labels.length) {
        const text = [...e.labels].map((label) => label.innerText || '').join(' ').trim();
        if (text) return text;
      }
      const title = e.getAttribute('title');
      if (title && title.trim()) return title.trim();
      return String(e.innerText || '').replace(/\\s+/g, ' ').trim();
    } catch { return ''; }
  };
  const labelled = (e) => accessibleName(e).length > 0;
  const visibleInteractive = [...controls, ...links];
  const badTab = visibleInteractive.filter((e) => {
    const t = e.getAttribute('tabindex');
    return t !== null && Number(t) < 0 && !e.disabled && e.getAttribute('aria-hidden') !== 'true';
  });
  const images = [...document.images];
  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(x => x.tagName);
  return {
    path: location.pathname,
    title: document.title || '',
    main: !!document.querySelector('main'),
    lang: document.documentElement.lang || '',
    controls: controls.length,
    labelled: controls.filter(labelled).length,
    images: images.length,
    imagesAlt: images.filter(x => x.hasAttribute('alt')).length,
    headings,
    buttons: [...document.querySelectorAll('button')].filter(styleVisible).length,
    badTab: badTab.length,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
  };
})()`;

const inspect = async () => {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const value = await waitForExpression(cdp, `JSON.stringify(${INSPECT_EXPRESSION})`, 5000, { transientRetries: 1 });
      return JSON.parse(value);
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((r) => setTimeout(r, 120 + attempt * 120));
    }
  }
  throw new Error('A11Y_INSPECT_UNREACHABLE');
};

try {
  for (const [role, roleRoutes] of Object.entries(routes)) {
    await setCookie(roles[role] ?? '');
    for (const route of roleRoutes) {
      await navigate(cdp, `${base}${route}`, 15000);
      const info = await inspect();
      if (info.path !== route) throw new Error(`A11Y_ROUTE_REDIRECT:${role}:${route}:${info.path}`);
      if (!info.main) throw new Error(`A11Y_MAIN_MISSING:${role}:${route}`);
      if (info.images !== info.imagesAlt) throw new Error(`A11Y_IMAGE_ALT_MISSING:${role}:${route}`);
      if (info.controls > 0 && info.controls !== info.labelled) throw new Error(`A11Y_UNLABELLED_CONTROL:${role}:${route}:${info.controls}:${info.labelled}`);
      if (!info.lang) throw new Error(`A11Y_LANG_MISSING:${role}:${route}`);
      if (info.badTab) throw new Error(`A11Y_BAD_TABINDEX:${role}:${route}`);
      if (info.overflow) throw new Error(`A11Y_HORIZONTAL_OVERFLOW:${role}:${route}`);
      checks.push({ role, route, ...info });
    }
  }
  mkdirSync(join(process.cwd(), 'audit', 'accessibility'), { recursive: true });
  writeFileSync(join(process.cwd(), 'audit', 'accessibility', 'journey.json'), JSON.stringify({ timestamp: new Date().toISOString(), routes: checks }, null, 2));
  console.log(`[A11Y] PASS — ${checks.length} public/role routes validated for landmarks, language, labelling, image alternatives, keyboard semantics and horizontal overflow.`);
} finally {
  cdp.close();
  browser.kill();
}
