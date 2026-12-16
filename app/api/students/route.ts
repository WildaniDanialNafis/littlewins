import { getReadDb } from "@/lib/server/infra/db-read";
import { getDb } from "@/lib/db/get-db";
import { listStudents, createStudent } from "@/lib/db/repositories/students";
import { ApiError, jsonError, jsonOk, readJson, requireString, requestIdFrom } from "@/lib/server/api";
import { requireServerAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = requestIdFrom(request);
  try {
    const scope = await requireServerAuth();
    const db = await getReadDb(request.headers.get("x-d1-bookmark") ?? undefined, "replica");
    if (scope.user.role === "student") {
      const row = await db.prepare(`
        SELECT
          u.id, u.full_name, u.username, u.created_at, u.updated_at, u.is_active
        FROM users u
        WHERE u.id = ? AND u.role = 'student'
        LIMIT 1
      `).bind(scope.user.id).first();
      return jsonOk(row ? [row] : [], 200, undefined, requestId);
    }
    return jsonOk(await listStudents(db), 200, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}

export async function POST(request: Request) {
  const requestId = requestIdFrom(request);
  try {
    const scope = await requireServerAuth();
    if (scope.user.role !== "admin") throw new ApiError(403, "FORBIDDEN", "Hanya admin yang dapat membuat akun siswa.");
    const body = await readJson<{ name?: unknown; username?: unknown; password?: unknown; isActive?: unknown }>(request);
    const name = requireString(body.name, "name", 160);
    const username = requireString(body.username, "username", 64).toLowerCase();
    const password = requireString(body.password, "password", 512);
    const isActive = body.isActive === undefined ? true : Boolean(body.isActive);
    return jsonOk(await createStudent(await getDb(), { name, username, password, isActive }), 201, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}
