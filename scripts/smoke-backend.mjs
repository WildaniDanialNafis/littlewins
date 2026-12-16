import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import { DEV_PASSWORD_PEPPER } from "./dev-auth-config.mjs";

async function pbkdf2SelfTest() {
  const password = "production-pbkdf2-smoke";
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100_000 }, key, 256);
  const verifyKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const verified = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100_000 }, verifyKey, 256);
  if (!Buffer.from(bits).equals(Buffer.from(verified))) throw new Error("PBKDF2_SELF_TEST_FAILED");
}

await pbkdf2SelfTest();

async function getFreePort() {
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
const port = sharedBase ? null : await getFreePort();
const base = sharedBase || `http://127.0.0.1:${port}`;

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: "inherit", cwd: process.cwd(), env: process.env });
}

function cookieFrom(response) {
  const values = typeof response.headers.getSetCookie === "function"
    ? response.headers.getSetCookie()
    : [response.headers.get("set-cookie")].filter(Boolean);
  if (!values.length) throw new Error("LOGIN_COOKIE_MISSING");
  return values[0].split(";", 1)[0];
}

async function getJson(path, init) {
  const response = await fetch(`${base}${path}`, init);
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const body = await response.text();
    throw new Error(`NON_JSON_RESPONSE:${response.status}:${path}:${body.slice(0, 180)}`);
  }
  const payload = await response.json();
  return { response, payload };
}

if (process.env.LITTLEWINS_TEST_DB_READY !== "1") run("npm", ["run", "db:local:reset"]);
const hasProductionBuild = fs.existsSync(".next/BUILD_ID");
if (!hasProductionBuild) run("npm", ["run", "build"]);

let childExited = false;
let childExitCode = null;
const nextBin = `${process.cwd()}/node_modules/.bin/${process.platform === "win32" ? "next.cmd" : "next"}`;
const child = sharedBase ? null : spawn(nextBin, ["start", "--port", String(port)], {
  cwd: process.cwd(),
  env: {
    ...process.env,
    PORT: String(port),
    AUTH_SECRET: process.env.AUTH_SECRET || "littlewins-local-smoke-test-secret-change-before-production",
    PASSWORD_PEPPER: process.env.PASSWORD_PEPPER || DEV_PASSWORD_PEPPER,
  },
  stdio: "inherit",
  detached: process.platform !== "win32",
});
if (child) child.on("exit", (code) => {
  childExited = true;
  childExitCode = code;
});

