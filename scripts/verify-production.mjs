import { spawnSync } from "node:child_process";
import fs from "node:fs";
import {
  REQUIRED_TABLES,
  REQUIRED_COLUMNS,
  REQUIRED_INDEXES,
  REQUIRED_TRIGGERS,
  FORBIDDEN_RETIRED_TABLES,
} from "./production-schema-contract.mjs";

const root = process.cwd();
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const PROD_CONFIG = "wrangler.production.toml";
const TRANSIENT_RE = /fetch failed|timed out|timeout|connect(?:ion)? (?:reset|refused|closed)|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENETUNREACH|ENOTFOUND|network connectivity|\b429\b|rate limit/i;

function fail(code, detail = "") {
  const suffix = detail ? `:${String(detail).replace(/[\r\n]+/g, " ").slice(0, 700)}` : "";
  console.error(`[littlewins] PRODUCTION VERIFY BLOCKED — ${code}${suffix}`);
  process.exit(2);
}

if (!process.env.CLOUDFLARE_API_TOKEN?.trim()) {
  fail("CLOUDFLARE_API_TOKEN_MISSING", "remote read-only checks need CLOUDFLARE_API_TOKEN in this exact shell. After sudo su, run: read -rsp 'Cloudflare API token: ' CLOUDFLARE_API_TOKEN; printf '\\n'; export CLOUDFLARE_API_TOKEN; npm run verify:production. Never commit or paste the token.");
}

let config;
try {
  config = fs.readFileSync(`${root}/${PROD_CONFIG}`, "utf8");
} catch {
  fail("PRODUCTION_CONFIG_MISSING", PROD_CONFIG);
}
const databaseName = config.match(/database_name\s*=\s*"([^"]+)"/)?.[1];
const databaseId = config.match(/database_id\s*=\s*"([^"]+)"/)?.[1];
if (databaseName !== "littlewins-db") fail("PRODUCTION_DATABASE_NAME_INVALID", databaseName || "missing");
if (!databaseId || databaseId === "LOCAL_ONLY" || !/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(databaseId)) {
  fail("PRODUCTION_DATABASE_ID_INVALID", databaseId || "missing");
}
if (!/name\s*=\s*"littlewins"/.test(config)) fail("PRODUCTION_WORKER_NAME_INVALID");

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
const commandEnv = { ...process.env, CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN.trim() };
function run(args) {
  const result = spawnSync(npx, args, {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 12 * 1024 * 1024,
    shell: false,
    env: commandEnv,
  });
  if (result.error) throw new Error(`COMMAND_START_FAILED:${result.error.message}`);
  if (result.status !== 0) {
    const output = `${result.stderr || ""}\n${result.stdout || ""}`.trim();
    throw new Error(`WRANGLER_COMMAND_FAILED:${args.slice(1, 4).join(" ")}:${output.slice(0, 1200) || `exit=${result.status}`}`);
  }
  return result.stdout || "";
}
async function runRemoteRead(args, label, attempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try { return run(args); } catch (error) {
      lastError = error;
      const message = String(error?.message || error);
      if (!TRANSIENT_RE.test(message) || attempt === attempts) break;
      const waitMs = Math.min(5000, 500 * 2 ** (attempt - 1));
      console.warn(`[littlewins] ${label}: transient network failure; retry ${attempt}/${attempts - 1} in ${waitMs}ms.`);
      await sleep(waitMs);
    }
  }
  const rawMessage = String(lastError?.message || lastError);
  const safeMessage = process.env.CLOUDFLARE_API_TOKEN
    ? rawMessage.replaceAll(process.env.CLOUDFLARE_API_TOKEN, "[REDACTED_TOKEN]")
    : rawMessage;
  throw new Error(`${label.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_FAILED:${safeMessage.slice(0, 1800)}`);
}
function queryRows(output, label) {
  let parsed;
  try { parsed = JSON.parse(output); }
  catch { throw new Error(`${label}_INVALID_JSON_RESPONSE`); }
  const statements = Array.isArray(parsed) ? parsed : [parsed];
  if (!statements.length || statements.some((item) => item?.success === false)) throw new Error(`${label}_QUERY_FAILED`);
  return statements.flatMap((item) => Array.isArray(item?.results) ? item.results : []);
}
function expectSet(actual, required, label) {
  const found = new Set(actual);
  const missing = required.filter((value) => !found.has(value));
  if (missing.length) throw new Error(`${label}:${missing.join(",")}`);
}

