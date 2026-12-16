import "server-only";

import { cookies } from "next/headers";
import { getDb } from "@/lib/db/get-db";
import type { AuthRole, AuthUser } from "@/lib/auth";

const COOKIE_NAME = "littlewins-session";
const DEV_SECRET = "littlewins-local-dev-session-secret-change-before-production";
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const REMEMBER_TTL_SECONDS = 30 * 24 * 60 * 60;
const SESSION_CACHE_TTL_MS = Math.max(0, Number(process.env.LITTLEWINS_SESSION_CACHE_MS ?? 2_000));
const SESSION_CACHE_MAX_ENTRIES = Math.max(128, Number(process.env.LITTLEWINS_SESSION_CACHE_MAX ?? 1024));
const sessionCache = new Map<string, { user: AuthUser; expiresAt: number }>();
const sessionVerifyInFlight = new Map<string, Promise<AuthUser | null>>();
let secretCache: { source: string; key: CryptoKey } | null = null;

const ROLES: readonly AuthRole[] = ["admin", "teacher", "student"];

type SessionPayload = {
  id?: number;
  sv?: number;
  exp?: number;
};

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
  const normalizedValue = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (normalizedValue.length % 4)) % 4;
  const normalized = normalizedValue + "=".repeat(padding);
  const binary = atob(normalized);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function utf8Buffer(value: string): ArrayBuffer {
  const encoded = new TextEncoder().encode(value);
  const copy = new Uint8Array(encoded.byteLength);
  copy.set(encoded);
  return copy.buffer;
}

async function getSecret(): Promise<CryptoKey> {
  const configuredSecret = process.env.AUTH_SECRET || process.env.SESSION_SECRET;
  if (!configuredSecret && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET_MISSING");
  const source = configuredSecret || DEV_SECRET;
  const cachedSecret = secretCache;
  if (cachedSecret && cachedSecret.source === source) return cachedSecret.key;
  const key = await crypto.subtle.importKey(
    "raw",
    utf8Buffer(source),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
  secretCache = { source, key };
  return key;
}

async function getSessionVersion(userId: number) {
  const row = await (await getDb()).prepare(
    `SELECT session_version FROM users WHERE id = ? AND is_active = 1 LIMIT 1`,
  ).bind(userId).first<{ session_version: number }>();
  if (!row) return null;
  return Number(row.session_version ?? 1);
}

export async function createSessionToken(user: AuthUser, remember = false): Promise<string> {
  const sessionVersion = await getSessionVersion(user.id);
  if (sessionVersion === null) throw new Error("UNAUTHENTICATED");

  const ttlSeconds = remember ? REMEMBER_TTL_SECONDS : SESSION_TTL_SECONDS;
  const payload = base64Url(new TextEncoder().encode(JSON.stringify({
    id: user.id,
    sv: sessionVersion,
    exp: Date.now() + ttlSeconds * 1000,
  } satisfies SessionPayload)));

  const signature = await crypto.subtle.sign("HMAC", await getSecret(), utf8Buffer(payload));
  return `${payload}.${base64Url(new Uint8Array(signature))}`;
}

export async function readSessionToken(token: string): Promise<AuthUser | null> {
  if (!token || token.length > 4096) return null;
  const cached = sessionCache.get(token);
  if (cached) {
    if (cached.expiresAt > Date.now()) return cached.user;
    sessionCache.delete(token);
  }

  const inFlight = sessionVerifyInFlight.get(token);
  if (inFlight) return inFlight;

  const verification = (async () => {
    const separator = token.indexOf(".");
    if (separator <= 0 || separator !== token.lastIndexOf(".")) return null;

    const payload = token.slice(0, separator);
    const signature = token.slice(separator + 1);
    if (!signature || payload.length > 2048 || signature.length > 256) return null;

    try {
      const valid = await crypto.subtle.verify(
        "HMAC",
        await getSecret(),
        fromBase64Url(signature).buffer as ArrayBuffer,
        utf8Buffer(payload),
      );
      if (!valid) return null;
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_SECRET_MISSING") throw error;
      return null;
    }

    try {
      const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as SessionPayload;
      const parsedId = parsed.id;
      const parsedSessionVersion = parsed.sv;
      const parsedExpiresAt = parsed.exp;
      if (
        typeof parsedId !== "number" ||
        typeof parsedSessionVersion !== "number" ||
        typeof parsedExpiresAt !== "number" ||
        !Number.isSafeInteger(parsedId) ||
        !Number.isSafeInteger(parsedSessionVersion) ||
        !Number.isSafeInteger(parsedExpiresAt) ||
        parsedId <= 0 ||
        parsedSessionVersion <= 0 ||
        parsedExpiresAt <= Date.now()
      ) return null;

      const row = await (await getDb()).prepare(`
        SELECT id, username, full_name, role, is_active, session_version
        FROM users
        WHERE id = ? AND is_active = 1
        LIMIT 1
      `).bind(parsedId).first<{
        id: number;
        username: string;
        full_name: string;
        role: AuthRole;
        is_active: number;
        session_version: number;
      }>();

      if (!row || Number(row.is_active) !== 1 || Number(row.session_version) !== Number(parsedSessionVersion)) return null;
      if (!ROLES.includes(row.role)) return null;

      const user = {
        id: row.id,
        username: row.username,
        name: row.full_name,
        role: row.role,
        entityId: row.id,
      } satisfies AuthUser;

      if (SESSION_CACHE_TTL_MS > 0) {
        sessionCache.delete(token);
        sessionCache.set(token, { user, expiresAt: Math.min(parsedExpiresAt, Date.now() + SESSION_CACHE_TTL_MS) });
        while (sessionCache.size > SESSION_CACHE_MAX_ENTRIES) {
          const oldest = sessionCache.keys().next().value;
          if (oldest === undefined) break;
          sessionCache.delete(oldest);
        }
      }
      return user;
    } catch {
      return null;
    }
  })();

  sessionVerifyInFlight.set(token, verification);
  try {
    return await verification;
  } finally {
    sessionVerifyInFlight.delete(token);
  }
}

export async function getServerAuthUser(): Promise<AuthUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return readSessionToken(token);
}

export async function setServerSession(user: AuthUser, remember = false): Promise<void> {
  const store = await cookies();
  const maxAge = remember ? REMEMBER_TTL_SECONDS : SESSION_TTL_SECONDS;
  store.set(COOKIE_NAME, await createSessionToken(user, remember), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
}

export async function clearServerSession(): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function revokeUserSessions(db: Awaited<ReturnType<typeof getDb>>, userId: number) {
  await db.prepare(`UPDATE users SET session_version = session_version + 1, updated_at = ? WHERE id = ?`).bind(new Date().toISOString(), userId).run();
  for (const [token, cached] of sessionCache) {
    if (cached.user.id === userId) sessionCache.delete(token);
  }
}

export type DataScope = {
  user: AuthUser;
  isAdmin: boolean;
  studentId: number | null;
  teacherId: number | null;
};

export async function requireServerAuth(): Promise<DataScope> {
  const user = await getServerAuthUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  return {
    user,
    isAdmin: user.role === "admin",
    studentId: user.role === "student" ? user.id : null,
    teacherId: user.role === "teacher" ? user.id : null,
  };
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
export const SESSION_SHORT_TTL_SECONDS = SESSION_TTL_SECONDS;
export const SESSION_REMEMBER_TTL_SECONDS = REMEMBER_TTL_SECONDS;
