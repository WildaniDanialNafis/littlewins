import { getReadDb } from "@/lib/server/infra/db-read";
import { getDb } from "@/lib/db/get-db";
import { createTutor, listTutors } from "@/lib/db/repositories/tutors";
import { ApiError, jsonError, jsonOk, readJson, requireString, requestIdFrom } from "@/lib/server/api";
import { requireServerAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = requestIdFrom(request);
  try {
    await requireServerAuth();
    return jsonOk(await listTutors(await getReadDb(undefined, "replica")), 200, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}

export async function POST(request: Request) {
  const requestId = requestIdFrom(request);
  try {
    const scope = await requireServerAuth();
    if (scope.user.role !== "admin") throw new ApiError(403, "FORBIDDEN", "Hanya admin yang dapat membuat akun tutor.");
    const body = await readJson<{ name?: unknown; username?: unknown; password?: unknown; isActive?: unknown }>(request);
    return jsonOk(await createTutor(await getDb(), {
      name: requireString(body.name, "name", 160),
      username: requireString(body.username, "username", 64).toLowerCase(),
      password: requireString(body.password, "password", 512),
      isActive: body.isActive === undefined ? true : Boolean(body.isActive),
    }), 201, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}
