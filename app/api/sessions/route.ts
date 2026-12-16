import { getDb } from "@/lib/db/get-db";
import { listReports } from "@/lib/db/repositories/reports";
import { jsonError, jsonOk } from "@/lib/server/api";
import { requireServerAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const scope = await requireServerAuth();
    const url = new URL(request.url);
    const data = await listReports(
      await getDb(),
      {
        studentId: url.searchParams.get("studentId") ?? undefined,
        teacherId: url.searchParams.get("teacherId") ?? undefined,
        classId: url.searchParams.get("classId") ?? undefined,
        status: url.searchParams.get("status") ?? undefined,
        limit: Number(url.searchParams.get("limit") ?? 50),
        cursor: url.searchParams.get("cursor") ?? undefined,
      },
      { role: scope.user.role, entityId: scope.user.id },
    );
    return jsonOk(data);
  } catch (error) {
    return jsonError(error);
  }
}
