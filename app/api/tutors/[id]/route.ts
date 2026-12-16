import { getReadDb } from "@/lib/server/infra/db-read";
import { getDb } from "@/lib/db/get-db";
import { deleteTutor, getTutor, updateTutor } from "@/lib/db/repositories/tutors";
import { ApiError, jsonError, jsonOk, positiveInt, readJson, requestIdFrom } from "@/lib/server/api";
import { requireServerAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const requestId = requestIdFrom(request);
  try {
    const scope = await requireServerAuth();
    const id = positiveInt((await params).id, "id");
    if (scope.user.role === "student") throw new ApiError(403, "FORBIDDEN", "Akses tutor ditolak.");
    if (scope.user.role === "teacher" && scope.user.id !== id) throw new ApiError(403, "FORBIDDEN", "Tutor hanya dapat melihat akun sendiri.");
    const data = await getTutor(await getReadDb(undefined, "latest"), id);
    if (!data) throw new ApiError(404, "TUTOR_NOT_FOUND", "Tutor tidak ditemukan.");
    return jsonOk(data, 200, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const requestId = requestIdFrom(request);
  try {
    const scope = await requireServerAuth();
    if (scope.user.role !== "admin") throw new ApiError(403, "FORBIDDEN", "Hanya admin yang dapat mengubah akun tutor.");
    const id = positiveInt((await params).id, "id");
    const body = await readJson<{ name?: unknown; username?: unknown; password?: unknown; isActive?: unknown }>(request);
    const data = await updateTutor(await getDb(), id, {
      name: typeof body.name === "string" ? body.name : undefined,
      username: typeof body.username === "string" ? body.username.toLowerCase() : undefined,
      password: typeof body.password === "string" && body.password.length > 0 ? body.password : undefined,
      isActive: body.isActive === undefined ? undefined : Boolean(body.isActive),
    });
    if (!data) throw new ApiError(404, "TUTOR_NOT_FOUND", "Tutor tidak ditemukan.");
    return jsonOk(data, 200, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const requestId = requestIdFrom(request);
  try {
    const scope = await requireServerAuth();
    if (scope.user.role !== "admin") throw new ApiError(403, "FORBIDDEN", "Hanya admin yang dapat menghapus akun tutor.");
    const id = positiveInt((await params).id, "id");
    await deleteTutor(await getDb(), id);
    return jsonOk({ id }, 200, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}
