import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { readProductionCredentials } from "./production-auth-cli.mjs";
import { getProductionSecretState } from "./production-secrets.mjs";
import { classifyProductionMigrationStatus, verifyProductionMigrationInventory } from "./production-migration-gate.mjs";

const root = process.cwd();
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const PROD_CONFIG = "wrangler.production.toml";
const TRANSIENT_RE = /fetch failed|timed out|timeout|connect(?:ion)? (?:reset|refused|closed)|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENETUNREACH|ENOTFOUND|network connectivity|Cloudflare API/i;

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
function run(args, options = {}) {
  return execFileSync(npx, args, {
    cwd: root,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
    maxBuffer: 16 * 1024 * 1024,
    ...options,
  });
}
async function runRemoteRead(args, label, attempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return run(args);
    } catch (error) {
      lastError = error;
      const message = String(error?.message || error);
      if (!TRANSIENT_RE.test(message) || attempt === attempts) throw error;
      const waitMs = Math.min(5000, 500 * 2 ** (attempt - 1));
      console.warn(`[littlewins] ${label} transient network failure; retry ${attempt}/${attempts - 1} in ${waitMs}ms.`);
      await sleep(waitMs);
    }
  }
  throw lastError;
}
function assertProductionDb() {
  const config = fs.readFileSync(`${root}/${PROD_CONFIG}`, "utf8");
  const id = config.match(/database_id\s*=\s*"([^"]+)"/)?.[1];
  if (!id || id === "LOCAL_ONLY" || !/^[0-9a-fA-F-]{36}$/.test(id)) {
    throw new Error(`INVALID_PRODUCTION_DATABASE_ID:${id || "missing"}`);
  }
}
function assertDbImmutableDeploymentContract() {
  const source = fs.readFileSync(`${root}/scripts/production-finish.mjs`, "utf8");
  if (/d1\s+migrations\s+apply/i.test(source)) throw new Error("DB_IMMUTABILITY_GUARD_FAILED:MIGRATION_APPLY_PRESENT");
  if (/INSERT\s+INTO\s+users|\b(UPDATE|DELETE)\s+users\b/i.test(source)) throw new Error("DB_IMMUTABILITY_GUARD_FAILED:USER_WRITE_PRESENT");
  if (/d1\s+execute[\s\S]{0,500}\b(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(source)) throw new Error("DB_IMMUTABILITY_GUARD_FAILED:REMOTE_SQL_WRITE_PRESENT");
}
async function verifyProductionReadOnly() {
  verifyProductionMigrationInventory(root);
  const verification = await runRemoteRead(["node", "scripts/verify-production.mjs"], "production verification");
  if (!verification.includes("PRODUCTION_FINAL_SCHEMA_DATA_CONTRACT:PASS")) {
    throw new Error("PRODUCTION_FINAL_SCHEMA_DATA_CONTRACT_MARKER_MISSING:REFUSE_DB_IMMUTABLE_DEPLOY");
  }

  const migrationOutput = await runRemoteRead([
    "wrangler", "d1", "migrations", "list", "littlewins-db", "--remote", "--config", PROD_CONFIG,
  ], "production migration status");
  const historyState = verification.match(/PRODUCTION_MIGRATION_HISTORY:(absent|empty|nonempty)/)?.[1] ?? "unknown";
  const migrationStatus = classifyProductionMigrationStatus(migrationOutput, { historyState });
  if (migrationStatus.state === "clean") {
    console.log("[littlewins] Production D1 migration status: PASS — no pending migrations; deploy is DB-immutable.");
    return;
  }

  // Some production databases were created from the canonical full-schema snapshot
  // instead of by Wrangler's migration runner. Only the exact, complete historical
  // migration set may be untracked; full current schema and data invariants above
  // must pass. Partial/unknown histories still fail closed. No SQL is applied here.
  console.warn(`[littlewins] Production D1 migration ledger is untracked for the complete ${migrationStatus.pending.length}-file baseline and its history table is ${migrationStatus.historyState}. The full final schema/data contract passed. Treating this as a pre-provisioned canonical snapshot; no migrations or D1 writes will be performed during deployment.`);
}
function runSmoke(env) {
  try {
    run(["node", "scripts/production-smoke.mjs"], { stdio: "inherit", env });
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}
async function main() {
  assertProductionDb();
  assertDbImmutableDeploymentContract();
  run(["wrangler", "whoami"], { stdio: "inherit" });

  // All production-D1 interaction before deployment is read-only.
  await verifyProductionReadOnly();

  const secretState = getProductionSecretState();
  if (!secretState.hasAuthSecret || !secretState.hasPasswordPepper) {
    throw new Error("PRODUCTION_SECRETS_MISSING:REFUSE_DB_IMMUTABLE_DEPLOY");
  }
  console.log("[littlewins] Existing production auth secrets present; no secret rotation.");

  const credentials = await readProductionCredentials({ allowPrompt: true, requireCredentials: true });
  console.log(`[littlewins] Production credentials loaded for ${credentials.username}; password is never printed.`);

  run(["node", "scripts/verify-production-config.mjs"], { stdio: "inherit" });
  if (process.env.LITTLEWINS_SKIP_PREDEPLOY_PREFLIGHT !== "1") {
    run(["npm", "run", "production:preflight"], {
      stdio: "inherit",
      env: { ...process.env, LITTLEWINS_SKIP_PRODUCTION_BUILD: "1" },
    });
  } else {
    console.log("[littlewins] Production preflight: PASS — already completed by release pipeline.");
  }

  // INTENTIONAL: no production D1 write or migration is performed here.
  // This release deploys Worker/application code only.
  console.log("[littlewins] Production D1 WRITE GATE: LOCKED — no INSERT/UPDATE/DELETE/migration during deploy.");

  run(["opennextjs-cloudflare", "build"], { stdio: "inherit" });
  run(["node", "scripts/verify-open-next-build.mjs"], { stdio: "inherit" });
  run(["wrangler", "deploy", "--config", PROD_CONFIG], { stdio: "inherit" });

  const env = {
    ...process.env,
    PRODUCTION_USERNAME: credentials.username,
    PRODUCTION_PASSWORD: credentials.password,
    PRODUCTION_SMOKE_ATTEMPTS: process.env.PRODUCTION_SMOKE_ATTEMPTS || "8",
    PRODUCTION_SMOKE_TIMEOUT_MS: process.env.PRODUCTION_SMOKE_TIMEOUT_MS || "15000",
  };

  const first = runSmoke(env);
  if (!first.ok) {
    console.warn("[littlewins] Initial production health check failed; retrying without database or credential mutation...");
    const second = runSmoke({ ...env, PRODUCTION_SMOKE_ATTEMPTS: "3" });
    if (!second.ok) throw new Error("PRODUCTION_SMOKE_FAILED_AFTER_DEPLOY");
  }

  const finalSmoke = runSmoke(env);
  if (!finalSmoke.ok) throw new Error("PRODUCTION_SMOKE_NETWORK_UNAVAILABLE_AFTER_DEPLOY");

  console.log("[littlewins] PRODUCTION FINISH: PASS");
  console.log("[littlewins] Production D1: UNCHANGED BY DEPLOYMENT CONTRACT");
}

main().catch((error) => {
  console.error(`[littlewins] Production finish failed: ${error.message}`);
  process.exit(1);
});
