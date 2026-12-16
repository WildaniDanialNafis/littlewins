import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, isCurrentPasswordHash, needsPasswordRehash, verifyPassword } from "../../scripts/auth-crypto.mjs";

const pepper = "littlewins-test-pepper";
const legacyHmac = "hmac-sha256-v1$00112233445566778899aabbccddeeff$b6f94e4cd5bb5bf3db3e882383e10dea111083a22b80c1e7622a8bf2bf236f69";
const legacyPlainSha = "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8";

test("new password hashes use Cloudflare-compatible PBKDF2-SHA256", async () => {
  const hash = await hashPassword("test-password-123", pepper);
  const parts = hash.split("$");
  assert.equal(parts[0], "pbkdf2-sha256-v1");
  assert.equal(Number(parts[1]), 100_000);
  assert.equal(parts[2].length, 32);
  assert.equal(parts[3].length, 64);
  assert.equal(isCurrentPasswordHash(hash), true);
  assert.equal(needsPasswordRehash(hash), false);
  assert.equal(await verifyPassword("test-password-123", hash, pepper), true);
  assert.equal(await verifyPassword("wrong-password", hash, pepper), false);
});

test("legacy hashes remain verifiable for seamless login-time upgrade", async () => {
  assert.equal(needsPasswordRehash(legacyHmac), true);
  assert.equal(await verifyPassword("password", legacyHmac, "littlewins-local-password-pepper-change-before-production"), true);
  assert.equal(await verifyPassword("wrong-password", legacyHmac, "littlewins-local-password-pepper-change-before-production"), false);
  assert.equal(await verifyPassword("password", legacyPlainSha), true);
});


test('Cloudflare-compatible password policy accepts 100000 iterations and rejects unsupported 600000 hashes', async () => {
  const hash100k = await hashPassword('test-password-123', pepper);
  assert.match(hash100k, /^pbkdf2-sha256-v1\$100000\$/);
  assert.equal(await verifyPassword('test-password-123', hash100k, pepper), true);
  const old600k = hash100k.replace('$100000$', '$600000$');
  assert.equal(await verifyPassword('test-password-123', old600k, pepper), false);
  assert.equal(needsPasswordRehash(old600k), true);
});
