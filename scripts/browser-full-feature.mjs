import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { startChromium, createCdp, navigate, waitForExpression, replaceSessionCookie } from './cdp-utils.mjs';

const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('BROWSER_FULL_FEATURE_REQUIRES_SHARED_SERVER');

const json = async (url, init = {}) => {
  const response = await fetch(`${base}${url}`, init);
  const type = response.headers.get('content-type') ?? '';
  if (!type.includes('application/json')) throw new Error(`NON_JSON:${response.status}:${url}:${(await response.text()).slice(0, 240)}`);
  return { response, payload: await response.json() };
};

const cookieFrom = (response) => {
  const values = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [response.headers.get('set-cookie')].filter(Boolean);
  const match = (values[0] ?? '').match(/([^=;]+=[^;]+)/);
  if (!match) throw new Error('COOKIE_MISSING');
  return match[1];
};

const login = async (username, password = 'password') => {
  const result = await json('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (result.response.status !== 200) throw new Error(`LOGIN_FAILED:${username}:${result.response.status}`);
  return { cookie: cookieFrom(result.response), user: result.payload.data };
};

const request = (url, cookie) => json(url, { headers: cookie ? { cookie } : {} });

const extractCollection = (payload) => {
  const data = payload?.data;
  if (Array.isArray(data)) return data;
  const candidates = [data?.items, data?.rows, data?.results, data?.data?.items, data?.data?.rows, data?.data?.results];
  return candidates.find(Array.isArray) ?? null;
};

const listData = async (url, cookie, label) => {
  const result = await request(url, cookie);
  if (!result.response.ok || !result.payload || !('data' in result.payload)) throw new Error(`API_ANCHOR_FAILED:${label}:${url}:${result.response.status}`);
  const value = extractCollection(result.payload);
  if (!value) throw new Error(`API_ANCHOR_SHAPE_FAILED:${label}:${url}`);
  return value;
};

const admin = await login('wildani');
const teacher = await login('laila');
const student = await login('azka');

const students = await listData('/api/students', admin.cookie, 'students');
const classes = await listData('/api/classes', admin.cookie, 'classes');
const programs = await listData('/api/programs', admin.cookie, 'programs');
const reports = await listData('/api/reports?limit=5', admin.cookie, 'admin-reports');
const teacherReports = await listData('/api/reports?limit=5', teacher.cookie, 'teacher-reports');
const studentReports = await listData('/api/reports?limit=5', student.cookie, 'student-reports');
const ids = {
  student: Number(students[0]?.id), class: Number(classes[0]?.id), program: Number(programs[0]?.id), report: Number(reports[0]?.id),
  teacherReport: Number(teacherReports[0]?.id), studentReport: Number(studentReports[0]?.id),
};
for (const [name, value] of Object.entries(ids)) if (!Number.isInteger(value) || value <= 0) throw new Error(`BROWSER_E2E_ANCHOR_MISSING:${name}`);

const browser = await startChromium();
const cdp = await createCdp(browser.pageWsUrl);
const outDir = join(process.cwd(), 'audit', 'browser');
mkdirSync(outDir, { recursive: true });
const roles = { admin: admin.cookie, teacher: teacher.cookie, student: student.cookie };
const publicRoutes = ['/', '/login'];
const roleRoutes = {
  admin: ['/settings', '/admin/dashboard', '/admin/classes', '/admin/classes/new', `/admin/classes/${ids.class}/edit`, '/admin/programs', '/admin/programs/new', `/admin/programs/${ids.program}/edit`, '/admin/students', '/admin/students/new', `/admin/students/${ids.student}/edit`, '/admin/teachers', '/admin/teachers/new', '/admin/reports', '/admin/reports/new', `/admin/reports/${ids.report}`, `/admin/reports/${ids.report}/edit`],
  teacher: ['/teacher/dashboard', '/teacher/profile', '/teacher/reports', '/teacher/reports/new', `/teacher/reports/${ids.teacherReport}`, `/teacher/reports/${ids.teacherReport}/edit`],
  student: ['/student/dashboard', '/student/profile', '/student/reports', `/student/reports/${ids.studentReport}`],
};

const setSessionCookie = async (cookie) => {
  await replaceSessionCookie(cdp, cookie);
  if (!cookie) return;
  const session = await request('/api/auth/session', cookie);
  const identity = session.payload?.data;
  if (!session.response.ok || !identity?.role) throw new Error(`BROWSER_SESSION_VERIFY_FAILED:${session.response.status}`);
  const expectedRole = Object.entries(roles).find(([, value]) => value === cookie)?.[0];
  if (expectedRole && identity.role !== expectedRole) throw new Error(`BROWSER_SESSION_IDENTITY_MISMATCH:${expectedRole}:${identity.role}`);
};

const snapshot = async () => JSON.parse(await waitForExpression(cdp, 'JSON.stringify({url:location.pathname,title:document.title,ready:document.readyState,body:document.body?.innerText?.slice(0,1400)||"",forms:document.forms.length,buttons:[...document.querySelectorAll("button")].map(x=>x.innerText.trim()).filter(Boolean).slice(0,40),inputs:[...document.querySelectorAll("input,textarea,select")].length})'));
const results = [];
try {
  await cdp.send('Network.enable');
  for (const route of publicRoutes) {
    await setSessionCookie('');
    await navigate(cdp, `${base}${route}`);
    const parsed = await snapshot();
    if (parsed.url !== route) throw new Error(`BROWSER_ROUTE_REDIRECT:public:${route}:${parsed.url}`);
    results.push({ role: 'public', route, finalPath: parsed.url, title: parsed.title, forms: parsed.forms, inputs: parsed.inputs, buttons: parsed.buttons });
  }
  for (const [role, cookie] of Object.entries(roles)) {
    await setSessionCookie(cookie);
    for (const route of roleRoutes[role]) {
      await navigate(cdp, `${base}${route}`);
      const parsed = await snapshot();
      if (parsed.url !== route) throw new Error(`BROWSER_ROUTE_REDIRECT:${role}:${route}:${parsed.url}`);
      if (/Application error|Internal Server Error|Unhandled Runtime Error/i.test(parsed.body)) throw new Error(`BROWSER_PAGE_ERROR:${role}:${route}`);
      results.push({ role, route, finalPath: parsed.url, title: parsed.title, forms: parsed.forms, inputs: parsed.inputs, buttons: parsed.buttons });
    }
  }
  const wrongRoleChecks = [
    { role: 'teacher', route: '/admin/dashboard', expected: ['/login', '/teacher/dashboard'] },
    { role: 'student', route: '/admin/dashboard', expected: ['/login', '/student/dashboard'] },
    { role: 'student', route: '/teacher/dashboard', expected: ['/login', '/student/dashboard'] },
    { role: 'teacher', route: '/admin/students', expected: ['/login', '/teacher/dashboard'] },
    { role: 'student', route: '/admin/reports', expected: ['/login', '/student/dashboard'] },
  ];
  for (const check of wrongRoleChecks) {
    await setSessionCookie(roles[check.role]);
    await navigate(cdp, `${base}${check.route}`);
    const parsed = await snapshot();
    if (!check.expected.includes(parsed.url)) throw new Error(`BROWSER_ROLE_GUARD_BYPASS:${check.role}:${check.route}:${parsed.url}`);
    results.push({ role: check.role, route: check.route, finalPath: parsed.url, guarded: true });
  }
  writeFileSync(join(outDir, 'full-feature-routes.json'), JSON.stringify({ timestamp: new Date().toISOString(), routeCounts: { public: publicRoutes.length, admin: roleRoutes.admin.length, teacher: roleRoutes.teacher.length, student: roleRoutes.student.length }, anchors: ids, routes: results }, null, 2));
  const authenticatedCount = roleRoutes.admin.length + roleRoutes.teacher.length + roleRoutes.student.length;
  console.log(`[BROWSER-FEATURE] PASS — ${publicRoutes.length + authenticatedCount} user-facing routes rendered with isolated ${Object.keys(roles).length}-role sessions; wrong-role guards verified.`);
} finally {
  cdp.close();
  browser.kill();
}
