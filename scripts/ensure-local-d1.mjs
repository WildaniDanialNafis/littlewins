import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { DEV_DEMO_USERS, DEV_PASSWORD_HASH } from "./dev-auth-config.mjs";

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

function hasRequiredSchema() {
  try {
    const output = run([
      "wrangler",
      "d1",
      "execute",
      "littlewins-db",
      "--local",
      "--command=SELECT CASE WHEN (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name IN ('users','classes','programs','reports','report_materials','report_activities','report_photos','auth_rate_limits')) >= 8 AND (SELECT COUNT(*) FROM pragma_table_info('report_activities') WHERE name IN ('score','rating_understanding','rating_activity','rating_discipline','rating_communication')) >= 5 AND (SELECT COUNT(*) FROM pragma_table_info('report_materials') WHERE name IN ('activity_id')) >= 1 THEN 'OK' ELSE 'FAIL' END AS status;",
    ]);
    return /\bOK\b/.test(output);
  } catch {
    return false;
  }
}

const DEMO_PASSWORD_HASH = DEV_PASSWORD_HASH;

function hasDemoCredentials() {
  try {
    const conditions = Object.entries(DEV_DEMO_USERS).map(([username, role]) =>
      `(SELECT COUNT(*) FROM users WHERE username = '${username}' AND password_hash = '${DEMO_PASSWORD_HASH}' AND role = '${role}' AND is_active = 1) = 1`
    ).join(" AND ");
    const output = run([
      "wrangler",
      "d1",
      "execute",
      "littlewins-db",
      "--local",
      `--command=SELECT CASE WHEN ${conditions} THEN 'OK' ELSE 'FAIL' END AS status;`,
    ]);
    return /\bOK\b/.test(output);
  } catch {
    return false;
  }
}

if (!hasRequiredSchema()) {
  process.stdout.write("[littlewins] D1 local schema missing/incomplete; resetting local database and applying canonical schema...\n");
  rmSync(resolveLocalD1State(), { recursive: true, force: true });
  run(["wrangler", "d1", "execute", "littlewins-db", "--local", "--file=db/schema.sql"], { stdio: "inherit" });
}

if (!hasRequiredSchema()) {
  console.error("[littlewins] D1 local schema is still incomplete after migration.");
  process.exit(1);
}

if (!hasDemoCredentials()) {
  process.stdout.write("[littlewins] Demo login accounts missing; applying local seed...\n");
  run(["node", "scripts/run-local-seed.mjs"], { stdio: "inherit" });
}

if (!hasDemoCredentials()) {
  console.error("[littlewins] Local demo login accounts are missing after seed.");
  process.exit(1);
}

console.log("[littlewins] D1 local schema + demo auth ready.");

function resolveLocalD1State() {
  return root + "/.wrangler/state/v3/d1";
}
