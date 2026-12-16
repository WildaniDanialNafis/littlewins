import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  TARGET_INDEX,
  TARGET_TABLE,
  TARGET_COLUMN,
  REQUIRED_DATA_CHECKS,
  classifyIndexRepairPreflight,
  indexColumnMatches,
} from "./production-index-repair-contract.mjs";
import { captureProductionD1RecoveryPoint } from "./production-d1-recovery-point.mjs";
import {
  REQUIRED_TABLES,
  REQUIRED_COLUMNS,
  REQUIRED_INDEXES,
  REQUIRED_TRIGGERS,
  FORBIDDEN_RETIRED_TABLES,
} from "./production-schema-contract.mjs";

const root = process.cwd();
const configFile = "wrangler.production.toml";
const confirmationName = "LITTLEWINS_CONFIRM_PRODUCTION_INDEX_REPAIR";
const confirmationValue = TARGET_INDEX;
const token = String(process.env.CLOUDFLARE_API_TOKEN || "").trim();

function abort(code, detail = "") {
  const suffix = detail ? `:${String(detail).replace(/[\r\n]+/g, " ").slice(0, 700)}` : "";
  throw new Error(`${code}${suffix}`);
}

function readConfig() {
  let config;
  try { config = fs.readFileSync(path.join(root, configFile), "utf8"); }
  catch { abort("PRODUCTION_CONFIG_MISSING", configFile); }
  const name = config.match(/database_name\s*=\s*"([^"]+)"/)?.[1];
  const id = config.match(/database_id\s*=\s*"([^"]+)"/)?.[1];
  const worker = config.match(/^name\s*=\s*"([^"]+)"/m)?.[1];
  if (name !== "littlewins-db") abort("PRODUCTION_DATABASE_NAME_INVALID", name || "missing");
  if (!id || id === "LOCAL_ONLY" || !/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(id)) {
    abort("PRODUCTION_DATABASE_ID_INVALID", id || "missing");
  }
  if (worker !== "littlewins") abort("PRODUCTION_WORKER_NAME_INVALID", worker || "missing");
}

function runWrangler(args, label) {
  const command = process.platform === "win32" ? "npx.cmd" : "npx";
  try {
    return execFileSync(command, ["wrangler", ...args], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 24 * 1024 * 1024,
      env: { ...process.env, CLOUDFLARE_API_TOKEN: token },
      windowsHide: true,
    });
  } catch (error) {
    const raw = String(error?.stderr || error?.stdout || error?.message || error);
    const safe = token ? raw.replaceAll(token, "[REDACTED_TOKEN]") : raw;
    abort(`${label}_FAILED`, safe.slice(0, 1400));
  }
}

function rowsFrom(output, label) {
  let parsed;
  try { parsed = JSON.parse(output); }
  catch { abort(`${label}_INVALID_JSON`); }
  const statements = Array.isArray(parsed) ? parsed : [parsed];
  if (!statements.length || statements.some((row) => row?.success === false)) abort(`${label}_QUERY_FAILED`);
  return statements.flatMap((statement) => Array.isArray(statement?.results) ? statement.results : []);
}

function query(sql, label) {
  const output = runWrangler([
    "d1", "execute", "littlewins-db", "--remote", "--config", configFile, "--json", `--command=${sql}`,
  ], label);
  return rowsFrom(output, label);
}

function expectSet(actual, required, label) {
  const found = new Set(actual);
  const missing = required.filter((value) => !found.has(value));
  if (missing.length) abort(label, missing.join(","));
}

function assertIndexDefinition(rows) {
  if (rows.length !== 1 || String(rows[0]?.name ?? "") !== TARGET_INDEX) {
    abort("PRODUCTION_INDEX_REPAIR_POSTCHECK_INDEX_MISSING", TARGET_INDEX);
  }
  const columns = query(`SELECT seqno, name FROM pragma_index_info('${TARGET_INDEX}') ORDER BY seqno;`, "index definition verification");
  if (!indexColumnMatches(columns)) abort("PRODUCTION_INDEX_REPAIR_POSTCHECK_INDEX_COLUMN_MISMATCH", JSON.stringify(columns));
}

