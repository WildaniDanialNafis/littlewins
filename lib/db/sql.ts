import "server-only";

import type { D1DatabaseLike, D1Result, D1BatchResult } from "./types";

export function nowIso() {
  return new Date().toISOString();
}

export async function firstOrNull<T>(
  db: D1DatabaseLike,
  query: string,
  ...params: unknown[]
) {
  return db.prepare(query).bind(...params).first<T>();
}

export async function all<T>(
  db: D1DatabaseLike,
  query: string,
  ...params: unknown[]
) {
  const result = await db.prepare(query).bind(...params).all<T>();
  return result.results;
}

export async function execute(
  db: D1DatabaseLike,
  query: string,
  ...params: unknown[]
): Promise<D1BatchResult> {
  return db.prepare(query).bind(...params).run();
}

export async function batchAll<T>(
  db: D1DatabaseLike,
  statements: Array<{ query: string; params?: unknown[] }>,
): Promise<T[][]> {
  const results = await db.batch(
    statements.map(({ query, params = [] }) =>
      db.prepare(query).bind(...params),
    ),
  );

  return results.map((result) =>
    ((result as D1Result<T>).results ?? []) as T[],
  );
}

export function asNumber(value: unknown, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

export function asOptionalString(value: unknown) {
  return typeof value === "string" && value.length > 0 ? value : null;
}

export function lastInsertId(result: D1BatchResult) {
  return asNumber(result.meta?.last_row_id, 0);
}
