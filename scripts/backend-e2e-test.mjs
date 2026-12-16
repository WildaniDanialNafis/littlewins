import { assertReportChildCounts } from "./report-aggregate-contract.mjs";
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import { DEV_PASSWORD_PEPPER } from "./dev-auth-config.mjs";

const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit", cwd: process.cwd(), env: process.env });
const ensureBuild = () => { if (!fs.existsSync(".next/BUILD_ID")) run("npm", ["run", "build"]); };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : null;
  await new Promise((resolve) => server.close(resolve));
  if (!port) throw new Error("FREE_PORT_UNAVAILABLE");
  return port;
}

const sharedBase = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, "");
const port = sharedBase ? null : await freePort();
const base = sharedBase || `http://127.0.0.1:${port}`;

function cookieFrom(response) {
  const values = typeof response.headers.getSetCookie === "function"
    ? response.headers.getSetCookie()
    : [response.headers.get("set-cookie")].filter(Boolean);
  if (!values.length) throw new Error("COOKIE_MISSING");
  return values[0].split(";", 1)[0];
}

async function json(path, init = {}) {
  const response = await fetch(`${base}${path}`, init);
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) {
    throw new Error(`NON_JSON:${response.status}:${path}:${(await response.text()).slice(0, 180)}`);
  }
  return { response, payload: await response.json() };
}

async function expectStatus(request, expected, label) {
  const { response, payload } = await request();
  if (response.status !== expected) throw new Error(`${label}:EXPECTED_${expected}_GOT_${response.status}:${JSON.stringify(payload).slice(0, 250)}`);
  return payload;
}

if (process.env.LITTLEWINS_TEST_DB_READY !== "1") run("npm", ["run", "db:local:reset"]);
ensureBuild();

const nextBin = `${process.cwd()}/node_modules/.bin/${process.platform === "win32" ? "next.cmd" : "next"}`;
const child = sharedBase ? null : spawn(nextBin, ["start", "--port", String(port)], {
  cwd: process.cwd(),
  env: {
    ...process.env,
    PORT: String(port),
    AUTH_SECRET: process.env.AUTH_SECRET || "littlewins-e2e-secret-change-before-production",
    PASSWORD_PEPPER: process.env.PASSWORD_PEPPER || DEV_PASSWORD_PEPPER,
  },
  stdio: "inherit",
  detached: process.platform !== "win32",
});

const waitForChildExit = (timeoutMs = 5000) => new Promise((resolve) => {
  if (sharedBase || !child || child.exitCode !== null || child.signalCode !== null) return resolve();
  const timer = setTimeout(resolve, timeoutMs);
  child.once("exit", () => { clearTimeout(timer); resolve(); });
});

const cleanup = async () => {
  if (sharedBase || !child) return;
  if (child.exitCode !== null || child.signalCode !== null) return;
  try {
    if (process.platform === "win32") execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    else { try { process.kill(-child.pid, "SIGTERM"); } catch { child.kill("SIGTERM"); } }
  } catch {}
  await waitForChildExit();
  if (child.exitCode === null && child.signalCode === null) {
    try {
      if (process.platform === "win32") execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
      else { try { process.kill(-child.pid, "SIGKILL"); } catch { child.kill("SIGKILL"); } }
    } catch {}
    await waitForChildExit(2000);
  }
};

