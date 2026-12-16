import { execFileSync } from "node:child_process";
import { verifyPassword } from "./auth-crypto.mjs";
import { DEV_DEMO_USERS, DEV_PASSWORD, DEV_PASSWORD_HASH } from "./dev-auth-config.mjs";

const root = process.cwd();
const command = process.platform === "win32" ? "npx.cmd" : "npx";

function run(args, options = {}) {
  return execFileSync(command, args, {
    cwd: root,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
    ...options,
  });
}

function applySeed() {
  run(["wrangler", "d1", "execute", "littlewins-db", "--local", "--file=db/schema.sql"], { stdio: "ignore" });
  run(["wrangler", "d1", "execute", "littlewins-db", "--local", "--file=db/seed.sql"], { stdio: "ignore" });
}

function readDemoUsers() {
  const output = run([
    "wrangler",
    "d1",
    "execute",
    "littlewins-db",
    "--local",
    "--command=SELECT username, role, password_hash, is_active FROM users WHERE username IN ('wildani','laila','azka') ORDER BY username;",
    "--json",
  ]);

  const payload = JSON.parse(output);
  const rows = payload?.[0]?.results ?? payload?.results ?? [];
  return new Map(rows.map((row) => [row.username, row]));
}

function assertDemoState() {
  const users = readDemoUsers();

  for (const [username, role] of Object.entries(DEV_DEMO_USERS)) {
    const user = users.get(username);
    if (!user) throw new Error(`DEMO_USER_MISSING:${username}`);
    if (user.role !== role) throw new Error(`DEMO_ROLE_INVALID:${username}`);
    if (String(user.password_hash) !== DEV_PASSWORD_HASH) throw new Error(`DEMO_HASH_INVALID:${username}`);
    if (Number(user.is_active) !== 1) throw new Error(`DEMO_INACTIVE:${username}`);
  }
}

if (process.env.LITTLEWINS_TEST_DB_READY !== "1") {
  applySeed();
}
assertDemoState();

// Idempotency is explicitly tested by test:local-seed-idempotency.
// Do not repeat seed work during the shared full gate.
if (process.env.LITTLEWINS_TEST_DB_IDEMPOTENCY_AUDIT === "1") {
  applySeed();
  assertDemoState();
}

if (!await verifyPassword(DEV_PASSWORD, DEV_PASSWORD_HASH)) throw new Error("DEMO_HASH_RUNTIME_VERIFY_FAILED");
console.log("[littlewins] Local auth bootstrap audit: PASS");