async function main() {
  if (!token) abort("CLOUDFLARE_API_TOKEN_MISSING", "export token in this shell before running the production index repair");
  readConfig();

  const schemaRows = query(
    "SELECT type, name, tbl_name, sql FROM sqlite_master WHERE type IN ('table','index','trigger') ORDER BY type,name;",
    "production final schema precheck",
  );
  const tables = schemaRows.filter((row) => row.type === "table").map((row) => String(row.name));
  const allIndexes = schemaRows.filter((row) => row.type === "index").map((row) => String(row.name));
  const triggers = schemaRows.filter((row) => row.type === "trigger").map((row) => String(row.name));
  expectSet(tables, REQUIRED_TABLES, "PRODUCTION_INDEX_REPAIR_REQUIRED_TABLES_MISSING");
  const retired = FORBIDDEN_RETIRED_TABLES.filter((name) => tables.includes(name));
  if (retired.length) abort("PRODUCTION_INDEX_REPAIR_RETIRED_TABLES_PRESENT", retired.join(","));
  expectSet(allIndexes, REQUIRED_INDEXES.filter((name) => name !== TARGET_INDEX), "PRODUCTION_INDEX_REPAIR_OTHER_INDEXES_MISSING");
  expectSet(triggers, REQUIRED_TRIGGERS, "PRODUCTION_INDEX_REPAIR_REQUIRED_TRIGGERS_MISSING");

  // Cloudflare D1 rejects the combined pragma_table_info UNION query at its
  // compound-SELECT limit. Read each trusted schema-contract table separately;
  // these calls are read-only and keep every SQL statement small and bounded.
  const columnsOutput = [];
  for (const table of Object.keys(REQUIRED_COLUMNS)) {
    const tableColumns = query(
      `SELECT '${table}' AS table_name, name AS column_name FROM pragma_table_info('${table}') ORDER BY name;`,
      `production final column precheck ${table}`,
    );
    columnsOutput.push(...tableColumns);
  }
  for (const [table, required] of Object.entries(REQUIRED_COLUMNS)) {
    expectSet(
      columnsOutput.filter((row) => row.table_name === table).map((row) => String(row.column_name)),
      required,
      `PRODUCTION_INDEX_REPAIR_REQUIRED_COLUMNS_MISSING_${table}`,
    );
  }

  const indexRows = schemaRows.filter((row) => row.type === "index" && String(row.name) === TARGET_INDEX);
  const columnRows = columnsOutput
    .filter((row) => row.table_name === TARGET_TABLE && row.column_name === TARGET_COLUMN)
    .map((row) => ({ name: row.column_name }));
  const dataRows = query(
    "SELECT 'legacy_report_assessments' AS check_name, COUNT(*) AS violations FROM reports WHERE score IS NOT NULL OR rating_understanding IS NOT NULL OR rating_activity IS NOT NULL OR rating_discipline IS NOT NULL OR rating_communication IS NOT NULL UNION ALL SELECT 'materials_without_activity' AS check_name, COUNT(*) AS violations FROM report_materials m WHERE m.activity_id IS NULL AND EXISTS (SELECT 1 FROM report_activities a WHERE a.report_id = m.report_id) UNION ALL SELECT 'materials_cross_report_activity' AS check_name, COUNT(*) AS violations FROM report_materials m LEFT JOIN report_activities a ON a.id = m.activity_id AND a.report_id = m.report_id WHERE m.activity_id IS NOT NULL AND a.id IS NULL UNION ALL SELECT 'reports_missing_search_projection' AS check_name, COUNT(*) AS violations FROM reports r WHERE NOT EXISTS (SELECT 1 FROM reports_search s WHERE CAST(s.report_id AS INTEGER) = r.id);",
    "migration 0012 final data-state precheck",
  );
  const adminRows = query(
    "SELECT username, role, is_active FROM users WHERE role='admin' AND is_active=1 ORDER BY id;",
    "production active-admin precheck",
  );
  const hasActiveAdmin = adminRows.some((row) => String(row?.role ?? "").toLowerCase() === "admin" && Number(row?.is_active) === 1 && String(row?.username ?? "").trim().length > 0);
  if (!hasActiveAdmin) abort("PRODUCTION_INDEX_REPAIR_ACTIVE_ADMIN_MISSING");

  const preflight = classifyIndexRepairPreflight({ indexRows, columnRows, dataRows });
  if (preflight.state === "already-present") {
    assertIndexDefinition(indexRows);
    console.log(`[littlewins] Production index repair: NO-OP — ${TARGET_INDEX} already exists with the expected column.`);
    return;
  }
  if (preflight.state !== "repair-required") abort("PRODUCTION_INDEX_REPAIR_UNEXPECTED_STATE", preflight.state);
  console.log(`[littlewins] Production index repair precheck: PASS — all required tables, columns, other indexes, triggers, active admin, and ${REQUIRED_DATA_CHECKS.length} final data invariants verified.`);

  if (process.env[confirmationName] !== confirmationValue) {
    abort("PRODUCTION_INDEX_REPAIR_EXPLICIT_CONFIRMATION_REQUIRED", `${confirmationName}=${confirmationValue} must be set to authorize the one-index DDL after review`);
  }

  try {
    captureProductionD1RecoveryPoint({
      runWrangler,
      databaseName: "littlewins-db",
      configFile,
      artifactPrefix: `littlewins-db-before-${TARGET_INDEX}`,
      label: "production activity index repair",
    });
  } catch (error) {
    abort("PRODUCTION_INDEX_REPAIR_RECOVERY_POINT_FAILED", error instanceof Error ? error.message : String(error));
  }

  runWrangler([
    "d1", "execute", "littlewins-db", "--remote", "--config", configFile,
    `--command=CREATE INDEX IF NOT EXISTS ${TARGET_INDEX} ON ${TARGET_TABLE}(${TARGET_COLUMN});`,
  ], "production one-index repair");

  const repairedRows = query(
    `SELECT name, sql FROM sqlite_master WHERE type='index' AND name='${TARGET_INDEX}';`,
    "target index postcheck",
  );
  assertIndexDefinition(repairedRows);
  console.log(`[littlewins] Production index repair: PASS — created only ${TARGET_INDEX} on ${TARGET_TABLE}(${TARGET_COLUMN}).`);
  console.log("[littlewins] No row data, migration ledger, users, or secrets were written by this repair.");
  console.log("[littlewins] Next: run npm run verify:production; only then rerun npm run deploy:production.");
}

main().catch((error) => {
  console.error(`[littlewins] Production index repair blocked: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
