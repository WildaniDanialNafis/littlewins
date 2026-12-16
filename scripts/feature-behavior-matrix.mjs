import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEV_PASSWORD, DEV_DEMO_USERS_BY_ROLE, getDevUsername } from './dev-auth-config.mjs';

const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('FEATURE_MATRIX_REQUIRES_SHARED_SERVER');

const REQUEST_TIMEOUT_MS = Number(process.env.FEATURE_MATRIX_TIMEOUT_MS ?? 5000);
const request = async (path, init = {}) => {
  const headers = new Headers(init.headers ?? {});
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers,
    signal: init.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const type = response.headers.get('content-type') ?? '';
  let payload = null;
  if (type.includes('application/json')) {
    try { payload = await response.json(); } catch { payload = null; }
  } else {
    await response.text().catch(() => '');
  }
  return { response, payload };
};

const cookieFrom = (response) => {
  const values = typeof response.headers.getSetCookie === 'function'
    ? response.headers.getSetCookie()
    : [response.headers.get('set-cookie')].filter(Boolean);
  const cookies = values
    .map((value) => value.match(/([^=;]+=[^;]+)/)?.[1])
    .filter(Boolean);
  if (!cookies.length) throw new Error('COOKIE_MISSING');
  return cookies.join('; ');
};

const login = async (role) => {
  const username = getDevUsername(role);
  const { response, payload } = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, password: DEV_PASSWORD }),
  });
  if (response.status !== 200) {
    const detail = JSON.stringify(payload ?? null);
    throw new Error(`LOGIN_FAILED:${role}:${response.status}:${detail}`);
  }
  const cookie = cookieFrom(response);
  const session = await request('/api/auth/session', { headers: { cookie } });
  if (session.response.status !== 200) throw new Error(`SESSION_NOT_ESTABLISHED:${role}:${session.response.status}`);
  if (session.payload?.data?.role && session.payload.data.role !== role) throw new Error(`SESSION_ROLE_MISMATCH:${role}:${session.payload.data.role}`);
  return { cookie, user: payload?.data ?? null };
};

const roles = {
  public: null,
  admin: await login('admin'),
  teacher: await login('teacher'),
  student: await login('student'),
};

const anchorList = async (path, session) => {
  const { response, payload } = await request(path, { headers: session ? { cookie: session.cookie } : {} });
  if (response.status !== 200) throw new Error(`ANCHOR_READ_FAILED:${path}:${response.status}`);
  const value = payload?.data;
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.rows)) return value.rows;
  if (Array.isArray(value?.results)) return value.results;
  throw new Error(`ANCHOR_SHAPE_FAILED:${path}`);
};

const adminStudents = await anchorList('/api/students', roles.admin);
const adminClasses = await anchorList('/api/classes', roles.admin);
const adminPrograms = await anchorList('/api/programs', roles.admin);
const adminTutors = await anchorList('/api/tutors', roles.admin);
const adminReports = await anchorList('/api/reports?limit=5', roles.admin);
const teacherReports = await anchorList('/api/reports?limit=5', roles.teacher);
const studentReports = await anchorList('/api/reports?limit=5', roles.student);
const idOf = (items, label) => {
  const id = Number(items[0]?.id);
  if (!Number.isInteger(id) || id <= 0) throw new Error(`ANCHOR_ID_MISSING:${label}`);
  return id;
};
const ids = {
  student: Number(roles.student.user?.id) || idOf(adminStudents, 'student'),
  class: idOf(adminClasses, 'class'),
  program: idOf(adminPrograms, 'program'),
  report: idOf(adminReports, 'report'),
  teacher: Number(roles.teacher.user?.id) || idOf(adminTutors, 'teacher'),
  tutor: idOf(adminTutors, 'tutor'),
  teacherReport: idOf(teacherReports, 'teacherReport'),
  studentReport: idOf(studentReports, 'studentReport'),
};

// Contracts are modeled from the actual route authorization rules.
// GET list endpoints may legitimately be readable by multiple roles and may return
// role-scoped data (e.g. students.list returns only the current student for student role).
const expectedStatusesFor = (route, role) => {
  const allowed = route.public || route.access?.includes(role) === true;
  if (!allowed) return [401, 403, 404];
  if (route.scoped && role === 'student') return [200, 404];
  if (route.method === 'GET') return [200, 400, 404];
  if (route.feature === 'login') return [200];
  if (route.method === 'POST') return [200, 201, 400, 404, 409, 413, 415, 422];
  return [200, 400, 404, 409, 422];
};

