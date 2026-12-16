import { getReadDb } from "@/lib/server/infra/db-read";
import { getStudentProgress } from "@/lib/db/repositories/students";
import { ApiError, jsonError, jsonOk } from "@/lib/server/api";
import { requireServerAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const scope = await requireServerAuth();
    const id = Number((await params).id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID siswa tidak valid.");
    }

    if (scope.user.role === "student" && scope.user.id !== id) {
      throw new ApiError(403, "FORBIDDEN", "Akses progress ditolak.");
    }

    const progress = await getStudentProgress(
      await getReadDb(undefined, "replica"),
      id,
      scope.user.role === "teacher" ? scope.user.id : undefined,
    );

    if (!progress) {
      throw new ApiError(404, "PROGRESS_NOT_FOUND", "Progress siswa belum tersedia.");
    }

    return jsonOk(progress);
  } catch (error) {
    return jsonError(error);
  }
}
