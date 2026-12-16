import { getDb } from "@/lib/db/get-db";
import { jsonError, jsonOk, requestIdFrom } from "@/lib/server/api";
import { clearServerSession, getServerAuthUser, revokeUserSessions } from "@/lib/server/auth";

export async function POST(request: Request) {
  const requestId = requestIdFrom(request);
  try {
    const user = await getServerAuthUser();
    if (user) await revokeUserSessions(await getDb(), user.id);
    await clearServerSession();
    return jsonOk({ loggedOut: true }, 200, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}
