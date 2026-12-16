import { getDb } from "@/lib/db/get-db";
import { deletePhoto, getReport, getReportPhoto } from "@/lib/db/repositories/reports";
import { ApiError, jsonError, jsonOk } from "@/lib/server/api";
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

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; photoId: string }> }) {
  try {
    const { id, photoId } = await params;
    const { db } = await assertReportAccess(Number(id));
    const row = await getReportPhoto(db, Number(id), Number(photoId));
    if (!row) throw new ApiError(404, "PHOTO_NOT_FOUND", "Foto tidak ditemukan.");
    return jsonOk(row);
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; photoId: string }> }) {
  try {
    const { id, photoId } = await params;
    const { scope, db } = await assertReportAccess(Number(id));
    if (scope.user.role === "student") throw new ApiError(403, "FORBIDDEN", "Siswa tidak dapat menghapus foto.");
    await deletePhoto(db, Number(id), Number(photoId));
    return jsonOk({ id: Number(photoId) });
  } catch (error) {
    return jsonError(error);
  }
}
