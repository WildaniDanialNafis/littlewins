import test from 'node:test';
import assert from 'node:assert/strict';
import { pbkdf2 as nodePbkdf2 } from 'node:crypto';

const PASSWORD = 'password';
const PEPPER = 'littlewins-local-password-pepper-change-before-production';
const SALT = Buffer.from('00112233445566778899aabbccddeeff', 'hex');
const EXPECTED = Buffer.from('8dba2f07a325ceedd0e3916c1e1d3f68d9e60e52509d649dd927beaeede44cb3', 'hex');
const ITERATIONS = 100_000;

function derive() {
  const material = Buffer.from(`littlewins-password-v2\0${PEPPER}\0${PASSWORD}`);
  return new Promise((resolve, reject) => {
    nodePbkdf2(material, SALT, ITERATIONS, 32, 'sha256', (error, derived) => {
      if (error) reject(error);
      else resolve(derived);
    });
  });
}

test('Cloudflare-compatible PBKDF2 verifies the 100000-iteration production-compatible hash', async () => {
  const derived = await derive();
  assert.equal(derived.equals(EXPECTED), true);
});
