import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { readProductionCredentials, productionUrl } from "./production-auth-cli.mjs";

const root = process.cwd();
const configPath = "wrangler.production.toml";
const databaseName = "littlewins-db";
const databaseId = "02825d94-337c-41a0-8091-9a278f4ea3c2";
const MIN_PASSWORD_LENGTH = 4;
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const localWrangler = process.platform === "win32" ? "node_modules/.bin/wrangler.cmd" : "node_modules/.bin/wrangler";

function fail(message, cause) {
  const error = new Error(message);
  if (cause) error.cause = cause;
  throw error;
}

function wranglerBin() {
  return fs.existsSync(`${root}/${localWrangler}`) ? `${root}/${localWrangler}` : npx;
}

function runWrangler(args, options = {}) {
  try {
    return execFileSync(wranglerBin(), args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
      maxBuffer: 8 * 1024 * 1024,
      timeout: 120_000,
      ...options,
    });
  } catch (error) {
    fail(`WRANGLER_COMMAND_FAILED:${args.join(" ")}`, error);
  }
}

function sqlQuote(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function assertTarget() {
  const config = fs.readFileSync(`${root}/${configPath}`, "utf8");
  const name = config.match(/database_name\s*=\s*"([^"]+)"/)?.[1];
  const id = config.match(/database_id\s*=\s*"([^"]+)"/)?.[1];
  if (name !== databaseName || id !== databaseId) {
    fail(`PRODUCTION_DB_TARGET_MISMATCH:name=${name || "missing"},id=${id || "missing"}`);
  }
}

function executeJson(sql) {
  const output = runWrangler([
    "d1", "execute", databaseName, "--remote", "--yes", "--config", configPath,
    "--command", sql, "--json",
  ]);
  try {
    return JSON.parse(output);
  } catch (error) {
    fail("PRODUCTION_DB_JSON_PARSE_FAILED", error);
  }
}

function firstResult(json) {
  const results = Array.isArray(json) ? json : Array.isArray(json?.results) ? json.results : [];
  for (const entry of results) {
    if (Array.isArray(entry?.results) && entry.results.length) return entry.results[0];
    if (Array.isArray(entry) && entry.length) return entry[0];
  }
  return null;
}

async function main() {
  assertTarget();
  const credentials = await readProductionCredentials({ allowPrompt: true, requireCredentials: true });
  if (credentials.password.length < MIN_PASSWORD_LENGTH) fail("PRODUCTION_PASSWORD_TOO_SHORT");

  const sql = `SELECT id, username, role, is_active FROM users WHERE username = ${sqlQuote(credentials.username)} LIMIT 1;`;
  const user = firstResult(executeJson(sql));
  if (!user) fail(`PRODUCTION_ADMIN_NOT_FOUND:${credentials.username}`);
  if (String(user.role) !== "admin" || Number(user.is_active) !== 1) {
    fail(`PRODUCTION_USER_NOT_ACTIVE_ADMIN:${credentials.username}`);
  }

  // Use the app's supported legacy SHA-256 format as a temporary bridge.
  // On the next successful login, app/api/auth/login upgrades it to the
  // Cloudflare-compatible PBKDF2-SHA256 production format.
  const legacyHash = sha256(credentials.password);
  const now = new Date().toISOString();
  const update = `UPDATE users SET password_hash = ${sqlQuote(legacyHash)}, updated_at = ${sqlQuote(now)} WHERE id = ${Number(user.id)} AND username = ${sqlQuote(credentials.username)} AND role = 'admin' AND is_active = 1;`;
  const clearRateLimits = `DELETE FROM auth_rate_limits WHERE key IN (${sqlQuote(`login:user:${credentials.username}`)}, ${sqlQuote('login:ip:unknown')});`;
  runWrangler([
    "d1", "execute", databaseName, "--remote", "--yes", "--config", configPath,
    "--command", `${update}\n${clearRateLimits}`,
  ], { stdio: "inherit" });

  console.log(`[littlewins] Production admin password hash repaired for: ${credentials.username}`);
  console.log("[littlewins] Legacy hash bridge installed; successful login will transparently upgrade to HMAC-SHA256 with the production pepper.");

  let lastStatus = 0;
  let lastBody = "";
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const response = await fetch(`${productionUrl()}/api/auth/login`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-request-id": `rescue-admin-repair-${Date.now()}-${attempt}`,
      },
      body: JSON.stringify(credentials),
    });
    lastStatus = response.status;
    lastBody = await response.text();
    if (response.ok) {
      console.log("[littlewins] PRODUCTION_ADMIN_LOGIN_REPAIR: PASS");
      return;
    }
    if (response.status !== 429 || attempt === 3) break;
    runWrangler([
      "d1", "execute", databaseName, "--remote", "--yes", "--config", configPath,
      "--command", clearRateLimits,
    ], { stdio: "inherit" });
    await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
  }
  fail(`PRODUCTION_ADMIN_LOGIN_REPAIR_FAILED:${lastStatus}:${lastBody.slice(0, 500)}`);
}

main().catch((error) => {
  console.error(`[littlewins] ${error.message}`);
  process.exit(1);
});
