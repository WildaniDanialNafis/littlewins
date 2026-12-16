import { getDb } from "@/lib/db/get-db";
import type { AuthUser } from "@/lib/auth";
import { ApiError, jsonError, jsonOk, readJson } from "@/lib/server/api";
import { getClientAddress, assertLoginAllowed, clearLoginFailures, recordLoginFailure } from "@/lib/server/rate-limit";
import { setServerSession } from "@/lib/server/auth";
import { hashPassword, needsPasswordRehash, verifyPassword } from "@/lib/server/password";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = request.headers.get("x-request-id")?.trim() || crypto.randomUUID();
  const db = await getDb();
  const ip = getClientAddress(request);

  try {
    const body = await readJson<{ username?: unknown; password?: unknown; remember?: unknown }>(request);
    const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const remember = body.remember === true;

    if (!username || !password || username.length > 120 || password.length > 512) {
      throw new ApiError(400, "INVALID_FIELD", "Username dan password wajib diisi.");
    }

    await assertLoginAllowed(db, username, ip);

    const row = await db.prepare(`
      SELECT id, username, password_hash, role, full_name, is_active
      FROM users
      WHERE username = ? LIMIT 1
    `).bind(username).first<{
      id: number;
      username: string;
      password_hash: string;
      role: AuthUser["role"];
      full_name: string;
      is_active: number;
    }>();

    const isActive = row ? Number(row.is_active) === 1 : false;
    const passwordVerified = row?.password_hash ? await verifyPassword(password, row.password_hash) : false;

    if (!row || !isActive || !passwordVerified) {
      await recordLoginFailure(db, username, ip);
      throw new ApiError(401, "INVALID_CREDENTIALS", "Username atau password salah.");
    }

    const now = new Date().toISOString();
    const nextHash = needsPasswordRehash(row.password_hash) ? await hashPassword(password) : row.password_hash;
    await clearLoginFailures(db, username, ip);
    await db.prepare(`UPDATE users SET password_hash = ?, last_login_at = ?, updated_at = ? WHERE id = ?`).bind(
      nextHash, now, now, row.id,
    ).run();

    const user: AuthUser = { id: row.id, username: row.username, name: row.full_name, role: row.role, entityId: row.id };
    await setServerSession(user, remember);
    return jsonOk(user, 200, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}