try {
  let ready = Boolean(sharedBase);
  for (let i = 0; i < 60; i += 1) {
    if (!sharedBase && child.exitCode !== null) break;
    try {
      const response = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(1000) });
      if (response.ok) { ready = true; break; }
    } catch {}
    await sleep(500);
  }
  if (!ready) throw new Error(`SERVER_NOT_READY:${child?.exitCode ?? "unknown"}`);

  const request = (path, cookie, method = "GET", body) => json(path, {
    method,
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  const login = async (username, password = "password") => {
    const result = await request("/api/auth/login", null, "POST", { username, password });
    if (result.response.status !== 200) throw new Error(`LOGIN_FAILED:${username}:${result.response.status}`);
    return { user: result.payload.data, cookie: cookieFrom(result.response) };
  };

  // Authentication and protected-route baseline.
  await expectStatus(() => request("/api/dashboard"), 401, "UNAUTHENTICATED_DASHBOARD");
  const admin = await login("wildani");
  const teacher = await login("laila");
  const student = await login("azka");
  const badLogin = await request("/api/auth/login", null, "POST", { username: "wildani", password: "wrong" });
  if (badLogin.response.status !== 401) throw new Error("INVALID_LOGIN_NOT_BLOCKED");
  const session = await request("/api/auth/session", admin.cookie);
  if (session.response.status !== 200 || session.payload.data?.role !== "admin") throw new Error("SESSION_CONTRACT_FAILED");

  // Master-data reads.
  const [studentsBefore, tutorsBefore, classesBefore, programsBefore] = await Promise.all([
    request("/api/students", admin.cookie),
    request("/api/tutors", admin.cookie),
    request("/api/classes", admin.cookie),
    request("/api/programs", admin.cookie),
  ]);
  for (const [name, result] of [["students", studentsBefore], ["tutors", tutorsBefore], ["classes", classesBefore], ["programs", programsBefore]]) {
    if (!result.response.ok || !Array.isArray(result.payload.data)) throw new Error(`MASTER_READ_FAILED:${name}`);
  }
  const classId = Number(classesBefore.payload.data[0]?.id);
  const programId = Number(programsBefore.payload.data[0]?.id);
  if (!classId || !programId) throw new Error("MASTER_SEED_MISSING");

  // Admin-only CRUD for master data.
  const unique = Date.now().toString(36);
  const createdClass = (await expectStatus(() => request("/api/classes", admin.cookie, "POST", { name: `E2E Class ${unique}` }), 201, "CLASS_CREATE")).data;
  const createdProgram = (await expectStatus(() => request("/api/programs", admin.cookie, "POST", { name: `E2E Program ${unique}` }), 201, "PROGRAM_CREATE")).data;
  const newClassId = Number(createdClass.id);
  const newProgramId = Number(createdProgram.id);
  await expectStatus(() => request(`/api/classes/${newClassId}`, admin.cookie, "PATCH", { name: `E2E Class Updated ${unique}` }), 200, "CLASS_UPDATE");
  await expectStatus(() => request(`/api/programs/${newProgramId}`, admin.cookie, "PATCH", { name: `E2E Program Updated ${unique}` }), 200, "PROGRAM_UPDATE");
  await expectStatus(() => request(`/api/classes/${newClassId}`, teacher.cookie), 200, "CLASS_GET_TEACHER");
  await expectStatus(() => request(`/api/programs/${newProgramId}`, student.cookie), 200, "PROGRAM_GET_STUDENT");
  await expectStatus(() => request(`/api/classes/${newClassId}`, teacher.cookie, "DELETE"), 403, "CLASS_DELETE_FORBIDDEN");
  await expectStatus(() => request(`/api/programs/${newProgramId}`, teacher.cookie, "DELETE"), 403, "PROGRAM_DELETE_FORBIDDEN");

  // Account CRUD and login synchronization.
  const studentUsername = `e2e.student.${unique}`;
  const teacherUsername = `e2e.teacher.${unique}`;
  const createdStudent = (await expectStatus(() => request("/api/students", admin.cookie, "POST", {
    name: "E2E Student",
    username: studentUsername,
    password: "E2EStudent#12345",
  }), 201, "STUDENT_CREATE")).data;
  const createdTeacher = (await expectStatus(() => request("/api/tutors", admin.cookie, "POST", {
    name: "E2E Teacher",
    username: teacherUsername,
    password: "E2ETeacher#12345",
  }), 201, "TEACHER_CREATE")).data;
  const e2eStudentId = Number(createdStudent.id);
  const e2eTeacherId = Number(createdTeacher.id);
  const e2eStudent = await login(studentUsername, "E2EStudent#12345");
  const e2eTeacher = await login(teacherUsername, "E2ETeacher#12345");
  if (Number(e2eStudent.user.id) !== e2eStudentId || e2eStudent.user.role !== "student") throw new Error("STUDENT_LOGIN_SYNC_FAILED");
  if (Number(e2eTeacher.user.id) !== e2eTeacherId || e2eTeacher.user.role !== "teacher") throw new Error("TEACHER_LOGIN_SYNC_FAILED");

  await expectStatus(() => request(`/api/students/${e2eStudentId}`, admin.cookie, "PATCH", { name: "E2E Student Updated", isActive: false }), 200, "STUDENT_UPDATE");
  await expectStatus(() => request(`/api/students/${e2eStudentId}`, admin.cookie, "PATCH", { isActive: true, password: "E2EStudent#54321" }), 200, "STUDENT_PASSWORD_UPDATE");
  await expectStatus(() => request(`/api/tutors/${e2eTeacherId}`, admin.cookie, "PATCH", { name: "E2E Teacher Updated", isActive: false }), 200, "TEACHER_UPDATE");
  await expectStatus(() => request(`/api/tutors/${e2eTeacherId}`, admin.cookie, "PATCH", { isActive: true, password: "E2ETeacher#54321" }), 200, "TEACHER_PASSWORD_UPDATE");
  const staleStudentResponse = await request(`/api/students/${e2eStudentId}`, e2eStudent.cookie);
  if (staleStudentResponse.response.status !== 401) throw new Error(`STUDENT_OLD_SESSION_NOT_REVOKED:${staleStudentResponse.response.status}`);
  const staleTeacherResponse = await request(`/api/tutors/${e2eTeacherId}`, e2eTeacher.cookie);
  if (staleTeacherResponse.response.status !== 401) throw new Error(`TEACHER_OLD_SESSION_NOT_REVOKED:${staleTeacherResponse.response.status}`);
  const rotatedStudent = await login(studentUsername, "E2EStudent#54321");
  const rotatedTeacher = await login(teacherUsername, "E2ETeacher#54321");
  await expectStatus(() => request(`/api/students/${e2eStudentId}`, rotatedStudent.cookie), 200, "STUDENT_SELF_READ");
  await expectStatus(() => request(`/api/tutors/${e2eTeacherId}`, rotatedTeacher.cookie), 200, "TEACHER_SELF_READ");
  await expectStatus(() => request(`/api/tutors/${e2eTeacherId}`, rotatedStudent.cookie), 403, "STUDENT_TUTOR_READ_FORBIDDEN");
  if (rotatedStudent.user.role !== "student" || rotatedTeacher.user.role !== "teacher") throw new Error("PASSWORD_ROTATION_LOGIN_FAILED");

  // Transaction: master references are independent; no class membership required.
  // The canonical API contract stores materials and assessment ratings per activity.
  // Keep helpers here so the E2E suite checks the public aggregate shape instead of
  // relying on the retired report-level `materials` / `score` shape.
  const assertChildCounts = assertReportChildCounts;

  const createReport = (overrides = {}) => request("/api/reports", rotatedTeacher.cookie, "POST", {
    studentId: e2eStudentId,
    teacherId: e2eTeacherId,
    classId,
    programId,
    reportDate: "2026-08-26",
    subject: "E2E Mathematics",
    duration: 60,
    attendance: "present",
    homework: "E2E Homework",
    teacherNote: "E2E Note",
    recommendation: "E2E Recommendation",
    summary: "E2E Summary",
    status: "draft",
    activities: [
      { title: "Activity A", score: 90, ratings: { understanding: 5, activity: 4, discipline: 5, communication: 4 }, materials: [{ title: "Material A" }] },
      { title: "Activity B", score: 80, ratings: { understanding: 4, activity: 4, discipline: 5, communication: 4 }, materials: [{ title: "Material B" }] },
    ],
    ...overrides,
  });

  const report = (await expectStatus(() => createReport(), 201, "REPORT_CREATE")).data;
  const reportId = Number(report.report.id);
  if (report.report.class_id !== classId || report.report.program_id !== programId) throw new Error("MASTER_REFERENCE_PERSISTENCE_FAILED");
  assertChildCounts(report, 2, 2, "CHILD_DATA_CREATE");

  // Independent dropdown references: changing class does not alter student/tutor.
  const independentPatch = await expectStatus(() => request(`/api/reports/${reportId}`, rotatedTeacher.cookie, "PATCH", { classId: newClassId }), 200, "INDEPENDENT_CLASS_UPDATE");
  if (Number(independentPatch.data.report.student_id) !== e2eStudentId || Number(independentPatch.data.report.teacher_id) !== e2eTeacherId || Number(independentPatch.data.report.class_id) !== newClassId) {
    throw new Error("INDEPENDENT_RELATION_UPDATE_FAILED");
  }

  // Canonical semantics: replacing activities atomically replaces their nested materials.
  const activitiesOnly = await expectStatus(() => request(`/api/reports/${reportId}`, rotatedTeacher.cookie, "PATCH", {
    activities: [{ title: "Only Activity", score: 91, ratings: { understanding: 4, activity: 4, discipline: 4, communication: 4 }, materials: [{ title: "Material A" }, { title: "Material B" }] }],
  }), 200, "ACTIVITY_TREE_UPDATE");
  assertChildCounts(activitiesOnly.data, 1, 2, "ACTIVITY_TREE_UPDATE");

  const materialsOnly = await expectStatus(() => request(`/api/reports/${reportId}`, rotatedTeacher.cookie, "PATCH", {
    activities: [{ title: "Only Activity", score: 91, ratings: { understanding: 4, activity: 4, discipline: 4, communication: 4 }, materials: [{ title: "Only Material" }] }],
  }), 200, "ACTIVITY_MATERIAL_TREE_UPDATE");
  assertChildCounts(materialsOnly.data, 1, 1, "ACTIVITY_MATERIAL_TREE_UPDATE");

  const nullable = await expectStatus(() => request(`/api/reports/${reportId}`, rotatedTeacher.cookie, "PATCH", {
    summary: null,
    homework: null,
    teacherNote: null,
    recommendation: null,
    activities: [{ title: "Nullable Activity", score: null, ratings: { understanding: null, activity: null, discipline: null, communication: null }, materials: [] }],
  }), 200, "NULLABLE_UPDATE");
  const nullableReport = nullable.data.report;
  const nullableActivity = nullable.data.activities?.[0];
  if (
    nullableReport.summary !== null ||
    nullableReport.homework !== null ||
    nullableReport.teacher_note !== null ||
    nullableReport.recommendation !== null ||
    nullableActivity?.score !== null ||
    nullableActivity?.rating_understanding !== null ||
    nullableActivity?.rating_activity !== null ||
    nullableActivity?.rating_discipline !== null ||
    nullableActivity?.rating_communication !== null
  ) {
    throw new Error(`NULLABLE_UPDATE_FAILED:${JSON.stringify({
      summary: nullableReport.summary,
      homework: nullableReport.homework,
      teacher_note: nullableReport.teacher_note,
      recommendation: nullableReport.recommendation,
      activity: nullableActivity,
    })}`);
  }
  assertChildCounts(nullable.data, 1, 0, "NULLABLE_UPDATE");

  // Status and role rules.
  await expectStatus(() => request(`/api/reports/${reportId}`, student.cookie, "PATCH", { score: 10 }), 403, "STUDENT_PATCH_FORBIDDEN");
  await expectStatus(() => request(`/api/reports/${reportId}`, teacher.cookie, "PATCH", { teacherId: admin.user.id }), 403, "TEACHER_IMPERSONATION_PATCH_BLOCKED");
  await expectStatus(() => request(`/api/reports/${reportId}`, rotatedTeacher.cookie, "PATCH", { status: "completed" }), 200, "DRAFT_TO_COMPLETED");
  await expectStatus(() => request(`/api/reports/${reportId}`, rotatedTeacher.cookie, "PATCH", { status: "draft" }), 409, "COMPLETED_TO_DRAFT_BLOCKED");

  // Scope isolation and pagination/filter.
  const adminReports = await request(`/api/reports?limit=2&studentId=${e2eStudentId}`, admin.cookie);
  if (!adminReports.response.ok) throw new Error("ADMIN_REPORT_FILTER_FAILED");
  const studentReports = await request(`/api/reports?limit=10`, rotatedStudent.cookie);
  const sessionAlias = await request(`/api/sessions?limit=10`, rotatedTeacher.cookie);
  if (!sessionAlias.response.ok || !sessionAlias.payload.data) throw new Error("SESSIONS_ALIAS_FAILED");
  if (!studentReports.response.ok) throw new Error("STUDENT_REPORT_READ_FAILED");
  if ((studentReports.payload.data.items ?? []).some((item) => Number(item.student_id) !== e2eStudentId || item.status !== "completed")) throw new Error("STUDENT_SCOPE_LEAK");
  const teacherReports = await request(`/api/reports?limit=10`, rotatedTeacher.cookie);
  if ((teacherReports.payload.data.items ?? []).some((item) => Number(item.teacher_id) !== e2eTeacherId)) throw new Error("TEACHER_SCOPE_LEAK");
  const filtered = await request(`/api/reports?studentId=${e2eStudentId}&classId=${newClassId}&programId=${programId}&status=completed&limit=10`, admin.cookie);
  if (!filtered.response.ok || !(filtered.payload.data.items ?? []).some((item) => Number(item.id) === reportId)) throw new Error("REPORT_FILTER_COMBINATION_FAILED");

  const seen = new Set();
  let cursor = null;
  for (let page = 0; page < 4; page += 1) {
    const path = `/api/reports?studentId=${e2eStudentId}&limit=1${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
    const result = await request(path, admin.cookie);
    if (!result.response.ok) throw new Error(`PAGINATION_FAILED:${result.response.status}`);
    for (const item of result.payload.data.items ?? []) {
      if (seen.has(item.id)) throw new Error("PAGINATION_DUPLICATE");
      seen.add(item.id);
    }
    cursor = result.payload.data.nextCursor;
    if (!cursor) break;
  }

  // Search is scoped and bounded.
  const search = await request(`/api/reports/search?q=E2E%20Mathematics`, rotatedTeacher.cookie);
  if (!search.response.ok || !(search.payload.data ?? []).some((item) => Number(item.id) === reportId)) throw new Error("SEARCH_FAILED");
  const studentSearch = await request(`/api/reports/search?q=E2E%20Mathematics`, rotatedStudent.cookie);
  if (!studentSearch.response.ok) throw new Error("STUDENT_SEARCH_REQUEST_FAILED");
  if ((studentSearch.payload.data ?? []).some((item) => String(item.status) !== "completed" || Number(item.student_id) !== e2eStudentId || Number(item.teacher_id) !== e2eTeacherId || Number(item.class_id) !== newClassId || Number(item.program_id) !== programId)) throw new Error("STUDENT_SEARCH_SCOPE_FAILED");

  // Dashboard and progress.
  for (const cookie of [admin.cookie, rotatedTeacher.cookie, rotatedStudent.cookie]) {
    const dashboard = await request("/api/dashboard", cookie);
    if (!dashboard.response.ok || !dashboard.payload.data) throw new Error("DASHBOARD_FAILED");
  }
  const progress = await request(`/api/students/${e2eStudentId}/progress`, rotatedStudent.cookie);
  if (!progress.response.ok || Number(progress.payload.data.session_count) < 1) throw new Error("STUDENT_PROGRESS_FAILED");
  await expectStatus(() => request(`/api/students/${e2eStudentId}/progress`, rotatedTeacher.cookie), 200, "TEACHER_PROGRESS_READ");

  // Photo validation and cardinality.
  const goodPhoto = "data:image/png;base64,iVBORw0KGgo=";
  await expectStatus(() => request(`/api/reports/${reportId}/photos`, rotatedTeacher.cookie, "POST", { dataUrl: goodPhoto, sortOrder: 1 }), 201, "PHOTO_UPLOAD");
  await expectStatus(() => request(`/api/reports/${reportId}/photos`, rotatedTeacher.cookie, "POST", { dataUrl: "data:text/plain;base64,SGk=" }), 400, "INVALID_PHOTO_BLOCKED");
  const photos = await request(`/api/reports/${reportId}/photos`, rotatedTeacher.cookie);
  if (!photos.response.ok || photos.payload.data.length !== 1) throw new Error("PHOTO_LIST_FAILED");
  const firstPhotoId = Number(photos.payload.data[0].id);
  await expectStatus(() => request(`/api/reports/${reportId}/photos/${firstPhotoId}`, rotatedTeacher.cookie, "GET"), 200, "PHOTO_GET");
  await expectStatus(() => request(`/api/reports/${reportId}/photos/${firstPhotoId}`, rotatedTeacher.cookie, "DELETE"), 200, "PHOTO_DELETE");

  // Validation/negative paths.
  await expectStatus(() => request("/api/reports?limit=101", admin.cookie), 400, "LIMIT_VALIDATION");
  await expectStatus(() => request("/api/reports/abc", admin.cookie), 400, "INVALID_REPORT_ID");
  await expectStatus(() => request("/api/reports", admin.cookie, "POST", { studentId: 999999, teacherId: e2eTeacherId, classId, programId, reportDate: "2026-08-26" }), 404, "INVALID_STUDENT_REFERENCE");
  await expectStatus(() => request("/api/reports", admin.cookie, "POST", { studentId: e2eStudentId, teacherId: 999999, classId, programId, reportDate: "2026-08-26" }), 404, "INVALID_TEACHER_REFERENCE");
  await expectStatus(() => request("/api/reports", admin.cookie, "POST", { studentId: e2eStudentId, teacherId: e2eTeacherId, classId: 999999, programId, reportDate: "2026-08-26" }), 404, "INVALID_CLASS_REFERENCE");
  await expectStatus(() => request("/api/reports", admin.cookie, "POST", { studentId: e2eStudentId, teacherId: e2eTeacherId, classId, programId: 999999, reportDate: "2026-08-26" }), 404, "INVALID_PROGRAM_REFERENCE");
  await expectStatus(() => request("/api/reports", student.cookie, "POST", { studentId: e2eStudentId, teacherId: e2eTeacherId, classId, programId, reportDate: "2026-08-26" }), 403, "STUDENT_CREATE_FORBIDDEN");

  // Delete constraints: referenced masters/accounts cannot be deleted while a report exists.
  await expectStatus(() => request(`/api/classes/${newClassId}`, admin.cookie, "DELETE"), 409, "CLASS_DELETE_REFERENCED_BLOCKED");
  await expectStatus(() => request(`/api/programs/${programId}`, admin.cookie, "DELETE"), 409, "PROGRAM_DELETE_REFERENCED_BLOCKED");
  await expectStatus(() => request(`/api/students/${e2eStudentId}`, admin.cookie, "DELETE"), 409, "STUDENT_DELETE_REFERENCED_BLOCKED");
  await expectStatus(() => request(`/api/tutors/${e2eTeacherId}`, admin.cookie, "DELETE"), 409, "TUTOR_DELETE_REFERENCED_BLOCKED");

  // Delete session, then dependent account/master cleanup.
  await expectStatus(() => request(`/api/reports/${reportId}`, rotatedTeacher.cookie, "DELETE"), 200, "REPORT_DELETE");
  await expectStatus(() => request(`/api/reports/${reportId}`, admin.cookie), 404, "DELETED_REPORT_NOT_FOUND");
  await expectStatus(() => request(`/api/students/${e2eStudentId}`, admin.cookie, "DELETE"), 200, "STUDENT_DELETE");
  await expectStatus(() => request(`/api/tutors/${e2eTeacherId}`, admin.cookie, "DELETE"), 200, "TUTOR_DELETE");
  await expectStatus(() => request(`/api/classes/${newClassId}`, admin.cookie, "DELETE"), 200, "CLASS_DELETE");
  await expectStatus(() => request(`/api/programs/${newProgramId}`, admin.cookie, "DELETE"), 200, "PROGRAM_DELETE");
  await expectStatus(() => request("/api/auth/logout", admin.cookie, "POST"), 200, "LOGOUT");
  const loggedOutSession = await request("/api/auth/session", admin.cookie);
  if (loggedOutSession.response.status !== 200 || loggedOutSession.payload?.data !== null) throw new Error(`LOGOUT_SESSION_INVALIDATION:${loggedOutSession.response.status}:${JSON.stringify(loggedOutSession.payload)}`);

  console.log("[littlewins] FULL BACKEND E2E: PASS");
} finally {
  await cleanup();
}
