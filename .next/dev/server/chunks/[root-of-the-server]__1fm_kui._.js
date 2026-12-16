module.exports = [
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[project]/app/api/bootstrap/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$infra$2f$db$2d$read$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server/infra/db-read.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server/auth.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$api$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server/api.ts [app-route] (ecmascript)");
;
;
;
const dynamic = "force-dynamic";
async function GET(request) {
    const requestId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$api$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requestIdFrom"])(request);
    try {
        const scope = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requireServerAuth"])();
        const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$infra$2f$db$2d$read$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getReadDb"])(request.headers.get("x-d1-bookmark") ?? undefined, "replica");
        const studentQuery = scope.user.role === "student" ? db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE id = ? AND role = 'student' LIMIT 1`).bind(scope.user.id) : db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE role = 'student' ORDER BY full_name COLLATE NOCASE ASC`);
        const tutorQuery = scope.user.role === "admin" ? db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE role = 'teacher' ORDER BY full_name COLLATE NOCASE ASC`) : scope.user.role === "teacher" ? db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE id = ? AND role = 'teacher' LIMIT 1`).bind(scope.user.id) : db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE 1 = 0`);
        const classQuery = scope.user.role === "student" ? db.prepare(`SELECT id, name, created_at, updated_at FROM classes WHERE 1 = 0`) : db.prepare(`SELECT id, name, created_at, updated_at FROM classes ORDER BY name COLLATE NOCASE ASC`);
        const programQuery = scope.user.role === "student" ? db.prepare(`SELECT id, name, created_at, updated_at FROM programs WHERE 1 = 0`) : db.prepare(`SELECT id, name, created_at, updated_at FROM programs ORDER BY name COLLATE NOCASE ASC`);
        const reportConditions = [];
        const reportParams = [];
        if (scope.user.role === "student") {
            reportConditions.push("r.student_id = ?", "r.status = 'completed'");
            reportParams.push(scope.user.id);
        } else if (scope.user.role === "teacher") {
            reportConditions.push("r.teacher_id = ?");
            reportParams.push(scope.user.id);
        }
        const reportWhere = reportConditions.length ? ` WHERE ${reportConditions.join(" AND ")}` : "";
        const reportQuery = db.prepare(`
      SELECT
        r.id, r.student_id, r.teacher_id, r.class_id, r.program_id,
        r.subject, r.report_date, r.duration, r.attendance,
        r.homework, r.teacher_note, r.recommendation, r.summary, r.status,
        s.full_name AS student_name,
        t.full_name AS teacher_name,
        c.name AS class_name,
        p.name AS program_name
      FROM reports r
      JOIN users s ON s.id = r.student_id AND s.role = 'student'
      JOIN users t ON t.id = r.teacher_id AND t.role = 'teacher'
      JOIN classes c ON c.id = r.class_id
      JOIN programs p ON p.id = r.program_id
      ${reportWhere}
      ORDER BY r.report_date DESC, r.id DESC
      LIMIT 51
    `).bind(...reportParams);
        const dashboardQuery = scope.user.role === "admin" ? db.prepare(`
          SELECT
            (SELECT COUNT(*) FROM users WHERE role = 'student' AND is_active = 1) AS total_students,
            (SELECT COUNT(*) FROM users WHERE role = 'teacher' AND is_active = 1) AS total_teachers,
            (SELECT COUNT(*) FROM classes) AS total_classes,
            COUNT(*) AS total_reports,
            COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed_reports,
            COALESCE(SUM(CASE WHEN report_date >= date('now','start of month') THEN 1 ELSE 0 END), 0) AS current_month_reports,
            ROUND(AVG((SELECT AVG(ra.score) FROM report_activities ra WHERE ra.report_id = reports.id)), 1) AS average_score
          FROM reports
        `) : db.prepare(`
          SELECT
            COUNT(*) AS report_count,
            COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed_count,
            COALESCE(SUM(CASE WHEN attendance IN ('present', 'late') THEN 1 ELSE 0 END), 0) AS attended_count,
            COALESCE(SUM(CASE WHEN attendance = 'absent' THEN 1 ELSE 0 END), 0) AS absent_count,
            COALESCE(SUM(CASE WHEN report_date >= date('now','start of month') THEN 1 ELSE 0 END), 0) AS current_month_reports,
            COUNT(DISTINCT class_id) AS unique_classes,
            COUNT(DISTINCT program_id) AS unique_programs,
            COUNT(DISTINCT student_id) AS unique_students,
            ROUND(AVG((SELECT AVG(ra.score) FROM report_activities ra WHERE ra.report_id = reports.id)), 1) AS average_score
          FROM reports
          WHERE ${scope.user.role === "student" ? "student_id" : "teacher_id"} = ?
        `).bind(scope.user.id);
        const [students, tutors, programs, classes, reports, dashboard] = await db.batch([
            studentQuery,
            tutorQuery,
            programQuery,
            classQuery,
            reportQuery,
            dashboardQuery
        ]);
        const reportRows = reports.results;
        const reportItems = reportRows.slice(0, 50);
        const last = reportItems[reportItems.length - 1];
        const nextCursor = reportRows.length > 50 && last ? `${encodeURIComponent(String(last.report_date ?? ""))}|${String(last.id ?? "")}` : null;
        const dashboardRow = dashboard.results?.[0] ?? {};
        const dashboardData = scope.user.role === "admin" ? {
            students: Number(dashboardRow.total_students ?? 0),
            teachers: Number(dashboardRow.total_teachers ?? 0),
            classes: Number(dashboardRow.total_classes ?? 0),
            reports: Number(dashboardRow.total_reports ?? 0),
            completed_reports: Number(dashboardRow.completed_reports ?? 0),
            current_month_reports: Number(dashboardRow.current_month_reports ?? 0),
            average_score: dashboardRow.average_score ?? null
        } : {
            students: scope.user.role === "student" ? Number(dashboardRow.report_count ?? 0) > 0 ? 1 : 0 : 0,
            teachers: scope.user.role === "teacher" ? 1 : 0,
            classes: 0,
            reports: Number(dashboardRow.report_count ?? 0),
            completed_reports: Number(dashboardRow.completed_count ?? 0),
            attended_sessions: Number(dashboardRow.attended_count ?? 0),
            absent_sessions: Number(dashboardRow.absent_count ?? 0),
            current_month_reports: Number(dashboardRow.current_month_reports ?? 0),
            unique_classes: Number(dashboardRow.unique_classes ?? 0),
            unique_programs: Number(dashboardRow.unique_programs ?? 0),
            unique_students: Number(dashboardRow.unique_students ?? 0),
            average_score: dashboardRow.average_score ?? null
        };
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$api$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["jsonOk"])({
            students: students.results,
            teachers: tutors.results,
            programs: programs.results,
            classes: classes.results,
            reports: {
                items: reportItems,
                nextCursor
            },
            dashboard: dashboardData
        }, 200, undefined, requestId);
    } catch (error) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$api$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["jsonError"])(error, requestId);
    }
}
}),
"[project]/lib/db/get-db.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getDb",
    ()=>getDb
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$opennextjs$2f$cloudflare$2f$dist$2f$api$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@opennextjs/cloudflare/dist/api/index.js [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$opennextjs$2f$cloudflare$2f$dist$2f$api$2f$cloudflare$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@opennextjs/cloudflare/dist/api/cloudflare-context.js [app-route] (ecmascript)");
;
;
async function getDb() {
    const { env } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$opennextjs$2f$cloudflare$2f$dist$2f$api$2f$cloudflare$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getCloudflareContext"])({
        async: true
    });
    if (!env.DB) {
        throw new Error("D1 binding DB is not configured.");
    }
    return env.DB;
}
}),
"[project]/lib/server/api.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "boundedInt",
    ()=>boundedInt,
    "boundedNumber",
    ()=>boundedNumber,
    "jsonError",
    ()=>jsonError,
    "jsonOk",
    ()=>jsonOk,
    "optionalString",
    ()=>optionalString,
    "positiveInt",
    ()=>positiveInt,
    "readJson",
    ()=>readJson,
    "requestIdFrom",
    ()=>requestIdFrom,
    "requireString",
    ()=>requireString
]);
;
class ApiError extends Error {
    status;
    code;
    details;
    constructor(status, code, message, details){
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
    }
}
function requestIdFrom(request) {
    const incoming = request?.headers.get("x-request-id")?.trim();
    return incoming && incoming.length <= 128 ? incoming : crypto.randomUUID();
}
function jsonOk(data, status = 200, headers, requestId) {
    return Response.json({
        ok: true,
        data
    }, {
        status,
        headers: {
            "Cache-Control": "private, no-store",
            "X-Request-ID": requestId ?? crypto.randomUUID(),
            ...headers
        }
    });
}
const knownErrors = {
    UNAUTHENTICATED: {
        status: 401,
        code: "UNAUTHENTICATED",
        message: "Silakan login terlebih dahulu."
    },
    FORBIDDEN: {
        status: 403,
        code: "FORBIDDEN",
        message: "Anda tidak memiliki akses ke data ini."
    },
    INVALID_JSON: {
        status: 400,
        code: "INVALID_JSON",
        message: "Body JSON tidak valid."
    },
    INVALID_FIELD: {
        status: 400,
        code: "INVALID_FIELD",
        message: "Input tidak valid."
    },
    INVALID_CREDENTIALS: {
        status: 401,
        code: "INVALID_CREDENTIALS",
        message: "Username atau password salah."
    },
    INVALID_ID: {
        status: 400,
        code: "INVALID_ID",
        message: "ID tidak valid."
    },
    PROGRESS_NOT_FOUND: {
        status: 404,
        code: "PROGRESS_NOT_FOUND",
        message: "Progress belum tersedia."
    },
    REPORT_CREATE_FAILED: {
        status: 500,
        code: "REPORT_CREATE_FAILED",
        message: "Laporan gagal dibuat."
    },
    EVENT_APPEND_FAILED: {
        status: 500,
        code: "EVENT_APPEND_FAILED",
        message: "Event laporan gagal dicatat."
    },
    AUTH_SECRET_MISSING: {
        status: 500,
        code: "AUTH_CONFIG_ERROR",
        message: "Authentication secret belum dikonfigurasi."
    },
    STUDENT_SCOPE_MISSING: {
        status: 403,
        code: "FORBIDDEN",
        message: "Scope siswa tidak tersedia."
    },
    TEACHER_SCOPE_MISSING: {
        status: 403,
        code: "FORBIDDEN",
        message: "Scope tutor tidak tersedia."
    },
    PHOTO_TOO_LARGE: {
        status: 413,
        code: "PHOTO_TOO_LARGE",
        message: "Ukuran foto terlalu besar."
    },
    INVALID_PHOTO: {
        status: 400,
        code: "INVALID_PHOTO",
        message: "Format foto tidak valid."
    },
    REPORT_NOT_FOUND: {
        status: 404,
        code: "REPORT_NOT_FOUND",
        message: "Laporan tidak ditemukan."
    },
    STUDENT_NOT_FOUND: {
        status: 404,
        code: "STUDENT_NOT_FOUND",
        message: "Siswa tidak ditemukan."
    },
    TEACHER_NOT_FOUND: {
        status: 404,
        code: "TEACHER_NOT_FOUND",
        message: "Tutor tidak ditemukan."
    },
    CLASS_NOT_FOUND: {
        status: 404,
        code: "CLASS_NOT_FOUND",
        message: "Kelas tidak ditemukan."
    },
    REPORT_RELATION_INVALID: {
        status: 422,
        code: "REPORT_RELATION_INVALID",
        message: "Relasi siswa, tutor, kelas, atau mata les tidak valid."
    },
    INVALID_STATUS_TRANSITION: {
        status: 409,
        code: "INVALID_STATUS_TRANSITION",
        message: "Perubahan status laporan tidak diizinkan."
    },
    UNSUPPORTED_MEDIA_TYPE: {
        status: 415,
        code: "UNSUPPORTED_MEDIA_TYPE",
        message: "Content-Type harus application/json."
    },
    PROGRAM_NOT_FOUND: {
        status: 404,
        code: "PROGRAM_NOT_FOUND",
        message: "Mata les tidak ditemukan."
    },
    PROGRAM_HAS_REPORTS: {
        status: 409,
        code: "PROGRAM_HAS_REPORTS",
        message: "Mata les masih dipakai oleh laporan."
    },
    CLASS_HAS_REPORTS: {
        status: 409,
        code: "CLASS_HAS_REPORTS",
        message: "Kelas masih dipakai oleh laporan."
    },
    STUDENT_HAS_REPORTS: {
        status: 409,
        code: "STUDENT_HAS_REPORTS",
        message: "Siswa masih memiliki laporan."
    },
    TUTOR_HAS_REPORTS: {
        status: 409,
        code: "TUTOR_HAS_REPORTS",
        message: "Tutor masih memiliki laporan."
    },
    PHOTO_LIMIT_REACHED: {
        status: 409,
        code: "PHOTO_LIMIT_REACHED",
        message: "Maksimal 10 foto per laporan."
    },
    PASSWORD_TOO_SHORT: {
        status: 400,
        code: "PASSWORD_TOO_SHORT",
        message: "Password akun minimal 8 karakter."
    },
    INVALID_USERNAME: {
        status: 400,
        code: "INVALID_USERNAME",
        message: "Username harus 3-64 karakter dan hanya boleh berisi huruf kecil, angka, titik, garis bawah, atau tanda hubung."
    },
    USERNAME_TAKEN: {
        status: 409,
        code: "USERNAME_TAKEN",
        message: "Username sudah digunakan."
    },
    USER_CREATE_FAILED: {
        status: 500,
        code: "USER_CREATE_FAILED",
        message: "Akun pengguna gagal dibuat."
    },
    LOGIN_RATE_LIMITED: {
        status: 429,
        code: "LOGIN_RATE_LIMITED",
        message: "Terlalu banyak percobaan login. Silakan coba lagi nanti."
    }
};
function mapUnknownError(error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
        return {
            status: 409,
            code: "DUPLICATE",
            message: "Data sudah ada.",
            details: null
        };
    }
    if (error instanceof Error && knownErrors[error.message]) {
        const mapped = knownErrors[error.message];
        return {
            ...mapped,
            details: null
        };
    }
    return null;
}
function jsonError(error, requestId = crypto.randomUUID()) {
    if (error instanceof ApiError) {
        return Response.json({
            ok: false,
            error: {
                code: error.code,
                message: error.message,
                details: error.details ?? null
            }
        }, {
            status: error.status,
            headers: {
                "Cache-Control": "private, no-store",
                "X-Request-ID": requestId
            }
        });
    }
    const mapped = mapUnknownError(error);
    if (mapped) {
        return Response.json({
            ok: false,
            error: {
                code: mapped.code,
                message: mapped.message,
                details: mapped.details ?? null
            }
        }, {
            status: mapped.status,
            headers: {
                "Cache-Control": "private, no-store",
                "X-Request-ID": requestId
            }
        });
    }
    console.error(`[${requestId}]`, error);
    return Response.json({
        ok: false,
        error: {
            code: "INTERNAL_ERROR",
            message: "Terjadi kesalahan pada server.",
            details: null
        }
    }, {
        status: 500,
        headers: {
            "Cache-Control": "private, no-store",
            "X-Request-ID": requestId
        }
    });
}
async function readJson(request, maxBytes = 512_000) {
    const rawLength = request.headers.get("content-length");
    const contentLength = rawLength ? Number(rawLength) : 0;
    if (contentLength > maxBytes) {
        throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Payload terlalu besar.");
    }
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("application/json")) {
        throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Content-Type harus application/json.");
    }
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > maxBytes) {
        throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Payload terlalu besar.");
    }
    try {
        return JSON.parse(text);
    } catch  {
        throw new ApiError(400, "INVALID_JSON", "Body JSON tidak valid.");
    }
}
function requireString(value, field, maxLength = 5000) {
    if (typeof value !== "string" || value.trim() === "") {
        throw new ApiError(400, "INVALID_FIELD", `${field} wajib diisi.`);
    }
    const normalized = value.trim();
    if (normalized.length > maxLength) {
        throw new ApiError(400, "INVALID_FIELD", `${field} terlalu panjang.`);
    }
    return normalized;
}
function optionalString(value, field, maxLength = 5000) {
    if (value === undefined || value === null || value === "") return undefined;
    return requireString(value, field, maxLength);
}
function positiveInt(value, field) {
    const numeric = typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
    if (!Number.isSafeInteger(numeric) || numeric <= 0) {
        throw new ApiError(400, "INVALID_FIELD", `${field} tidak valid.`);
    }
    return numeric;
}
function boundedInt(value, field, min, max) {
    const numeric = typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
    if (!Number.isInteger(numeric) || numeric < min || numeric > max) {
        throw new ApiError(400, "INVALID_FIELD", `${field} tidak valid.`);
    }
    return numeric;
}
function boundedNumber(value, field, min, max) {
    if (value === undefined || value === null || value === "") return undefined;
    const numeric = Number(value);
    if (!Number.isFinite(numeric) || numeric < min || numeric > max) {
        throw new ApiError(400, "INVALID_FIELD", `${field} tidak valid.`);
    }
    return numeric;
}
}),
"[project]/lib/server/auth.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SESSION_COOKIE_NAME",
    ()=>SESSION_COOKIE_NAME,
    "SESSION_REMEMBER_TTL_SECONDS",
    ()=>SESSION_REMEMBER_TTL_SECONDS,
    "SESSION_SHORT_TTL_SECONDS",
    ()=>SESSION_SHORT_TTL_SECONDS,
    "clearServerSession",
    ()=>clearServerSession,
    "createSessionToken",
    ()=>createSessionToken,
    "getServerAuthUser",
    ()=>getServerAuthUser,
    "readSessionToken",
    ()=>readSessionToken,
    "requireServerAuth",
    ()=>requireServerAuth,
    "revokeUserSessions",
    ()=>revokeUserSessions,
    "setServerSession",
    ()=>setServerSession
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/headers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2f$get$2d$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/db/get-db.ts [app-route] (ecmascript)");
;
;
;
const COOKIE_NAME = "littlewins-session";
const DEV_SECRET = "littlewins-local-dev-session-secret-change-before-production";
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const REMEMBER_TTL_SECONDS = 30 * 24 * 60 * 60;
const SESSION_CACHE_TTL_MS = Math.max(0, Number(process.env.LITTLEWINS_SESSION_CACHE_MS ?? 2_000));
const SESSION_CACHE_MAX_ENTRIES = Math.max(128, Number(process.env.LITTLEWINS_SESSION_CACHE_MAX ?? 1024));
const sessionCache = new Map();
const sessionVerifyInFlight = new Map();
let secretCache = null;
const ROLES = [
    "admin",
    "teacher",
    "student"
];
function base64Url(bytes) {
    let binary = "";
    for (const byte of bytes)binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromBase64Url(value) {
    const normalizedValue = value.replace(/-/g, "+").replace(/_/g, "/");
    const padding = (4 - normalizedValue.length % 4) % 4;
    const normalized = normalizedValue + "=".repeat(padding);
    const binary = atob(normalized);
    return Uint8Array.from(binary, (char)=>char.charCodeAt(0));
}
function utf8Buffer(value) {
    const encoded = new TextEncoder().encode(value);
    const copy = new Uint8Array(encoded.byteLength);
    copy.set(encoded);
    return copy.buffer;
}
async function getSecret() {
    const configuredSecret = process.env.AUTH_SECRET || process.env.SESSION_SECRET;
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const source = configuredSecret || DEV_SECRET;
    const cachedSecret = secretCache;
    if (cachedSecret && cachedSecret.source === source) return cachedSecret.key;
    const key = await crypto.subtle.importKey("raw", utf8Buffer(source), {
        name: "HMAC",
        hash: "SHA-256"
    }, false, [
        "sign",
        "verify"
    ]);
    secretCache = {
        source,
        key
    };
    return key;
}
async function getSessionVersion(userId) {
    const row = await (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2f$get$2d$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])()).prepare(`SELECT session_version FROM users WHERE id = ? AND is_active = 1 LIMIT 1`).bind(userId).first();
    if (!row) return null;
    return Number(row.session_version ?? 1);
}
async function createSessionToken(user, remember = false) {
    const sessionVersion = await getSessionVersion(user.id);
    if (sessionVersion === null) throw new Error("UNAUTHENTICATED");
    const ttlSeconds = remember ? REMEMBER_TTL_SECONDS : SESSION_TTL_SECONDS;
    const payload = base64Url(new TextEncoder().encode(JSON.stringify({
        id: user.id,
        sv: sessionVersion,
        exp: Date.now() + ttlSeconds * 1000
    })));
    const signature = await crypto.subtle.sign("HMAC", await getSecret(), utf8Buffer(payload));
    return `${payload}.${base64Url(new Uint8Array(signature))}`;
}
async function readSessionToken(token) {
    if (!token || token.length > 4096) return null;
    const cached = sessionCache.get(token);
    if (cached) {
        if (cached.expiresAt > Date.now()) return cached.user;
        sessionCache.delete(token);
    }
    const inFlight = sessionVerifyInFlight.get(token);
    if (inFlight) return inFlight;
    const verification = (async ()=>{
        const separator = token.indexOf(".");
        if (separator <= 0 || separator !== token.lastIndexOf(".")) return null;
        const payload = token.slice(0, separator);
        const signature = token.slice(separator + 1);
        if (!signature || payload.length > 2048 || signature.length > 256) return null;
        try {
            const valid = await crypto.subtle.verify("HMAC", await getSecret(), fromBase64Url(signature).buffer, utf8Buffer(payload));
            if (!valid) return null;
        } catch (error) {
            if (error instanceof Error && error.message === "AUTH_SECRET_MISSING") throw error;
            return null;
        }
        try {
            const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
            const parsedId = parsed.id;
            const parsedSessionVersion = parsed.sv;
            const parsedExpiresAt = parsed.exp;
            if (typeof parsedId !== "number" || typeof parsedSessionVersion !== "number" || typeof parsedExpiresAt !== "number" || !Number.isSafeInteger(parsedId) || !Number.isSafeInteger(parsedSessionVersion) || !Number.isSafeInteger(parsedExpiresAt) || parsedId <= 0 || parsedSessionVersion <= 0 || parsedExpiresAt <= Date.now()) return null;
            const row = await (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2f$get$2d$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])()).prepare(`
        SELECT id, username, full_name, role, is_active, session_version
        FROM users
        WHERE id = ? AND is_active = 1
        LIMIT 1
      `).bind(parsedId).first();
            if (!row || Number(row.is_active) !== 1 || Number(row.session_version) !== Number(parsedSessionVersion)) return null;
            if (!ROLES.includes(row.role)) return null;
            const user = {
                id: row.id,
                username: row.username,
                name: row.full_name,
                role: row.role,
                entityId: row.id
            };
            if (SESSION_CACHE_TTL_MS > 0) {
                sessionCache.delete(token);
                sessionCache.set(token, {
                    user,
                    expiresAt: Math.min(parsedExpiresAt, Date.now() + SESSION_CACHE_TTL_MS)
                });
                while(sessionCache.size > SESSION_CACHE_MAX_ENTRIES){
                    const oldest = sessionCache.keys().next().value;
                    if (oldest === undefined) break;
                    sessionCache.delete(oldest);
                }
            }
            return user;
        } catch  {
            return null;
        }
    })();
    sessionVerifyInFlight.set(token, verification);
    try {
        return await verification;
    } finally{
        sessionVerifyInFlight.delete(token);
    }
}
async function getServerAuthUser() {
    const store = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    const token = store.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return readSessionToken(token);
}
async function setServerSession(user, remember = false) {
    const store = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    const maxAge = remember ? REMEMBER_TTL_SECONDS : SESSION_TTL_SECONDS;
    store.set(COOKIE_NAME, await createSessionToken(user, remember), {
        httpOnly: true,
        sameSite: "lax",
        secure: ("TURBOPACK compile-time value", "development") === "production",
        path: "/",
        maxAge
    });
}
async function clearServerSession() {
    const store = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    store.set(COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: ("TURBOPACK compile-time value", "development") === "production",
        path: "/",
        maxAge: 0
    });
}
async function revokeUserSessions(db, userId) {
    await db.prepare(`UPDATE users SET session_version = session_version + 1, updated_at = ? WHERE id = ?`).bind(new Date().toISOString(), userId).run();
    for (const [token, cached] of sessionCache){
        if (cached.user.id === userId) sessionCache.delete(token);
    }
}
async function requireServerAuth() {
    const user = await getServerAuthUser();
    if (!user) throw new Error("UNAUTHENTICATED");
    return {
        user,
        isAdmin: user.role === "admin",
        studentId: user.role === "student" ? user.id : null,
        teacherId: user.role === "teacher" ? user.id : null
    };
}
const SESSION_COOKIE_NAME = COOKIE_NAME;
const SESSION_SHORT_TTL_SECONDS = SESSION_TTL_SECONDS;
const SESSION_REMEMBER_TTL_SECONDS = REMEMBER_TTL_SECONDS;
}),
"[project]/lib/server/infra/db-read.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getReadDb",
    ()=>getReadDb
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$opennextjs$2f$cloudflare$2f$dist$2f$api$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@opennextjs/cloudflare/dist/api/index.js [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$opennextjs$2f$cloudflare$2f$dist$2f$api$2f$cloudflare$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@opennextjs/cloudflare/dist/api/cloudflare-context.js [app-route] (ecmascript)");
;
;
async function getReadDb(bookmark, consistency = "replica") {
    const { env } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$opennextjs$2f$cloudflare$2f$dist$2f$api$2f$cloudflare$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getCloudflareContext"])({
        async: true
    });
    const db = env.DB;
    if (!db.withSession) return db;
    if (bookmark) return db.withSession(bookmark);
    return db.withSession(consistency === "latest" ? "first-primary" : "first-unconstrained");
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1fm_kui._.js.map