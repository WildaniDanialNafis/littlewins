import { getDb } from "@/lib/db/get-db";
import { getReadDb } from "@/lib/server/infra/db-read";
import { deleteReport, getReport, getReportAggregate, updateReport } from "@/lib/db/repositories/reports";
import { ApiError, boundedInt, jsonError, jsonOk, optionalString, positiveInt, readJson } from "@/lib/server/api";
import { requireServerAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

function asOptionalPositiveInt(value: unknown, field: string) {
  if (value === undefined) return undefined;
  return positiveInt(value, field);
}

function asNullableBoundedInt(value: unknown, field: string, min: number, max: number) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return boundedInt(value, field, min, max);
}



function asNullableString(value: unknown, field: string, maxLength = 5000) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return optionalString(value, field, maxLength);
}

function asOptionalStatus(value: unknown) {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !["draft", "completed", "cancelled"].includes(value)) {
    throw new ApiError(400, "INVALID_FIELD", "status tidak valid.");
  }
  return value;
}

function asOptionalAttendance(value: unknown) {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !["present", "late", "absent", "excused"].includes(value)) {
    throw new ApiError(400, "INVALID_FIELD", "attendance tidak valid.");
  }
  return value;
}

function asOptionalMeetingNumber(value: unknown) {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  return boundedInt(value, "meetingNumber", 1, 10000);
}

function asOptionalReportDate(value: unknown) {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ApiError(400, "INVALID_FIELD", "reportDate harus YYYY-MM-DD.");
  }
  return value;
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

function assertReportScope(role: "admin" | "teacher" | "student", userId: number, report: { student_id: number; teacher_id: number; status: string }) {
  if (role === "student" && (report.student_id !== userId || report.status !== "completed")) {
    throw new ApiError(403, "FORBIDDEN", "Akses laporan ditolak.");
  }
  if (role === "teacher" && report.teacher_id !== userId) {
    throw new ApiError(403, "FORBIDDEN", "Akses laporan ditolak.");
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const scope = await requireServerAuth();
    const reportId = Number((await params).id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID laporan tidak valid.");
    }

    const aggregate = await getReportAggregate(await getReadDb(undefined, "latest"), reportId);
    if (!aggregate) throw new ApiError(404, "REPORT_NOT_FOUND", "Laporan tidak ditemukan.");
    assertReportScope(scope.user.role, scope.user.id, aggregate.report);

    return jsonOk(aggregate);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const scope = await requireServerAuth();
    if (scope.user.role === "student") {
      throw new ApiError(403, "FORBIDDEN", "Siswa tidak dapat mengubah laporan.");
    }

    const reportId = Number((await params).id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID laporan tidak valid.");
    }

    const db = await getDb();
    const current = await getReport(db, reportId);
    if (!current) throw new ApiError(404, "REPORT_NOT_FOUND", "Laporan tidak ditemukan.");
    assertReportScope(scope.user.role, scope.user.id, current);

    const body = await readJson<Record<string, unknown>>(request);
    const teacherId = asOptionalPositiveInt(body.teacherId, "teacherId") ?? current.teacher_id;
    if (scope.user.role === "teacher" && teacherId !== scope.user.id) {
      throw new ApiError(403, "FORBIDDEN", "Tutor hanya dapat menyimpan laporan miliknya.");
    }

    const data = await updateReport(db, reportId, {
      studentId: asOptionalPositiveInt(body.studentId, "studentId"),
      teacherId,
      classId: asOptionalPositiveInt(body.classId, "classId"),
      programId: asOptionalPositiveInt(body.programId, "programId"),
      reportDate: asOptionalReportDate(body.reportDate),
      meetingNumber: asOptionalMeetingNumber(body.meetingNumber),
      duration: asNullableBoundedInt(body.duration, "duration", 1, 1440),
      attendance: asOptionalAttendance(body.attendance),
      homework: asNullableString(body.homework, "homework"),
      teacherNote: asNullableString(body.teacherNote, "teacherNote"),
      recommendation: asNullableString(body.recommendation, "recommendation"),
      summary: asNullableString(body.summary, "summary"),
      subject: asNullableString(body.subject, "subject", 200),
      status: asOptionalStatus(body.status),
      activities: normalizeActivities(body.activities),
    }, current);

    if (!data) throw new ApiError(404, "REPORT_NOT_FOUND", "Laporan tidak ditemukan.");
    return jsonOk(data);
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const scope = await requireServerAuth();
    if (scope.user.role === "student") {
      throw new ApiError(403, "FORBIDDEN", "Siswa tidak dapat menghapus laporan.");
    }

    const reportId = Number((await params).id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID laporan tidak valid.");
    }

    const db = await getDb();
    const report = await getReport(db, reportId);
    if (!report) throw new ApiError(404, "REPORT_NOT_FOUND", "Laporan tidak ditemukan.");
    assertReportScope(scope.user.role, scope.user.id, report);

    await deleteReport(db, reportId);
    return jsonOk({ id: reportId });
  } catch (error) {
    return jsonError(error);
  }
}