async function waitForChildExit(timeoutMs = 5000) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  await Promise.race([
    new Promise((resolve) => child.once("exit", resolve)),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

async function cleanup() {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  try {
    if (process.platform === "win32") {
      execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    } else {
      try { process.kill(-child.pid, "SIGTERM"); } catch { child.kill("SIGTERM"); }
    }
  } catch {}
  await waitForChildExit();
  if (child.exitCode === null && child.signalCode === null) {
    try {
      if (process.platform === "win32") {
        execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
      } else {
        try { process.kill(-child.pid, "SIGKILL"); } catch { child.kill("SIGKILL"); }
      }
    } catch {}
    await waitForChildExit(2000);
  }
}

try {
  let ready = Boolean(sharedBase);
  for (let i = 0; i < 60; i += 1) {
    try {
      if (childExited) break;
      const r = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(1000) });
      if (r.ok) { ready = true; break; }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!ready) throw new Error(`PRODUCTION_SERVER_NOT_READY:${childExitCode ?? "unknown"}`);

  const login = async (username, password = "password") => {
    const response = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) throw new Error(`LOGIN_FAILED:${username}:${response.status}`);
    const data = await response.json();
    return { user: data.data, cookie: cookieFrom(response) };
  };

  const admin = await login("wildani");
  const teacher = await login("laila");
  const student = await login("azka");

  const suffix = Date.now().toString(36);
  const newStudentUsername = `smoke.student.${suffix}`;
  const newTeacherUsername = `smoke.teacher.${suffix}`;
  const newStudentPassword = "SmokeStudent#123";
  const newTeacherPassword = "SmokeTeacher#123";

  if (admin.user.role !== "admin" || teacher.user.role !== "teacher" || student.user.role !== "student") {
    throw new Error("ROLE_MAPPING_FAILED");
  }

  const adminReports = await getJson("/api/reports?limit=10", { headers: { cookie: admin.cookie } });
  const teacherReports = await getJson("/api/reports?limit=10", { headers: { cookie: teacher.cookie } });
  const studentReports = await getJson("/api/reports?limit=10", { headers: { cookie: student.cookie } });

  if (!adminReports.response.ok || !teacherReports.response.ok || !studentReports.response.ok) {
    throw new Error("REPORT_SCOPE_REQUEST_FAILED");
  }

  const adminItems = adminReports.payload.data.items ?? [];
  const teacherItems = teacherReports.payload.data.items ?? [];
  const studentItems = studentReports.payload.data.items ?? [];

  if (!adminItems.length || !teacherItems.length || !studentItems.length) {
    throw new Error("SEEDED_REPORT_NOT_VISIBLE_TO_EXPECTED_USERS");
  }

  if (!teacherItems.every((item) => Number(item.teacher_id) === Number(teacher.user.id))) {
    throw new Error("TEACHER_SCOPE_LEAK_OR_MAPPING_FAILURE");
  }
  if (!studentItems.every((item) => Number(item.student_id) === Number(student.user.id))) {
    throw new Error("STUDENT_SCOPE_LEAK_OR_MAPPING_FAILURE");
  }

  const students = await getJson("/api/students", { headers: { cookie: admin.cookie } });
  const classes = await getJson("/api/classes", { headers: { cookie: admin.cookie } });
  const programs = await getJson("/api/programs", { headers: { cookie: admin.cookie } });
  if (!students.response.ok || !classes.response.ok || !programs.response.ok) {
    throw new Error("FORM_RELATION_SOURCE_FAILED");
  }

  const classItems = classes.payload.data ?? [];
  const relationClass = classItems[0];
  if (!relationClass) throw new Error("NO_CLASS_MASTER_DATA");

  const createdStudentResponse = await fetch(`${base}/api/students`, {
    method: "POST",
    headers: { cookie: admin.cookie, "content-type": "application/json" },
    body: JSON.stringify({ name: "Smoke Created Student", username: newStudentUsername, password: newStudentPassword }),
  });
  if (createdStudentResponse.status !== 201) throw new Error(`CREATE_STUDENT_ACCOUNT_FAILED:${createdStudentResponse.status}`);
  const createdStudent = (await createdStudentResponse.json()).data;
  if (!createdStudent?.id) throw new Error("CREATE_STUDENT_RESPONSE_CONTRACT_BROKEN");

  const createdTeacherResponse = await fetch(`${base}/api/tutors`, {
    method: "POST",
    headers: { cookie: admin.cookie, "content-type": "application/json" },
    body: JSON.stringify({ name: "Smoke Created Teacher", username: newTeacherUsername, password: newTeacherPassword }),
  });
  if (createdTeacherResponse.status !== 201) throw new Error(`CREATE_TEACHER_ACCOUNT_FAILED:${createdTeacherResponse.status}`);
  const createdTeacher = (await createdTeacherResponse.json()).data;
  if (!createdTeacher?.id) throw new Error("CREATE_TEACHER_RESPONSE_CONTRACT_BROKEN");

  const newStudent = await login(newStudentUsername, newStudentPassword);
  const newTeacher = await login(newTeacherUsername, newTeacherPassword);
  if (Number(newStudent.user.id) !== Number(createdStudent.id)) throw new Error("STUDENT_ID_LOGIN_SYNC_FAILED");
  if (Number(newTeacher.user.id) !== Number(createdTeacher.id)) throw new Error("TEACHER_ID_LOGIN_SYNC_FAILED");
  if (newStudent.user.role !== "student" || newTeacher.user.role !== "teacher") throw new Error("CREATED_ACCOUNT_ROLE_FAILED");

  const syncedReportResponse = await fetch(`${base}/api/reports`, {
    method: "POST",
    headers: { cookie: newTeacher.cookie, "content-type": "application/json" },
    body: JSON.stringify({ studentId: createdStudent.id, teacherId: createdTeacher.id, classId: relationClass.id, programId: 1, subject: "Account Sync Session", reportDate: "2026-08-25", score: 95, duration: 60, status: "completed" }),
  });
  if (syncedReportResponse.status !== 201) throw new Error(`CREATED_ACCOUNT_REPORT_CREATE_FAILED:${syncedReportResponse.status}`);
  const syncedReportPayload = await syncedReportResponse.json();
  const syncedReportId = syncedReportPayload.data?.report?.id;
  if (!syncedReportId) throw new Error("CREATED_ACCOUNT_REPORT_ID_MISSING");

  const newTeacherReports = await getJson(`/api/reports?limit=10`, { headers: { cookie: newTeacher.cookie } });
  const newStudentReports = await getJson(`/api/reports?limit=10`, { headers: { cookie: newStudent.cookie } });
  if (!newTeacherReports.response.ok || !newStudentReports.response.ok) throw new Error("CREATED_ACCOUNT_REPORT_SCOPE_FAILED");
  if (!(newTeacherReports.payload.data.items ?? []).some((item) => Number(item.id) === Number(syncedReportId))) throw new Error("CREATED_TEACHER_REPORT_SYNC_FAILED");
  if (!(newStudentReports.payload.data.items ?? []).some((item) => Number(item.id) === Number(syncedReportId))) throw new Error("CREATED_STUDENT_REPORT_SYNC_FAILED");

  const teacherForbidden = await fetch(`${base}/api/reports`, {
    method: "POST",
    headers: { cookie: teacher.cookie, "content-type": "application/json" },
    body: JSON.stringify({ studentId: student.user.id, teacherId: admin.user.id, classId: 1, programId: 1, reportDate: "2026-08-25" }),
  });
  if (teacherForbidden.status !== 403) throw new Error("TEACHER_IMPERSONATION_NOT_BLOCKED");

  const independentReference = await fetch(`${base}/api/reports`, {
    method: "POST",
    headers: { cookie: admin.cookie, "content-type": "application/json" },
    body: JSON.stringify({ studentId: student.user.id, teacherId: teacher.user.id, classId: relationClass.id, programId: 1, reportDate: "2026-08-25" }),
  });
  if (![201, 422].includes(independentReference.status)) throw new Error(`UNEXPECTED_MASTER_REFERENCE_STATUS:${independentReference.status}`);

  const subjectResponse = await fetch(`${base}/api/reports`, {
    method: "POST",
    headers: { cookie: admin.cookie, "content-type": "application/json" },
    body: JSON.stringify({ studentId: student.user.id, teacherId: teacher.user.id, classId: relationClass.id, programId: 1, subject: "Smoke Subject", reportDate: "2026-08-25", score: 90, duration: 60, status: "draft" }),
  });
  if (subjectResponse.status !== 201) throw new Error(`SUBJECT_CONTRACT_CREATE_FAILED:${subjectResponse.status}`);
  const subjectPayload = await subjectResponse.json();
  const createdReportId = subjectPayload.data?.report?.id;
  const createdReport = await getJson(`/api/reports/${createdReportId}`, { headers: { cookie: admin.cookie } });
  if (!createdReport.response.ok || createdReport.payload.data?.report?.subject !== "Smoke Subject") {
    throw new Error("SUBJECT_CONTRACT_BROKEN");
  }

  if (syncedReportId) {
    await fetch(`${base}/api/reports/${syncedReportId}`, { method: "DELETE", headers: { cookie: admin.cookie } });
  }
  await fetch(`${base}/api/students/${createdStudent.id}`, { method: "DELETE", headers: { cookie: admin.cookie } });
  await fetch(`${base}/api/tutors/${createdTeacher.id}`, { method: "DELETE", headers: { cookie: admin.cookie } });

  console.log("[smoke] auth, scope isolation, user account creation/login, class-session-report sync, subject contract, and form source endpoints: PASS");
} finally {
  await cleanup();
}
