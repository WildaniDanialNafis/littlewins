import { getDb } from "@/lib/db/get-db";
import { getReport, listReportPhotos, uploadPhoto } from "@/lib/db/repositories/reports";
import { ApiError, jsonError, jsonOk, readJson } from "@/lib/server/api";
import { requireServerAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

async function assertReportAccess(reportId: number) {
  const scope = await requireServerAuth();
  const db = await getDb();
  const report = await getReport(db, reportId);
  if (!report) throw new ApiError(404, "REPORT_NOT_FOUND", "Laporan tidak ditemukan.");
  if (scope.user.role === "student" && (report.student_id !== scope.user.id || report.status !== "completed")) {
    throw new ApiError(403, "FORBIDDEN", "Akses laporan ditolak.");
  }
  if (scope.user.role === "teacher" && report.teacher_id !== scope.user.id) {
    throw new ApiError(403, "FORBIDDEN", "Akses laporan ditolak.");
  }
  return { scope, db };
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const reportId = Number((await params).id);
    const { scope, db } = await assertReportAccess(reportId);
    if (scope.user.role === "student") throw new ApiError(403, "FORBIDDEN", "Siswa tidak dapat mengunggah foto.");

    const body = await readJson<{ dataUrl?: unknown; sortOrder?: unknown }>(request, 1_600_000);
    const data = await uploadPhoto(
      db,
      reportId,
      typeof body.dataUrl === "string" ? body.dataUrl : "",
      Number(body.sortOrder ?? 0),
    );
    return jsonOk(data, 201);
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const reportId = Number((await params).id);
    const { db } = await assertReportAccess(reportId);
    return jsonOk(await listReportPhotos(db, reportId));
  } catch (error) {
    return jsonError(error);
  }
}