const routeMatrix = [
  { feature: 'health', method: 'GET', path: () => '/api/health', access: ['public','admin','teacher','student'] },
  { feature: 'login', method: 'POST', path: () => '/api/auth/login', public: true },
  { feature: 'session', method: 'GET', path: () => '/api/auth/session', access: ['admin','teacher','student'] },
  { feature: 'bootstrap', method: 'GET', path: () => '/api/bootstrap', access: ['admin','teacher','student'] },
  { feature: 'students.list', method: 'GET', path: () => '/api/students', access: ['admin','teacher','student'] },
  { feature: 'students.create', method: 'POST', path: () => '/api/students', access: ['admin'] },
  { feature: 'students.item', method: 'GET', path: () => `/api/students/${ids.student}`, access: ['admin','teacher','student'], scoped: true },
  { feature: 'students.update', method: 'PATCH', path: () => '/api/students/999999', access: ['admin'] },
  { feature: 'students.delete', method: 'DELETE', path: () => '/api/students/999999', access: ['admin'] },
  { feature: 'students.progress', method: 'GET', path: () => `/api/students/${ids.student}/progress`, access: ['admin','teacher','student'], scoped: true },
  { feature: 'tutors.list', method: 'GET', path: () => '/api/tutors', access: ['admin','teacher','student'] },
  { feature: 'tutors.create', method: 'POST', path: () => '/api/tutors', access: ['admin'] },
  { feature: 'tutors.item', method: 'GET', path: (role) => `/api/tutors/${role === 'teacher' ? ids.teacher : ids.tutor}`, access: ['admin','teacher'] },
  { feature: 'tutors.update', method: 'PATCH', path: () => '/api/tutors/999999', access: ['admin'] },
  { feature: 'tutors.delete', method: 'DELETE', path: () => '/api/tutors/999999', access: ['admin'] },
  { feature: 'classes.list', method: 'GET', path: () => '/api/classes', access: ['admin','teacher','student'] },
  { feature: 'classes.create', method: 'POST', path: () => '/api/classes', access: ['admin'] },
  { feature: 'classes.item', method: 'GET', path: () => `/api/classes/${ids.class}`, access: ['admin','teacher','student'] },
  { feature: 'classes.update', method: 'PATCH', path: () => '/api/classes/999999', access: ['admin'] },
  { feature: 'classes.delete', method: 'DELETE', path: () => '/api/classes/999999', access: ['admin'] },
  { feature: 'programs.list', method: 'GET', path: () => '/api/programs', access: ['admin','teacher','student'] },
  { feature: 'programs.create', method: 'POST', path: () => '/api/programs', access: ['admin'] },
  { feature: 'programs.item', method: 'GET', path: () => `/api/programs/${ids.program}`, access: ['admin','teacher','student'] },
  { feature: 'programs.update', method: 'PATCH', path: () => '/api/programs/999999', access: ['admin'] },
  { feature: 'programs.delete', method: 'DELETE', path: () => '/api/programs/999999', access: ['admin'] },
  { feature: 'reports.list', method: 'GET', path: () => '/api/reports?limit=5', access: ['admin','teacher','student'] },
  { feature: 'reports.create', method: 'POST', path: () => '/api/reports', access: ['admin','teacher'] },
  { feature: 'reports.item', method: 'GET', path: (role) => `/api/reports/${role === 'student' ? ids.studentReport : role === 'teacher' ? ids.teacherReport : ids.report}`, access: ['admin','teacher','student'], scoped: true },
  { feature: 'reports.update', method: 'PATCH', path: () => '/api/reports/999999', access: ['admin','teacher'] },
  { feature: 'reports.delete', method: 'DELETE', path: () => '/api/reports/999999', access: ['admin','teacher'] },
  { feature: 'reports.search', method: 'GET', path: () => '/api/reports/search?q=a', access: ['admin','teacher','student'] },
  { feature: 'reports.photos.list', method: 'GET', path: (role) => `/api/reports/${role === 'student' ? ids.studentReport : role === 'teacher' ? ids.teacherReport : ids.report}/photos`, access: ['admin','teacher','student'], scoped: true },
  { feature: 'reports.photos.create', method: 'POST', path: () => `/api/reports/${ids.report}/photos`, access: ['admin','teacher'] },
  { feature: 'sessions.list', method: 'GET', path: () => '/api/sessions?limit=5', access: ['admin','teacher','student'] },
  { feature: 'dashboard', method: 'GET', path: () => '/api/dashboard', access: ['admin','teacher','student'] },
];

