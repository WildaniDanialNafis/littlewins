import { getDb } from "@/lib/db/get-db";
import { jsonError, jsonOk } from "@/lib/server/api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const result = await db.prepare("SELECT 1 AS ok").first<{ ok: number }>();
    return jsonOk({ database: result?.ok === 1 ? "ok" : "error" });
  } catch (error) {
    return jsonError(error);
  }
}
