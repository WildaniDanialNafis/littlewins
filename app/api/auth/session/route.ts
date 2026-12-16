import { getServerAuthUser } from "@/lib/server/auth";
import { requestIdFrom } from "@/lib/server/api";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = requestIdFrom(request);
  return Response.json(
    { ok: true, data: await getServerAuthUser() },
    {
      headers: {
        "Cache-Control": "private, no-store",
        "X-Request-ID": requestId,
      },
    },
  );
}
