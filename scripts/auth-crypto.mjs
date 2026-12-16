import { randomBytes, createHash } from "node:crypto";

const PREFIX = "pbkdf2-sha256-v1";
const LEGACY_HMAC_PREFIX = "hmac-sha256-v1";
const SALT_LENGTH_BYTES = 16;
const DIGEST_LENGTH_BYTES = 32;
const ITERATIONS = 100_000
const MAX_PASSWORD_LENGTH = 512;
const DEV_PEPPER = "littlewins-local-password-pepper-change-before-production";

function toHex(bytes) { return Buffer.from(bytes).toString("hex"); }
function fromHex(value) {
  if (!value || value.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(value)) throw new Error("INVALID_HEX");
  return Buffer.from(value, "hex");
}
function equalBytes(left, right) {
  if (left.length !== right.length) return false;
  return left.equals(right);
}
function getPepper(pepper) { return pepper || process.env.PASSWORD_PEPPER || DEV_PEPPER; }
function material(password, pepper) { return `littlewins-password-v2\0${pepper}\0${password}`; }

async function derivePassword(password, salt, pepper, iterations = ITERATIONS) {
  const baseKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(material(password, pepper)), "PBKDF2", false, ["deriveBits"]);
  return Buffer.from(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, baseKey, DIGEST_LENGTH_BYTES * 8));
}

async function legacyMac(password, salt, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const message = new TextEncoder().encode(`littlewins-password-v1|${toHex(salt)}|${password}`);
  return Buffer.from(await crypto.subtle.sign("HMAC", key, message));
}

export function isCurrentPasswordHash(stored) {
  const parts = String(stored || "").split("$");
  return parts.length === 4 && parts[0] === PREFIX && Number(parts[1]) === ITERATIONS;
}
export function needsPasswordRehash(stored) { return Boolean(stored) && !isCurrentPasswordHash(stored); }
export const isLegacyPasswordHash = needsPasswordRehash;

export async function hashPassword(password, pepper) {
  if (!password || password.length < 8) throw new Error("PASSWORD_TOO_SHORT");
  if (password.length > MAX_PASSWORD_LENGTH) throw new Error("PASSWORD_TOO_LONG");
  const salt = randomBytes(SALT_LENGTH_BYTES);
  const digest = await derivePassword(password, salt, getPepper(pepper));
  return `${PREFIX}$${ITERATIONS}$${toHex(salt)}$${toHex(digest)}`;
}

export async function verifyPassword(password, stored, pepper) {
  if (!password || !stored || password.length > MAX_PASSWORD_LENGTH) return false;
  const value = String(stored);
  const parts = value.split("$");
  try {
    if (parts[0] === PREFIX && parts.length === 4) {
      const iterations = Number(parts[1]);
      if (!Number.isSafeInteger(iterations) || iterations !== ITERATIONS) return false;
      const salt = fromHex(parts[2]);
      const expected = fromHex(parts[3]);
      if (salt.length !== SALT_LENGTH_BYTES || expected.length !== DIGEST_LENGTH_BYTES) return false;
      return equalBytes(await derivePassword(password, salt, getPepper(pepper), iterations), expected);
    }
    if (parts[0] === LEGACY_HMAC_PREFIX && parts.length === 3) {
      const salt = fromHex(parts[1]);
      const expected = fromHex(parts[2]);
      if (salt.length !== SALT_LENGTH_BYTES || expected.length !== DIGEST_LENGTH_BYTES) return false;
      return equalBytes(await legacyMac(password, salt, getPepper(pepper)), expected);
    }
    if (/^[0-9a-f]{64}$/i.test(value)) {
      const digest = createHash("sha256").update(password).digest("hex");
      return digest.length === value.length && digest.toLowerCase() === value.toLowerCase();
    }
  } catch { return false; }
  return false;
}

export async function runKnownAnswerTest() {
  const hash = await hashPassword("test-password-123", "test-pepper");
  if (!isCurrentPasswordHash(hash)) throw new Error("PASSWORD_ALGORITHM_PREFIX_FAILED");
  if (!await verifyPassword("test-password-123", hash, "test-pepper")) throw new Error("PASSWORD_ROUNDTRIP_FAILED");
  if (await verifyPassword("wrong-password", hash, "test-pepper")) throw new Error("PASSWORD_NEGATIVE_TEST_FAILED");
}