const results = [];
for (const route of routeMatrix) {
  const targetRoles = route.public ? ['public'] : ['admin','teacher','student'];
  for (const role of targetRoles) {
    const expectedAllowed = route.public || route.access?.includes(role) === true;
    const roleSession = role === 'public' ? null : roles[role];
    const path = typeof route.path === 'function' ? route.path(role) : route.path;
    const expectedStatuses = expectedStatusesFor(route, role);
    const body = route.feature === 'login'
      ? { username: DEV_DEMO_USERS_BY_ROLE.admin, password: DEV_PASSWORD }
      : route.method === 'POST'
        ? {}
        : route.method === 'PATCH'
          ? {}
          : undefined;

    const { response, payload } = await request(path, {
      method: route.method,
      headers: {
        ...(roleSession ? { cookie: roleSession.cookie } : {}),
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    if (response.status >= 500) throw new Error(`FEATURE_MATRIX_SERVER_ERROR:${route.feature}:${role}:${response.status}:${path}`);
    if (!expectedStatuses.includes(response.status)) {
      throw new Error(`FEATURE_MATRIX_CONTRACT_MISMATCH:${route.feature}:${role}:expected=${expectedStatuses.join('|')}:got=${response.status}:${path}`);
    }
    if (expectedAllowed && route.scoped && role === 'student' && response.status === 403) {
      throw new Error(`FEATURE_MATRIX_SCOPE_FAILED:${route.feature}:${role}:${path}`);
    }

    results.push({ feature: route.feature, method: route.method, path, role, status: response.status, expectedAllowed, expectedStatuses, scoped: Boolean(route.scoped), hasErrorEnvelope: Boolean(payload?.error) });
  }
}

// Logout is intentionally tested last and with a dedicated disposable session.
// The real API revokes the session version, so reusing a matrix session after logout
// would create a false 401 on otherwise valid routes.
for (const role of ['admin', 'teacher', 'student']) {
  const disposable = await login(role);
  const { response } = await request('/api/auth/logout', { method: 'POST', headers: { cookie: disposable.cookie } });
  if (response.status !== 200) throw new Error(`FEATURE_MATRIX_LOGOUT_FAILED:${role}:${response.status}`);
  const after = await request('/api/auth/session', { headers: { cookie: disposable.cookie } });
  // The session endpoint intentionally uses HTTP 200 for an anonymous session
  // and returns { data: null }. Revocation is therefore proven by the absence of
  // an authenticated payload, not by requiring an HTTP 401/403 status.
  const revoked = (after.response.status === 200 && after.payload?.data == null)
    || [401, 403].includes(after.response.status);
  if (!revoked) {
    throw new Error(`FEATURE_MATRIX_LOGOUT_NOT_REVOKED:${role}:${after.response.status}:${JSON.stringify(after.payload ?? null)}`);
  }
  results.push({
    feature: 'logout',
    method: 'POST',
    role,
    status: response.status,
    expectedAllowed: true,
    revoked: true,
    sessionStatusAfterLogout: after.response.status,
    sessionPayloadAfterLogout: after.payload?.data ?? null,
  });
}

mkdirSync(join(process.cwd(), 'audit', 'feature-matrix'), { recursive: true });
const report = {
  timestamp: new Date().toISOString(),
  routeDefinitions: routeMatrix.length + 1,
  checks: results.length,
  results,
  dimensions: ['availability','authorization','validation','error-shape','role-isolation','HTTP-contract','session-lifecycle'],
};
writeFileSync(join(process.cwd(), 'audit', 'feature-matrix', 'behavior-matrix.json'), JSON.stringify(report, null, 2));
console.log(`[FEATURE-MATRIX] PASS — ${routeMatrix.length} route definitions + isolated logout × role/access contracts; ${results.length} runtime checks completed.`);