try {
  const schemaOutput = await runRemoteRead([
    "wrangler", "d1", "execute", databaseName, "--remote", "--config", PROD_CONFIG, "--json",
    "--command=SELECT type, name, tbl_name FROM sqlite_master WHERE type IN ('table','index','trigger') ORDER BY type,name;",
  ], "production schema object verification");
  const schemaRows = queryRows(schemaOutput, "PRODUCTION_SCHEMA_OBJECTS");
  const tables = schemaRows.filter((row) => row.type === "table").map((row) => String(row.name));
  const indexes = schemaRows.filter((row) => row.type === "index").map((row) => String(row.name));
  const triggers = schemaRows.filter((row) => row.type === "trigger").map((row) => String(row.name));
  expectSet(tables, REQUIRED_TABLES, "PRODUCTION_SCHEMA_TABLES_MISSING");
  const retired = FORBIDDEN_RETIRED_TABLES.filter((name) => tables.includes(name));
  if (retired.length) throw new Error(`PRODUCTION_SCHEMA_RETIRED_TABLES_PRESENT:${retired.join(",")}`);
  expectSet(indexes, REQUIRED_INDEXES, "PRODUCTION_SCHEMA_INDEXES_MISSING");
  expectSet(triggers, REQUIRED_TRIGGERS, "PRODUCTION_SCHEMA_TRIGGERS_MISSING");

  let migrationHistoryState = "absent";
  if (tables.includes("d1_migrations")) {
    const historyOutput = await runRemoteRead([
      "wrangler", "d1", "execute", databaseName, "--remote", "--config", PROD_CONFIG, "--json",
      "--command=SELECT name FROM d1_migrations ORDER BY name;",
    ], "production migration history table verification");
    const historyRows = queryRows(historyOutput, "PRODUCTION_MIGRATION_HISTORY");
    migrationHistoryState = historyRows.length === 0 ? "empty" : "nonempty";
  }

  // Keep each remote column inspection to one table. D1 rejects the previous
  // combined pragma_table_info UNION at the compound-SELECT limit.
  const columnRows = [];
  for (const table of Object.keys(REQUIRED_COLUMNS)) {
    const columnsOutput = await runRemoteRead([
      "wrangler", "d1", "execute", databaseName, "--remote", "--config", PROD_CONFIG, "--json",
      `--command=SELECT '${table}' AS table_name, name AS column_name FROM pragma_table_info('${table}') ORDER BY name;`,
    ], `production column contract verification ${table}`);
    columnRows.push(...queryRows(columnsOutput, `PRODUCTION_SCHEMA_COLUMNS_${table}`));
  }
  for (const [table, required] of Object.entries(REQUIRED_COLUMNS)) {
    expectSet(columnRows.filter((row) => row.table_name === table).map((row) => String(row.column_name)), required, `PRODUCTION_SCHEMA_COLUMNS_MISSING_${table}`);
  }
  console.log("[littlewins] Production D1 final schema verification: PASS — tables, columns, indexes, triggers, and retired tables checked.");

  const dataOutput = await runRemoteRead([
    "wrangler", "d1", "execute", databaseName, "--remote", "--config", PROD_CONFIG, "--json",
    "--command=SELECT 'legacy_report_assessments' AS check_name, COUNT(*) AS violations FROM reports WHERE score IS NOT NULL OR rating_understanding IS NOT NULL OR rating_activity IS NOT NULL OR rating_discipline IS NOT NULL OR rating_communication IS NOT NULL UNION ALL SELECT 'materials_without_activity' AS check_name, COUNT(*) AS violations FROM report_materials m WHERE m.activity_id IS NULL AND EXISTS (SELECT 1 FROM report_activities a WHERE a.report_id = m.report_id) UNION ALL SELECT 'materials_cross_report_activity' AS check_name, COUNT(*) AS violations FROM report_materials m LEFT JOIN report_activities a ON a.id = m.activity_id AND a.report_id = m.report_id WHERE m.activity_id IS NOT NULL AND a.id IS NULL UNION ALL SELECT 'reports_missing_search_projection' AS check_name, COUNT(*) AS violations FROM reports r WHERE NOT EXISTS (SELECT 1 FROM reports_search s WHERE CAST(s.report_id AS INTEGER) = r.id);",
  ], "production data-state verification");
  const dataRows = queryRows(dataOutput, "PRODUCTION_DATA_STATE");
  const nonZero = dataRows.filter((row) => Number(row.violations) !== 0);
  const expectedChecks = ["legacy_report_assessments", "materials_without_activity", "materials_cross_report_activity", "reports_missing_search_projection"];
  expectSet(dataRows.map((row) => String(row.check_name)), expectedChecks, "PRODUCTION_DATA_CHECKS_MISSING");
  if (nonZero.length) {
    const details = nonZero.map((row) => `${row.check_name}=${row.violations}`).join(",");
    throw new Error(`PRODUCTION_DATA_STATE_CONTRACT_FAILED:${details}`);
  }
  console.log("[littlewins] Production D1 assessment/search data-state contract: PASS — no legacy parent assessments, orphaned activity links, or missing search projections.");

  const adminOutput = await runRemoteRead([
    "wrangler", "d1", "execute", databaseName, "--remote", "--config", PROD_CONFIG, "--json",
    "--command=SELECT username, role, is_active FROM users WHERE role='admin' AND is_active=1 ORDER BY id;",
  ], "production active-admin verification");
  const adminRows = queryRows(adminOutput, "PRODUCTION_ADMIN");
  const hasActiveAdmin = adminRows.some((row) => String(row?.role ?? "").toLowerCase() === "admin" && Number(row?.is_active) === 1 && String(row?.username ?? "").trim().length > 0);
  if (!hasActiveAdmin) throw new Error("PRODUCTION_ACTIVE_ADMIN_MISSING");
  console.log("[littlewins] Production active-admin verification: PASS");
  console.log(`[littlewins] PRODUCTION_MIGRATION_HISTORY:${migrationHistoryState}`);
  console.log("[littlewins] PRODUCTION_FINAL_SCHEMA_DATA_CONTRACT:PASS");
} catch (error) {
  fail("REMOTE_CHECK_FAILED", error instanceof Error ? error.message : String(error));
}
