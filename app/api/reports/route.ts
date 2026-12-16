import { getDb } from "@/lib/db/get-db";
import { getReadDb } from "@/lib/server/infra/db-read";
import { createReport, listReports } from "@/lib/db/repositories/reports";
import { ApiError, jsonError, jsonOk, positiveInt, readJson, requireString, boundedInt, optionalString, requestIdFrom } from "@/lib/server/api";
import { requireServerAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

interface Body {
  studentId?: unknown;
  teacherId?: unknown;
  classId?: unknown;
  programId?: unknown;
  reportDate?: unknown;
  meetingNumber?: unknown;
  subject?: unknown;
  duration?: unknown;
  attendance?: unknown;
  homework?: unknown;
  teacherNote?: unknown;
  recommendation?: unknown;
  summary?: unknown;
  status?: unknown;
  activities?: unknown;
}

function normalizeActivities(value: unknown) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > 50) throw new ApiError(400, "INVALID_FIELD", "activities tidak valid.");
  return value.map((item, index) => {
    if (!item || typeof item !== "object" || typeof (item as { title?: unknown }).title !== "string") {
      throw new ApiError(400, "INVALID_FIELD", `activities[${index}] tidak valid.`);
    }
    const rawScore = (item as { score?: unknown }).score;
    if (rawScore !== undefined && rawScore !== null && (typeof rawScore !== "number" || !Number.isFinite(rawScore) || rawScore < 0 || rawScore > 100)) {
      throw new ApiError(400, "INVALID_FIELD", `activities[${index}].score tidak valid.`);
    }
    const rawRatings = (item as { ratings?: unknown }).ratings;
    if (rawRatings !== undefined && rawRatings !== null && typeof rawRatings !== "object") {
      throw new ApiError(400, "INVALID_FIELD", `activities[${index}].ratings tidak valid.`);
    }
    const ratingFields = ["understanding", "activity", "discipline", "communication"] as const;
    const ratings: Record<string, number | null> = {};
    for (const fieldName of ratingFields) {
      const raw = rawRatings && typeof rawRatings === "object" ? (rawRatings as Record<string, unknown>)[fieldName] : undefined;
      if (raw !== undefined && raw !== null && (typeof raw !== "number" || !Number.isSafeInteger(raw) || raw < 1 || raw > 5)) {
        throw new ApiError(400, "INVALID_FIELD", `activities[${index}].ratings.${fieldName} tidak valid.`);
      }
      ratings[fieldName] = raw === undefined ? null : raw as number | null;
    }
    const rawMaterials = (item as { materials?: unknown }).materials;
    if (rawMaterials !== undefined && (!Array.isArray(rawMaterials) || rawMaterials.length > 50)) {
      throw new ApiError(400, "INVALID_FIELD", `activities[${index}].materials tidak valid.`);
    }
    const materials = (Array.isArray(rawMaterials) ? rawMaterials : []).map((material, materialIndex) => {
      if (!material || typeof material !== "object" || typeof (material as { title?: unknown }).title !== "string") {
        throw new ApiError(400, "INVALID_FIELD", `activities[${index}].materials[${materialIndex}] tidak valid.`);
      }
      return { title: String((material as { title: string }).title).trim().slice(0, 1000) };
    }).filter((material) => material.title.length > 0);
    return { title: String((item as { title: string }).title).trim().slice(0, 1000), score: rawScore === undefined ? null : rawScore, ratings, materials };
  }).filter((item) => item.title.length > 0);
}

function optionalBoundedInt(value: unknown, field: string, min: number, max: number) {
  if (value === undefined || value === null || value === "") return undefined;
  return boundedInt(value, field, min, max);
}

function optionalMeetingNumber(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  return boundedInt(value, "meetingNumber", 1, 10000);
}

function optionalStatus(value: unknown) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string" || !["draft", "completed", "cancelled"].includes(value)) {
    throw new ApiError(400, "INVALID_FIELD", "status tidak valid.");
  }
  return value;
}

function optionalAttendance(value: unknown) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string" || !["present", "late", "absent", "excused"].includes(value)) {
    throw new ApiError(400, "INVALID_FIELD", "attendance tidak valid.");
  }
  return value;
}

export async function GET(request: Request) {
  const requestId = requestIdFrom(request);
  try {
    const scope = await requireServerAuth();
    const url = new URL(request.url);
    const limitText = url.searchParams.get("limit");
    const limit = limitText === null ? 50 : boundedInt(limitText, "limit", 1, 100);
    const data = await listReports(
      await getReadDb(request.headers.get("x-d1-bookmark") ?? undefined, "replica"),
      {
        studentId: url.searchParams.get("studentId") ?? undefined,
        teacherId: url.searchParams.get("teacherId") ?? undefined,
        classId: url.searchParams.get("classId") ?? undefined,
        status: url.searchParams.get("status") ?? undefined,
        limit,
        cursor: url.searchParams.get("cursor") ?? undefined,
      },
      { role: scope.user.role, entityId: scope.user.id },
    );
    return jsonOk(data, 200, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}

export async function POST(request: Request) {
  const requestId = requestIdFrom(request);
  try {
    const scope = await requireServerAuth();
    if (scope.user.role === "student") throw new ApiError(403, "FORBIDDEN", "Siswa tidak dapat membuat laporan.");

    const body = await readJson<Body>(request);
    const teacherId = positiveInt(body.teacherId, "teacherId");
    const studentId = positiveInt(body.studentId, "studentId");
    const classId = positiveInt(body.classId, "classId");
    const programId = positiveInt(body.programId, "programId");
    if (scope.user.role === "teacher" && scope.user.id !== teacherId) {
      throw new ApiError(403, "FORBIDDEN", "Tutor hanya dapat membuat laporan miliknya.");
    }

    const reportDate = requireString(body.reportDate, "reportDate", 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(reportDate)) throw new ApiError(400, "INVALID_FIELD", "reportDate harus YYYY-MM-DD.");

    const activities = normalizeActivities(body.activities);
    const status = optionalStatus(body.status) ?? "completed";

    const data = await createReport(await getDb(), {
      studentId,
      teacherId,
      classId,
      programId,
      subject: optionalString(body.subject, "subject", 200),
      reportDate,
      meetingNumber: optionalMeetingNumber(body.meetingNumber),
      duration: optionalBoundedInt(body.duration, "duration", 1, 1440),
      attendance: optionalAttendance(body.attendance),
      homework: body.homework === null ? null : optionalString(body.homework, "homework", 5000),
      teacherNote: body.teacherNote === null ? null : optionalString(body.teacherNote, "teacherNote", 5000),
      recommendation: body.recommendation === null ? null : optionalString(body.recommendation, "recommendation", 5000),
      summary: body.summary === null ? null : optionalString(body.summary, "summary", 5000),
      status,
      activities,
    });

    return jsonOk(data, 201, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}
