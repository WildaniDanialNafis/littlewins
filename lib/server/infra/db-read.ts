import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1DatabaseLike } from "@/lib/db/types";

type SessionDatabase = D1DatabaseLike & {
  withSession?: (bookmark?: string) => D1DatabaseLike;
};

export async function getReadDb(bookmark?: string, consistency: "latest" | "replica" = "replica") {
  const { env } = await getCloudflareContext({ async: true });
  const db = env.DB as unknown as SessionDatabase;

  if (!db.withSession) return db;

  if (bookmark) return db.withSession(bookmark);
  return db.withSession(consistency === "latest" ? "first-primary" : "first-unconstrained");
}
