import "server-only";

const PASSWORD_PREFIX = "pbkdf2-sha256-v1";
const LEGACY_HMAC_PREFIX = "hmac-sha256-v1";
const SALT_LENGTH_BYTES = 16;
const DIGEST_LENGTH_BYTES = 32;
const PBKDF2_ITERATIONS = 100_000;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 512;
const DEV_PEPPER = "littlewins-local-password-pepper-change-before-production";

function toHex(bytes: Uint8Array): string {
  let out = "";
  for (const byte of bytes) out += byte.toString(16).padStart(2, "0");
  return out;
}

function fromHex(value: string): Uint8Array {
  if (!value || value.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(value)) throw new Error("INVALID_HEX");
  const bytes = new Uint8Array(value.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = Number.parseInt(value.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  const max = Math.max(left.length, right.length);
  let diff = left.length ^ right.length;
  for (let i = 0; i < max; i += 1) diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  return diff === 0;
}

function toArrayBuffer(value: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(value.byteLength);
  copy.set(value);
  return copy.buffer;
}

function pepper(): string {
  const configured = process.env.PASSWORD_PEPPER;
  if (!configured && process.env.NODE_ENV === "production") throw new Error("PASSWORD_PEPPER_MISSING");
  return configured || DEV_PEPPER;
}

function passwordMaterial(password: string, secret: string): Uint8Array {
  return new TextEncoder().encode(`littlewins-password-v2\0${secret}\0${password}`);
}

async function derivePassword(password: string, salt: Uint8Array, secret: string, iterations = PBKDF2_ITERATIONS): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(passwordMaterial(password, secret)),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: toArrayBuffer(salt), iterations },
    key,
    DIGEST_LENGTH_BYTES * 8,
  );
  return new Uint8Array(bits);
}

async function legacyMac(password: string, salt: Uint8Array, secret: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(new TextEncoder().encode(secret)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const message = new TextEncoder().encode(`littlewins-password-v1|${toHex(salt)}|${password}`);
  const signature = await crypto.subtle.sign("HMAC", key, toArrayBuffer(message));
  return new Uint8Array(signature);
}

async function verifyLegacyHmac(password: string, stored: string): Promise<boolean> {
  if (!stored.startsWith(`${LEGACY_HMAC_PREFIX}$`)) return false;
  const parts = stored.split("$");
  if (parts.length !== 3) return false;
  const [, saltText, digestText] = parts;
  try {
    const salt = fromHex(saltText);
    const expected = fromHex(digestText);
    if (salt.length !== SALT_LENGTH_BYTES || expected.length !== DIGEST_LENGTH_BYTES) return false;
    return equalBytes(await legacyMac(password, salt, pepper()), expected);
  } catch {
    return false;
  }
}

async function verifyLegacySha256(password: string, stored: string): Promise<boolean> {
  if (!/^[0-9a-f]{64}$/i.test(stored)) return false;
  const digest = await crypto.subtle.digest("SHA-256", toArrayBuffer(new TextEncoder().encode(password)));
  return equalBytes(new Uint8Array(digest), fromHex(stored));
}

export function isCurrentPasswordHash(stored: string): boolean {
  if (!stored?.startsWith(`${PASSWORD_PREFIX}$`)) return false;
  const parts = stored.split("$");
  return parts.length === 4 && Number(parts[1]) === PBKDF2_ITERATIONS;
}

export function needsPasswordRehash(stored: string): boolean {
  return Boolean(stored) && !isCurrentPasswordHash(stored);
}

// Backward-compatible name retained for existing callers/tests.
export const isLegacyPasswordHash = needsPasswordRehash;

export async function hashPassword(password: string): Promise<string> {
  if (!password || password.length < MIN_PASSWORD_LENGTH) throw new Error("PASSWORD_TOO_SHORT");
  if (password.length > MAX_PASSWORD_LENGTH) throw new Error("PASSWORD_TOO_LONG");

  const salt = new Uint8Array(SALT_LENGTH_BYTES);
  crypto.getRandomValues(salt);
  const digest = await derivePassword(password, salt, pepper());
  if (digest.length !== DIGEST_LENGTH_BYTES) throw new Error("PASSWORD_DIGEST_LENGTH_INVALID");
  return `${PASSWORD_PREFIX}$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(digest)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!password || !stored || password.length > MAX_PASSWORD_LENGTH) return false;

  if (stored.startsWith(`${PASSWORD_PREFIX}$`)) {
    const parts = stored.split("$");
    if (parts.length !== 4) return false;
    const [, iterationsText, saltText, digestText] = parts;
    const iterations = Number(iterationsText);
    if (!Number.isSafeInteger(iterations) || iterations !== PBKDF2_ITERATIONS) return false;
    try {
      const salt = fromHex(saltText);
      const expected = fromHex(digestText);
      if (salt.length !== SALT_LENGTH_BYTES || expected.length !== DIGEST_LENGTH_BYTES) return false;
      return equalBytes(await derivePassword(password, salt, pepper(), iterations), expected);
    } catch (error) {
      if (error instanceof Error && error.message === "PASSWORD_PEPPER_MISSING") throw error;
      return false;
    }
  }

  try {
    if (stored.startsWith(`${LEGACY_HMAC_PREFIX}$`)) return await verifyLegacyHmac(password, stored);
    return await verifyLegacySha256(password, stored);
  } catch (error) {
    if (error instanceof Error && error.message === "PASSWORD_PEPPER_MISSING") throw error;
    return false;
  }
}

export async function runPasswordSelfTest(): Promise<void> {
  const hash = await hashPassword("test-password-123");
  if (!isCurrentPasswordHash(hash)) throw new Error("PASSWORD_ALGORITHM_PREFIX_FAILED");
  if (!await verifyPassword("test-password-123", hash)) throw new Error("PASSWORD_ROUNDTRIP_FAILED");
  if (await verifyPassword("wrong-password", hash)) throw new Error("PASSWORD_NEGATIVE_TEST_FAILED");
}
