import "server-only";

import type { D1DatabaseLike } from "@/lib/db/types";
import { nowIso } from "@/lib/db/sql";
import { ApiError } from "@/lib/server/api";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const BLOCK_MS = 15 * 60 * 1000;

function normalizeKeyPart(value: string) {
  return value.trim().toLowerCase().slice(0, 160);
}

export function getClientAddress(request: Request) {
  const forwarded = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for");
  return normalizeKeyPart(forwarded?.split(",")[0] ?? "unknown");
}

function loginKeys(username: string, ip: string) {
  return [`login:user:${normalizeKeyPart(username)}`, `login:ip:${normalizeKeyPart(ip)}`];
}

/**
 * Atomically reserves one login-attempt slot per identity and IP key.
 * The old read-then-increment flow allowed concurrent requests to all pass
 * the pre-check before any of them recorded a failure (TOCTOU).
 */
export async function assertLoginAllowed(db: D1DatabaseLike, username: string, ip: string) {
  const now = Date.now();
  const updatedAt = nowIso();
  const keys = loginKeys(username, ip);
  const statements = [];

  for (const key of keys) {
    statements.push(
      db.prepare(`
        INSERT INTO auth_rate_limits(key, window_started_at, attempt_count, blocked_until, updated_at)
        VALUES (?, ?, 1, NULL, ?)
        ON CONFLICT(key) DO UPDATE SET
          window_started_at = CASE
            WHEN window_started_at + ? <= ? THEN excluded.window_started_at
            ELSE window_started_at
          END,
          attempt_count = CASE
            WHEN window_started_at + ? <= ? THEN 1
            ELSE attempt_count + 1
          END,
          blocked_until = CASE
            WHEN window_started_at + ? <= ? THEN NULL
            ELSE blocked_until
          END,
          updated_at = excluded.updated_at
      `).bind(key, now, updatedAt, WINDOW_MS, now, WINDOW_MS, now, WINDOW_MS, now),
    );
    statements.push(
      db.prepare(`SELECT blocked_until, attempt_count FROM auth_rate_limits WHERE key = ? LIMIT 1`).bind(key),
    );
  }

  const results = await db.batch(statements);
  for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
    const resultIndex = keyIndex * 2 + 1;
    const row = (results[resultIndex]?.results?.[0] ?? null) as {
      blocked_until: number | null;
      attempt_count: number;
    } | null;

    if (row?.blocked_until && row.blocked_until > now) {
      throw new ApiError(429, "LOGIN_RATE_LIMITED", "Terlalu banyak percobaan login. Silakan coba lagi nanti.");
    }

    if (row && Number(row.attempt_count) > MAX_ATTEMPTS) {
      await db
        .prepare(`UPDATE auth_rate_limits SET blocked_until = ?, updated_at = ? WHERE key = ?`)
        .bind(now + BLOCK_MS, updatedAt, keys[keyIndex])
        .run();
      throw new ApiError(429, "LOGIN_RATE_LIMITED", "Terlalu banyak percobaan login. Silakan coba lagi nanti.");
    }
  }
}

/** Mark an attempt as a failure; the slot itself was already reserved atomically. */
export async function recordLoginFailure(db: D1DatabaseLike, username: string, ip: string) {
  const now = Date.now();
  const updatedAt = nowIso();
  const keys = loginKeys(username, ip);
  await db.batch(keys.map((key) => db.prepare(`
    UPDATE auth_rate_limits
    SET blocked_until = CASE WHEN attempt_count >= ? THEN ? ELSE blocked_until END,
        updated_at = ?
    WHERE key = ?
  `).bind(MAX_ATTEMPTS, now + BLOCK_MS, updatedAt, key)));
}

export async function clearLoginFailures(db: D1DatabaseLike, username: string, ip: string) {
  const keys = loginKeys(username, ip);
  await db.batch(keys.map((key) => db.prepare(`DELETE FROM auth_rate_limits WHERE key = ?`).bind(key)));
}
