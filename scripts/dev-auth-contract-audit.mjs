import fs from "node:fs";
import { verifyPassword } from "./auth-crypto.mjs";

const root = process.cwd();
const ensureLocal = fs.readFileSync(`${root}/scripts/ensure-local-d1.mjs`, "utf8");
const seed = fs.readFileSync(`${root}/db/seed.sql`, "utf8");

const expectedHash = "pbkdf2-sha256-v1$100000$00112233445566778899aabbccddeeff$8dba2f07a325ceedd0e3916c1e1d3f68d9e60e52509d649dd927beaeede44cb3";

if (!ensureLocal.includes("DEMO_PASSWORD_HASH")) throw new Error("LOCAL_AUTH_PASSWORD_GUARD_MISSING");
if (!ensureLocal.includes("hasDemoCredentials")) throw new Error("LOCAL_AUTH_CREDENTIAL_CHECK_MISSING");
if (!seed.includes("'wildani'") || !seed.includes("'laila'") || !seed.includes("'azka'")) throw new Error("DEMO_USERS_MISSING");
if (!seed.includes(expectedHash)) throw new Error("DEMO_PASSWORD_HASH_MISSING");
if (!seed.includes("ON CONFLICT(username) DO UPDATE")) throw new Error("DEMO_SEED_NOT_IDEMPOTENT");
if (!seed.includes("INSERT OR IGNORE INTO classes")) throw new Error("CLASS_SEED_NOT_IDEMPOTENT");
if (!seed.includes("INSERT OR IGNORE INTO programs")) throw new Error("PROGRAM_SEED_NOT_IDEMPOTENT");
if (!seed.includes("WHERE NOT EXISTS (")) throw new Error("REPORT_SEED_NOT_IDEMPOTENT");
if (!seed.includes("WHEN users.password_hash != excluded.password_hash")) throw new Error("SESSION_VERSION_MUST_BE_CONDITIONAL");
if (!await verifyPassword("password", expectedHash)) throw new Error("DEMO_PASSWORD_HASH_INVALID");
if (await verifyPassword("wrong-password", expectedHash)) throw new Error("DEMO_PASSWORD_NEGATIVE_TEST_FAILED");

console.log("[littlewins] Dev auth contract audit: PASS");
