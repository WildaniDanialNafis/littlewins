import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";

import type { D1DatabaseLike } from "./types";

export async function getDb(): Promise<D1DatabaseLike> {
  const { env } = await getCloudflareContext({ async: true });

  if (!env.DB) {
    throw new Error("D1 binding DB is not configured.");
  }

  return env.DB as unknown as D1DatabaseLike;
}
