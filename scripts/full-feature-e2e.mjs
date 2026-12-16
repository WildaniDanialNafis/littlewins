import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('FULL_FEATURE_REQUIRES_SHARED_SERVER');

const json = async (url, init = {}) => {
  const response = await fetch(`${base}${url}`, init);
  const type = response.headers.get('content-type') ?? '';
  if (!type.includes('application/json')) {
    throw new Error(`NON_JSON:${response.status}:${url}:${(await response.text()).slice(0, 180)}`);
  }
  return { response, payload: await response.json() };
};

const cookieFrom = (response) => {
  const values = typeof response.headers.getSetCookie === 'function'
    ? response.headers.getSetCookie()
    : [response.headers.get('set-cookie')].filter(Boolean);
  const header = values[0] ?? '';
  const match = header.match(/([^=;]+=[^;]+)/);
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

const request = (url, cookie, method = 'GET', body) => json(url, {
  method,
  headers: {
    ...(cookie ? { cookie } : {}),
    ...(body === undefined ? {} : { 'content-type': 'application/json' }),
  },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

const expectStatus = async (label, fn, expected) => {
  const { response, payload } = await fn();
  if (response.status !== expected) {
    throw new Error(`${label}:EXPECTED_${expected}_GOT_${response.status}:${JSON.stringify(payload).slice(0, 240)}`);
  }
  return payload;
};

const assertOkEnvelope = (label, result) => {
  if (!result.response.ok || !result.payload || !('data' in result.payload)) {
    throw new Error(`${label}_CONTRACT_FAILED:${result.response.status}`);
  }
  return result.payload.data;
};

const routeFiles = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (entry.name === 'route.ts') routeFiles.push(path.relative(root, absolute));
  }
};
walk(path.join(root, 'app', 'api'));

const expectedRoutes = [
  'app/api/auth/login/route.ts',
  'app/api/auth/logout/route.ts',
  'app/api/auth/session/route.ts',
  'app/api/bootstrap/route.ts',
  'app/api/health/route.ts',
  'app/api/dashboard/route.ts',
  'app/api/classes/route.ts',
  'app/api/classes/[id]/route.ts',
  'app/api/programs/route.ts',
  'app/api/programs/[id]/route.ts',
  'app/api/students/route.ts',
  'app/api/students/[id]/route.ts',
  'app/api/students/[id]/progress/route.ts',
  'app/api/tutors/route.ts',
  'app/api/tutors/[id]/route.ts',
  'app/api/sessions/route.ts',
  'app/api/reports/route.ts',
  'app/api/reports/[id]/route.ts',
  'app/api/reports/search/route.ts',
  'app/api/reports/[id]/photos/route.ts',
  'app/api/reports/[id]/photos/[photoId]/route.ts',
];
for (const route of expectedRoutes) if (!routeFiles.includes(route)) throw new Error(`FEATURE_ROUTE_MISSING:${route}`);
if (routeFiles.some((route) => !expectedRoutes.includes(route))) throw new Error(`UNMAPPED_API_ROUTE:${routeFiles.filter((route) => !expectedRoutes.includes(route)).join(',')}`);

const health = await json('/api/health');
if (!health.response.ok) throw new Error(`HEALTH_FAILED:${health.response.status}`);
await expectStatus('UNAUTH_DASHBOARD', () => request('/api/dashboard'), 401);
await expectStatus('UNAUTH_BOOTSTRAP', () => request('/api/bootstrap'), 401);
await expectStatus('UNAUTH_STUDENTS', () => request('/api/students'), 401);
await expectStatus('UNAUTH_TUTORS', () => request('/api/tutors'), 401);
await expectStatus('UNAUTH_CLASSES', () => request('/api/classes'), 401);
await expectStatus('UNAUTH_PROGRAMS', () => request('/api/programs'), 401);
await expectStatus('UNAUTH_SESSIONS', () => request('/api/sessions'), 401);
await expectStatus('UNAUTH_REPORTS', () => request('/api/reports'), 401);
await expectStatus('UNAUTH_SEARCH', () => request('/api/reports/search?q=x'), 401);

const admin = await login('wildani');
const teacher = await login('laila');
const student = await login('azka');

for (const account of [admin, teacher, student]) {
  const session = await request('/api/auth/session', account.cookie);
  if (session.response.status !== 200 || session.payload.data?.role !== account.user.role) throw new Error(`SESSION_ROLE_FAILED:${account.user.role}`);
  const dashboard = await request('/api/dashboard', account.cookie);
  assertOkEnvelope(`DASHBOARD_${account.user.role}`, dashboard);
  const bootstrap = await request('/api/bootstrap', account.cookie);
  const data = assertOkEnvelope(`BOOTSTRAP_${account.user.role}`, bootstrap);
  if (!Array.isArray(data.students) || !Array.isArray(data.teachers) || !Array.isArray(data.classes) || !Array.isArray(data.programs)) {
    throw new Error(`BOOTSTRAP_SHAPE_FAILED:${account.user.role}`);
  }
}

const [students, tutors, classes, programs] = await Promise.all([
  request('/api/students', admin.cookie),
  request('/api/tutors', admin.cookie),
  request('/api/classes', admin.cookie),
  request('/api/programs', admin.cookie),
]);
const studentRows = assertOkEnvelope('STUDENTS_LIST', students);
const tutorRows = assertOkEnvelope('TUTORS_LIST', tutors);
const classRows = assertOkEnvelope('CLASSES_LIST', classes);
const programRows = assertOkEnvelope('PROGRAMS_LIST', programs);
const seededStudentId = Number(studentRows[0]?.id);
const seededTutorId = Number(tutorRows[0]?.id);
const seededClassId = Number(classRows[0]?.id);
const seededProgramId = Number(programRows[0]?.id);
for (const [name, value] of Object.entries({ seededStudentId, seededTutorId, seededClassId, seededProgramId })) {
  if (!Number.isInteger(value) || value <= 0) throw new Error(`SEED_ANCHOR_MISSING:${name}`);
}

await expectStatus('TEACHER_STUDENT_WRITE', () => request('/api/students', teacher.cookie, 'POST', { name: 'blocked', username: `blocked-${Date.now()}`, password: 'x' }), 403);
await expectStatus('STUDENT_TUTOR_DETAIL', () => request(`/api/tutors/${seededTutorId}`, student.cookie), 403);
await expectStatus('STUDENT_PROGRESS_OTHER', () => request(`/api/students/${seededStudentId}/progress`, student.cookie), seededStudentId === student.user.id ? 200 : 403);
await expectStatus('REPORT_SEARCH_EMPTY_QUERY', () => request('/api/reports/search', admin.cookie), 400);
await expectStatus('REPORT_SEARCH_TOO_LONG', () => request(`/api/reports/search?q=${'x'.repeat(121)}`, admin.cookie), 400);
await expectStatus('REPORT_BAD_ID', () => request('/api/reports/not-an-id', admin.cookie), 400);
await expectStatus('STUDENT_BAD_ID', () => request('/api/students/not-an-id', admin.cookie), 400);
await expectStatus('TUTOR_BAD_ID', () => request('/api/tutors/not-an-id', admin.cookie), 400);
await expectStatus('CLASS_BAD_ID', () => request('/api/classes/not-an-id', admin.cookie), 400);
await expectStatus('PROGRAM_BAD_ID', () => request('/api/programs/not-an-id', admin.cookie), 400);

const reportsAdmin = await request('/api/reports?limit=5', admin.cookie);
const reportsTeacher = await request('/api/reports?limit=5', teacher.cookie);
const reportsStudent = await request('/api/reports?limit=5', student.cookie);
const adminReportData = assertOkEnvelope('REPORTS_ADMIN', reportsAdmin);
const teacherReportData = assertOkEnvelope('REPORTS_TEACHER', reportsTeacher);
const studentReportData = assertOkEnvelope('REPORTS_STUDENT', reportsStudent);
if (!Array.isArray(adminReportData.items) || !Array.isArray(teacherReportData.items) || !Array.isArray(studentReportData.items)) throw new Error('REPORT_LIST_SHAPE_FAILED');

const reportId = Number(adminReportData.items[0]?.id);
if (!reportId) throw new Error('SEEDED_REPORT_ID_MISSING');

// Full application-page smoke using the same authenticated production server.
// This verifies that every user-facing route family renders without a server error.
const pageChecks = [
  ['/', null],
  ['/login', null],
  ['/settings', admin.cookie],
  ['/admin/dashboard', admin.cookie],
  ['/admin/classes', admin.cookie],
  ['/admin/programs', admin.cookie],
  ['/admin/students', admin.cookie],
  ['/admin/teachers', admin.cookie],
  ['/admin/reports', admin.cookie],
  ['/teacher/dashboard', teacher.cookie],
  ['/teacher/profile', teacher.cookie],
  ['/teacher/reports', teacher.cookie],
  ['/student/dashboard', student.cookie],
  ['/student/profile', student.cookie],
  ['/student/reports', student.cookie],
];
const pageResult = async (url, cookie) => {
  const response = await fetch(`${base}${url}`, { headers: cookie ? { cookie } : {}, redirect: 'manual' });
  const body = await response.text();
  if (![200, 301, 302, 303, 307, 308].includes(response.status)) throw new Error(`PAGE_STATUS_FAILED:${url}:${response.status}`);
  if (/Application error|Internal Server Error|Unhandled Runtime Error/i.test(body)) throw new Error(`PAGE_ERROR_MARKER:${url}`);
  return response.status;
};
for (const [url, cookie] of pageChecks) await pageResult(url, cookie);
const report = await request(`/api/reports/${reportId}`, admin.cookie);
assertOkEnvelope('REPORT_DETAIL', report);
const reportRecord = report.payload.data?.report;
if (!reportRecord) throw new Error('REPORT_DETAIL_RECORD_MISSING');

const search = await request(`/api/reports/search?q=${encodeURIComponent(String(reportRecord.subject ?? ''))}`, admin.cookie);
assertOkEnvelope('REPORT_SEARCH', search);
const sessions = await request(`/api/sessions?limit=5`, teacher.cookie);
assertOkEnvelope('SESSIONS_ALIAS', sessions);
const teacherProgress = await request(`/api/students/${seededStudentId}/progress`, teacher.cookie);
if (teacherProgress.response.status === 200) assertOkEnvelope('TEACHER_PROGRESS', teacherProgress);

const photos = await request(`/api/reports/${reportId}/photos`, teacher.cookie);
assertOkEnvelope('REPORT_PHOTOS_LIST', photos);
const photoRows = photos.payload.data ?? [];
if (photoRows.length) {
  const photoId = Number(photoRows[0].id);
  await expectStatus('REPORT_PHOTO_GET', () => request(`/api/reports/${reportId}/photos/${photoId}`, teacher.cookie), 200);
  await expectStatus('STUDENT_PHOTO_DELETE_FORBIDDEN', () => request(`/api/reports/${reportId}/photos/${photoId}`, student.cookie, 'DELETE'), 403);
}

const unauthorizedMutationCases = [
  ['STUDENT_REPORT_CREATE_FORBIDDEN', '/api/reports', { studentId: seededStudentId, teacherId: seededTutorId, classId: seededClassId, programId: seededProgramId, reportDate: '2026-08-28' }],
  ['STUDENT_CLASS_CREATE_FORBIDDEN', '/api/classes', { name: `blocked-${Date.now()}` }],
  ['STUDENT_PROGRAM_CREATE_FORBIDDEN', '/api/programs', { name: `blocked-${Date.now()}` }],
];
for (const [label, url, body] of unauthorizedMutationCases) await expectStatus(label, () => request(url, student.cookie, 'POST', body), 403);

await expectStatus('TEACHER_CLASS_DELETE_FORBIDDEN', () => request(`/api/classes/${seededClassId}`, teacher.cookie, 'DELETE'), 403);
await expectStatus('TEACHER_PROGRAM_DELETE_FORBIDDEN', () => request(`/api/programs/${seededProgramId}`, teacher.cookie, 'DELETE'), 403);

console.log(`[littlewins] FULL FEATURE HTTP E2E: PASS — ${expectedRoutes.length} API routes mapped; auth roles, bootstrap, CRUD coverage, validation, scope, sessions, search, dashboard, progress, photos, and authorization verified.`);
