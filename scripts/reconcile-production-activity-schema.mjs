import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  REQUIRED_TABLES,
  REQUIRED_COLUMNS,
  REQUIRED_INDEXES,
  REQUIRED_TRIGGERS,
  FORBIDDEN_RETIRED_TABLES,
} from "./production-schema-contract.mjs";
import { verifyProductionMigrationInventory } from "./production-migration-gate.mjs";
import { captureProductionD1RecoveryPoint } from "./production-d1-recovery-point.mjs";
import {
  TARGET_INDEX,
  ACTIVITY_MIGRATION_COLUMN_DEFINITIONS,
  classifyActivitySchemaReconciliation,
  validateMissingActivityColumns,
  preflightAssessmentSafety,
  assessmentTransferViolations,
} from "./production-activity-schema-reconcile-contract.mjs";

const root = process.cwd();
const configFile = "wrangler.production.toml";
const confirmationName = "LITTLEWINS_CONFIRM_PRODUCTION_ACTIVITY_SCHEMA_RECONCILIATION";
const confirmationValue = "0011+0012+0013";
const token = String(process.env.CLOUDFLARE_API_TOKEN || "").trim();
const npx = process.platform === "win32" ? "npx.cmd" : "npx";

function abort(code, detail = "") {
  const suffix = detail ? `:${String(detail).replace(/[\r\n]+/g, " ").slice(0, 900)}` : "";
  throw new Error(`${code}${suffix}`);
}

function redacted(value) {
  const text = String(value ?? "");
  return token ? text.replaceAll(token, "[REDACTED_TOKEN]") : text;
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

function runWrangler(args, label, { input = "ignore", maxBuffer = 24 * 1024 * 1024 } = {}) {
  try {
    return execFileSync(npx, ["wrangler", ...args], {
      cwd: root,
      encoding: "utf8",
      stdio: [input, "pipe", "pipe"],
      maxBuffer,
      env: { ...process.env, CLOUDFLARE_API_TOKEN: token },
      windowsHide: true,
    });
  } catch (error) {
    const raw = error?.stderr || error?.stdout || error?.message || error;
    abort(`${label}_FAILED`, redacted(raw).slice(0, 1600));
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
  return rowsFrom(runWrangler([
    "d1", "execute", "littlewins-db", "--remote", "--config", configFile, "--json", `--command=${sql}`,
  ], label), label);
}

function writeSql(sql, label) {
  runWrangler([
    "d1", "execute", "littlewins-db", "--remote", "--config", configFile, `--command=${sql}`,
  ], label);
}

function expectSet(actual, required, label) {
  const found = new Set(actual);
  const missing = required.filter((value) => !found.has(value));
  if (missing.length) abort(label, missing.join(","));
}

function count(sql, label) {
  const rows = query(sql, label);
  if (rows.length !== 1 || !Number.isFinite(Number(rows[0]?.count))) abort(`${label}_INVALID_COUNT`);
  return Number(rows[0].count);
}

function parentRatingExpression(alias = "r") {
  return `ROUND(1.0 * (COALESCE(${alias}.rating_understanding, 0) + COALESCE(${alias}.rating_activity, 0) + COALESCE(${alias}.rating_discipline, 0) + COALESCE(${alias}.rating_communication, 0)) / NULLIF((${alias}.rating_understanding IS NOT NULL) + (${alias}.rating_activity IS NOT NULL) + (${alias}.rating_discipline IS NOT NULL) + (${alias}.rating_communication IS NOT NULL), 0))`;
}

function readColumnMap() {
  const result = new Map();
  for (const table of Object.keys(REQUIRED_COLUMNS)) {
    const rows = query(
      `SELECT name FROM pragma_table_info('${table}') ORDER BY cid;`,
      `production schema column inspection ${table}`,
    );
    result.set(table, new Set(rows.map((row) => String(row.name))));
  }
  return result;
}

function missingByTable(columnMap) {
  return Object.fromEntries(Object.entries(REQUIRED_COLUMNS).map(([table, required]) => [
    table,
    required.filter((column) => !columnMap.get(table)?.has(column)),
  ]));
}

function readMigrationHistory(tableNames) {
  if (!tableNames.includes("d1_migrations")) return "absent";
  const rows = query("SELECT name FROM d1_migrations ORDER BY name;", "production migration history read");
  return rows.length ? "nonempty" : "empty";
}

function checkSchemaObjects() {
  const rows = query(
    "SELECT type, name, tbl_name, sql FROM sqlite_master WHERE type IN ('table','index','trigger') ORDER BY type,name;",
    "production schema objects preflight",
  );
  const tables = rows.filter((row) => row.type === "table").map((row) => String(row.name));
  const indexes = rows.filter((row) => row.type === "index").map((row) => String(row.name));
  const triggers = rows.filter((row) => row.type === "trigger").map((row) => String(row.name));
  expectSet(tables, REQUIRED_TABLES, "PRODUCTION_ACTIVITY_SCHEMA_REQUIRED_TABLES_MISSING");
  const retired = FORBIDDEN_RETIRED_TABLES.filter((name) => tables.includes(name));
  if (retired.length) abort("PRODUCTION_ACTIVITY_SCHEMA_RETIRED_TABLES_PRESENT", retired.join(","));
  expectSet(indexes, REQUIRED_INDEXES.filter((name) => name !== TARGET_INDEX), "PRODUCTION_ACTIVITY_SCHEMA_OTHER_INDEXES_MISSING");
  expectSet(triggers, REQUIRED_TRIGGERS, "PRODUCTION_ACTIVITY_SCHEMA_REQUIRED_TRIGGERS_MISSING");
  const target = rows.find((row) => row.type === "index" && String(row.name) === TARGET_INDEX);
  if (target) {
    const normalized = String(target.sql || "").replace(/[`"[\]]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
    if (!normalized.includes("on report_materials(activity_id)") && !normalized.includes("on report_materials (activity_id)")) {
      abort("PRODUCTION_ACTIVITY_SCHEMA_TARGET_INDEX_DEFINITION_MISMATCH", normalized);
    }
  }
  return { rows, tables, indexes, triggers, targetIndexPresent: Boolean(target) };
}

function checkExistingData(columnMap) {
  const reportsWithAssessmentNoActivity = count(
    "SELECT COUNT(*) AS count FROM reports r WHERE (r.score IS NOT NULL OR r.rating_understanding IS NOT NULL OR r.rating_activity IS NOT NULL OR r.rating_discipline IS NOT NULL OR r.rating_communication IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM report_activities a WHERE a.report_id = r.id);",
    "production assessment rows without activity",
  );
  const legacyAssessmentSnapshot = query(
    "SELECT id, score, rating_understanding, rating_activity, rating_discipline, rating_communication FROM reports WHERE score IS NOT NULL OR rating_understanding IS NOT NULL OR rating_activity IS NOT NULL OR rating_discipline IS NOT NULL OR rating_communication IS NOT NULL ORDER BY id;",
    "production legacy assessment snapshot",
  );
  for (const row of legacyAssessmentSnapshot) {
    if (!Number.isSafeInteger(Number(row.id)) || Number(row.id) <= 0) abort("PRODUCTION_ACTIVITY_SCHEMA_ASSESSMENT_SNAPSHOT_INVALID_REPORT_ID");
    for (const column of ["score", "rating_understanding", "rating_activity", "rating_discipline", "rating_communication"]) {
      if (row[column] !== null && row[column] !== undefined && !Number.isFinite(Number(row[column]))) {
        abort("PRODUCTION_ACTIVITY_SCHEMA_ASSESSMENT_SNAPSHOT_INVALID_VALUE", column);
      }
    }
  }

  const activityConflicts = [];
  const activityColumns = columnMap.get("report_activities") || new Set();
  const materialColumns = columnMap.get("report_materials") || new Set();
  const avg = parentRatingExpression("r");
  if (activityColumns.has("score")) activityConflicts.push("(r.score IS NOT NULL AND a.score IS NOT NULL AND ABS(a.score - r.score) > 0.000001)");
  if (activityColumns.has("rating")) activityConflicts.push(`((${avg}) IS NOT NULL AND a.rating IS NOT NULL AND a.rating <> (${avg}))`);
  for (const rating of ["rating_understanding", "rating_activity", "rating_discipline", "rating_communication"]) {
    if (activityColumns.has(rating)) activityConflicts.push(`(r.${rating} IS NOT NULL AND a.${rating} IS NOT NULL AND a.${rating} <> r.${rating})`);
  }
  if (materialColumns.has("score")) activityConflicts.push("(r.score IS NOT NULL AND m.score IS NOT NULL AND ABS(m.score - r.score) > 0.000001)");
  if (materialColumns.has("rating")) activityConflicts.push(`((${avg}) IS NOT NULL AND m.rating IS NOT NULL AND m.rating <> (${avg}))`);

  let conflicts = 0;
  if (activityConflicts.length) {
    conflicts = count(
      `SELECT COUNT(*) AS count FROM reports r LEFT JOIN report_activities a ON a.report_id = r.id LEFT JOIN report_materials m ON m.report_id = r.id WHERE ${activityConflicts.join(" OR ")};`,
      "production existing assessment conflict precheck",
    );
  }

  let materialLinkViolations = 0;
  if (materialColumns.has("activity_id")) {
    materialLinkViolations = count(
      "SELECT COUNT(*) AS count FROM report_materials m LEFT JOIN report_activities a ON a.id = m.activity_id AND a.report_id = m.report_id WHERE m.activity_id IS NOT NULL AND a.id IS NULL;",
      "production material activity link precheck",
    );
  }

  // Reports with legacy scores but no activity are recoverable only through an explicitly-labelled
  // activity row created after backup, before migration/backfill can clear parent-level assessments.
  preflightAssessmentSafety({
    reportsWithAssessmentNoActivity,
    recoverableReportsWithoutActivity: reportsWithAssessmentNoActivity,
    conflicts,
    materialLinkViolations,
  });

  const missingSearchRows = count(
    "SELECT COUNT(*) AS count FROM reports r WHERE NOT EXISTS (SELECT 1 FROM reports_search s WHERE CAST(s.report_id AS INTEGER) = r.id);",
    "production search projection precheck",
  );
  if (missingSearchRows !== 0) abort("PRODUCTION_ACTIVITY_SCHEMA_SEARCH_PROJECTION_MISSING", String(missingSearchRows));

  const adminRows = query(
    "SELECT username, role, is_active FROM users WHERE role='admin' AND is_active=1 ORDER BY id;",
    "production active admin precheck",
  );
  const hasActiveAdmin = adminRows.some((row) => String(row?.role ?? "").toLowerCase() === "admin" && Number(row?.is_active) === 1 && String(row?.username ?? "").trim().length > 0);
  if (!hasActiveAdmin) abort("PRODUCTION_ACTIVITY_SCHEMA_ACTIVE_ADMIN_MISSING");
  return { reportsWithAssessmentNoActivity, legacyAssessmentSnapshot };
}

function createRecoveryActivities(expectedCount, columnMap) {
  if (!expectedCount) return;
  const candidatesSql = "SELECT COUNT(*) AS count FROM reports r WHERE (r.score IS NOT NULL OR r.rating_understanding IS NOT NULL OR r.rating_activity IS NOT NULL OR r.rating_discipline IS NOT NULL OR r.rating_communication IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM report_activities a WHERE a.report_id = r.id);";
  const currentCount = count(candidatesSql, "production assessment recovery candidate recheck");
  if (currentCount !== expectedCount) {
    abort("PRODUCTION_ACTIVITY_SCHEMA_RECOVERY_CANDIDATES_CHANGED", `preflight=${expectedCount},current=${currentCount}`);
  }

  const activityColumnMap = columnMap.get("report_activities") || new Set();
  const recoveryColumns = ["report_id", "activity", "created_at"];
  const recoveryExpressions = ["r.id", "'Aktivitas pemulihan penilaian sesi sebelumnya'", "COALESCE(r.created_at, CURRENT_TIMESTAMP)"];
  const optionalExpressions = {
    score: "r.score",
    rating: parentRatingExpression("r"),
    rating_understanding: "r.rating_understanding",
    rating_activity: "r.rating_activity",
    rating_discipline: "r.rating_discipline",
    rating_communication: "r.rating_communication",
  };
  for (const [column, expression] of Object.entries(optionalExpressions)) {
    if (!activityColumnMap.has(column)) continue;
    recoveryColumns.push(column);
    recoveryExpressions.push(expression);
  }
  writeSql(
    `INSERT INTO report_activities(${recoveryColumns.join(", ")}) SELECT ${recoveryExpressions.join(", ")} FROM reports r WHERE (r.score IS NOT NULL OR r.rating_understanding IS NOT NULL OR r.rating_activity IS NOT NULL OR r.rating_discipline IS NOT NULL OR r.rating_communication IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM report_activities a WHERE a.report_id = r.id);`,
    "create explicit recovery activities for legacy assessed reports without activities",
  );

  const remaining = count(candidatesSql, "production assessment recovery postcheck");
  if (remaining !== 0) {
    abort("PRODUCTION_ACTIVITY_SCHEMA_RECOVERY_ACTIVITY_CREATION_INCOMPLETE", String(remaining));
  }
  console.log(`[littlewins] Legacy assessment preservation: PASS — ${expectedCount} explicitly-labelled recovery activity row(s) created after backup.`);
}

function captureRecoveryPoint() {
  try {
    captureProductionD1RecoveryPoint({
      runWrangler,
      databaseName: "littlewins-db",
      configFile,
      artifactPrefix: "littlewins-db-before-activity-schema-reconcile",
      label: "production activity schema reconciliation",
    });
  } catch (error) {
    abort("PRODUCTION_ACTIVITY_SCHEMA_RECOVERY_POINT_FAILED", error instanceof Error ? error.message : String(error));
  }
}

function addMissingColumns(missingBy) {
  for (const [table, columns] of Object.entries(ACTIVITY_MIGRATION_COLUMN_DEFINITIONS)) {
    for (const column of columns) {
      if (!missingBy[table]?.includes(column)) continue;
      const definition = ACTIVITY_MIGRATION_COLUMN_DEFINITIONS[table][column];
      writeSql(`ALTER TABLE ${table} ADD COLUMN ${definition};`, `add production column ${table}.${column}`);
      console.log(`[littlewins] Added production column ${table}.${column}`);
    }
  }
  writeSql(`CREATE INDEX IF NOT EXISTS ${TARGET_INDEX} ON report_materials(activity_id);`, "create production activity material index");
}

function backfillLegacyAssessments() {
  const average = parentRatingExpression("r");
  writeSql(
    `UPDATE report_activities SET score = COALESCE(score, (SELECT r.score FROM reports r WHERE r.id = report_activities.report_id)), rating = COALESCE(rating, (SELECT ${average} FROM reports r WHERE r.id = report_activities.report_id)) WHERE score IS NULL OR rating IS NULL;`,
    "backfill production activity score and rating",
  );
  writeSql(
    `UPDATE report_activities SET rating_understanding = COALESCE(rating_understanding, (SELECT r.rating_understanding FROM reports r WHERE r.id = report_activities.report_id)), rating_activity = COALESCE(rating_activity, (SELECT r.rating_activity FROM reports r WHERE r.id = report_activities.report_id)), rating_discipline = COALESCE(rating_discipline, (SELECT r.rating_discipline FROM reports r WHERE r.id = report_activities.report_id)), rating_communication = COALESCE(rating_communication, (SELECT r.rating_communication FROM reports r WHERE r.id = report_activities.report_id)) WHERE rating_understanding IS NULL OR rating_activity IS NULL OR rating_discipline IS NULL OR rating_communication IS NULL;`,
    "backfill production activity-scoped ratings",
  );
  writeSql(
    `UPDATE report_materials SET score = COALESCE(score, (SELECT r.score FROM reports r WHERE r.id = report_materials.report_id)), rating = COALESCE(rating, (SELECT ${average} FROM reports r WHERE r.id = report_materials.report_id)) WHERE score IS NULL OR rating IS NULL;`,
    "backfill production material score and rating",
  );
  writeSql(
    "UPDATE report_materials SET activity_id = (SELECT MIN(a.id) FROM report_activities a WHERE a.report_id = report_materials.report_id) WHERE activity_id IS NULL AND EXISTS (SELECT 1 FROM report_activities a WHERE a.report_id = report_materials.report_id);",
    "link production materials to their report activity",
  );
}

function verifyAssessmentTransferBeforeClearing() {
  const avg = parentRatingExpression("r");
  const violations = count(
    `SELECT COUNT(*) AS count FROM reports r JOIN report_activities a ON a.report_id = r.id WHERE (r.score IS NOT NULL AND (a.score IS NULL OR ABS(a.score - r.score) > 0.000001)) OR ((${avg}) IS NOT NULL AND (a.rating IS NULL OR a.rating <> (${avg}))) OR (r.rating_understanding IS NOT NULL AND (a.rating_understanding IS NULL OR a.rating_understanding <> r.rating_understanding)) OR (r.rating_activity IS NOT NULL AND (a.rating_activity IS NULL OR a.rating_activity <> r.rating_activity)) OR (r.rating_discipline IS NOT NULL AND (a.rating_discipline IS NULL OR a.rating_discipline <> r.rating_discipline)) OR (r.rating_communication IS NOT NULL AND (a.rating_communication IS NULL OR a.rating_communication <> r.rating_communication));`,
    "production transferred assessment verification",
  );
  if (violations !== 0) abort("PRODUCTION_ACTIVITY_SCHEMA_ASSESSMENT_TRANSFER_INCOMPLETE", String(violations));

  const materialViolations = count(
    "SELECT COUNT(*) AS count FROM report_materials m JOIN reports r ON r.id = m.report_id WHERE (r.score IS NOT NULL AND (m.score IS NULL OR ABS(m.score - r.score) > 0.000001)) OR ((ROUND((COALESCE(r.rating_understanding, 0) + COALESCE(r.rating_activity, 0) + COALESCE(r.rating_discipline, 0) + COALESCE(r.rating_communication, 0)) / NULLIF((r.rating_understanding IS NOT NULL) + (r.rating_activity IS NOT NULL) + (r.rating_discipline IS NOT NULL) + (r.rating_communication IS NOT NULL), 0))) IS NOT NULL AND (m.rating IS NULL OR m.rating <> ROUND((COALESCE(r.rating_understanding, 0) + COALESCE(r.rating_activity, 0) + COALESCE(r.rating_discipline, 0) + COALESCE(r.rating_communication, 0)) / NULLIF((r.rating_understanding IS NOT NULL) + (r.rating_activity IS NOT NULL) + (r.rating_discipline IS NOT NULL) + (r.rating_communication IS NOT NULL), 0))));",
    "production transferred material assessment verification",
  );
  if (materialViolations !== 0) abort("PRODUCTION_ACTIVITY_SCHEMA_MATERIAL_TRANSFER_INCOMPLETE", String(materialViolations));
}

function verifyAssessmentTransferFromSnapshot(legacyAssessmentSnapshot) {
  if (!legacyAssessmentSnapshot.length) return;
  const activityRows = query(
    "SELECT report_id, score, rating, rating_understanding, rating_activity, rating_discipline, rating_communication FROM report_activities ORDER BY report_id,id;",
    "production transferred assessment snapshot verification",
  );
  const violations = assessmentTransferViolations(legacyAssessmentSnapshot, activityRows);
  if (violations.length) {
    const byKind = new Map();
    for (const violation of violations) byKind.set(violation, (byKind.get(violation) || 0) + 1);
    abort("PRODUCTION_ACTIVITY_SCHEMA_SNAPSHOT_TRANSFER_FAILED", [...byKind].map(([kind, countValue]) => `${kind}=${countValue}`).join(","));
  }
  console.log(`[littlewins] Legacy assessment snapshot transfer: PASS — ${legacyAssessmentSnapshot.length} assessed report(s) preserved on child activities.`);
}

function verifyPostState() {
  const legacyAssessments = count(
    "SELECT COUNT(*) AS count FROM reports WHERE score IS NOT NULL OR rating_understanding IS NOT NULL OR rating_activity IS NOT NULL OR rating_discipline IS NOT NULL OR rating_communication IS NOT NULL;",
    "production legacy assessment postcheck",
  );
  const materialsWithoutActivity = count(
    "SELECT COUNT(*) AS count FROM report_materials m WHERE m.activity_id IS NULL AND EXISTS (SELECT 1 FROM report_activities a WHERE a.report_id = m.report_id);",
    "production materials without activity postcheck",
  );
  const crossReportLinks = count(
    "SELECT COUNT(*) AS count FROM report_materials m LEFT JOIN report_activities a ON a.id = m.activity_id AND a.report_id = m.report_id WHERE m.activity_id IS NOT NULL AND a.id IS NULL;",
    "production cross-report activity link postcheck",
  );
  const missingSearch = count(
    "SELECT COUNT(*) AS count FROM reports r WHERE NOT EXISTS (SELECT 1 FROM reports_search s WHERE CAST(s.report_id AS INTEGER) = r.id);",
    "production search projection postcheck",
  );
  const failures = [
    ["legacy_report_assessments", legacyAssessments],
    ["materials_without_activity", materialsWithoutActivity],
    ["materials_cross_report_activity", crossReportLinks],
    ["reports_missing_search_projection", missingSearch],
  ].filter(([, value]) => value !== 0);
  if (failures.length) abort("PRODUCTION_ACTIVITY_SCHEMA_POSTCHECK_FAILED", failures.map(([name, value]) => `${name}=${value}`).join(","));

  const schema = checkSchemaObjects();
  const columnMap = readColumnMap();
  const missing = missingByTable(columnMap);
  const missingFlat = Object.entries(missing).flatMap(([table, columns]) => columns.map((column) => `${table}.${column}`));
  if (missingFlat.length) abort("PRODUCTION_ACTIVITY_SCHEMA_POSTCHECK_COLUMNS_MISSING", missingFlat.join(","));
  if (!schema.targetIndexPresent) abort("PRODUCTION_ACTIVITY_SCHEMA_POSTCHECK_INDEX_MISSING", TARGET_INDEX);
  console.log("[littlewins] Production activity schema reconciliation: PASS — expected columns, index, assessment backfill, material links, active admin, and search projection verified.");
}

function verifyWithReadOnlyProductionVerifier() {
  try {
    const output = execFileSync(process.execPath, ["scripts/verify-production.mjs"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 24 * 1024 * 1024,
      env: { ...process.env, CLOUDFLARE_API_TOKEN: token },
    });
    if (!output.includes("PRODUCTION_FINAL_SCHEMA_DATA_CONTRACT:PASS")) {
      abort("PRODUCTION_ACTIVITY_SCHEMA_VERIFIER_MARKER_MISSING", redacted(output).slice(-1000));
    }
    console.log("[littlewins] Read-only production verifier: PASS");
  } catch (error) {
    const detail = redacted(error?.stderr || error?.stdout || error?.message || error);
    abort("PRODUCTION_ACTIVITY_SCHEMA_READ_ONLY_VERIFY_FAILED", detail.slice(-1400));
  }
}

async function main() {
  if (!token) abort("CLOUDFLARE_API_TOKEN_MISSING", "export CLOUDFLARE_API_TOKEN in this shell");
  readConfig();
  verifyProductionMigrationInventory(root);

  const schema = checkSchemaObjects();
  const columnMap = readColumnMap();
  const missing = missingByTable(columnMap);
  const missingFlat = validateMissingActivityColumns(missing, REQUIRED_COLUMNS);
  const historyState = readMigrationHistory(schema.tables);
  const migrationOutput = runWrangler(["d1", "migrations", "list", "littlewins-db", "--remote", "--config", configFile], "production migration status");
  let plan;
  try {
    plan = classifyActivitySchemaReconciliation({
      migrationOutput,
      historyState,
      missingColumns: missingFlat,
      targetIndexPresent: schema.targetIndexPresent,
    });
  } catch (error) {
    abort("PRODUCTION_ACTIVITY_SCHEMA_MIGRATION_STATE_BLOCKED", error.message);
  }

  const preflight = checkExistingData(columnMap);
  if (plan.mode === "already-final" && preflight.reportsWithAssessmentNoActivity === 0 && preflight.legacyAssessmentSnapshot.length === 0) {
    verifyPostState();
    verifyWithReadOnlyProductionVerifier();
    console.log("[littlewins] Production activity schema reconciliation: NO-OP — final schema already satisfies the contract.");
    return;
  }

  console.log(`[littlewins] Read-only preflight: PASS — migration mode ${plan.mode}; missing migration columns=${missingFlat.length}; target index ${schema.targetIndexPresent ? "present" : "missing"}; recoverable parent-level assessment rows=${preflight.reportsWithAssessmentNoActivity}.`);

  if (process.env[confirmationName] !== confirmationValue) {
    abort("PRODUCTION_ACTIVITY_SCHEMA_EXPLICIT_CONFIRMATION_REQUIRED", `${confirmationName}=${confirmationValue} authorizes the backup-protected assessment migration/reconciliation`);
  }
  if (process.env.LITTLEWINS_PRODUCTION_WRITE_WINDOW_CONFIRMED !== "YES") {
    abort("PRODUCTION_ACTIVITY_SCHEMA_WRITE_WINDOW_CONFIRMATION_REQUIRED", "pause/report writes and confirm LITTLEWINS_PRODUCTION_WRITE_WINDOW_CONFIRMED=YES before applying schema/data changes");
  }

  captureRecoveryPoint();
  createRecoveryActivities(preflight.reportsWithAssessmentNoActivity, columnMap);

  if (plan.mode === "apply-tracked-migrations") {
    runWrangler(["d1", "migrations", "apply", "littlewins-db", "--remote", "--config", configFile], "apply tracked activity assessment migrations");
    console.log(`[littlewins] Applied explicitly pending tracked migrations using Wrangler's migration runner: ${plan.pending.join(", ")}.`);
  } else {
    addMissingColumns(missing);
    backfillLegacyAssessments();
    verifyAssessmentTransferBeforeClearing();
    writeSql(
      "UPDATE reports SET score = NULL, rating_understanding = NULL, rating_activity = NULL, rating_discipline = NULL, rating_communication = NULL;",
      "retire copied legacy report-level assessments",
    );
    console.log("[littlewins] Reconciled the untracked canonical snapshot to the 0011/0012 final activity-scoped schema; migration ledger was not fabricated or edited.");
  }

  verifyAssessmentTransferFromSnapshot(preflight.legacyAssessmentSnapshot);
  if (plan.mode === "apply-tracked-migrations") {
    const activityRatingRoundingViolations = count(
      "SELECT COUNT(*) AS count FROM report_activities WHERE (rating_understanding IS NOT NULL OR rating_activity IS NOT NULL OR rating_discipline IS NOT NULL OR rating_communication IS NOT NULL) AND (rating IS NULL OR rating <> ROUND(1.0 * (COALESCE(rating_understanding, 0) + COALESCE(rating_activity, 0) + COALESCE(rating_discipline, 0) + COALESCE(rating_communication, 0)) / NULLIF((rating_understanding IS NOT NULL) + (rating_activity IS NOT NULL) + (rating_discipline IS NOT NULL) + (rating_communication IS NOT NULL), 0)));",
      "production activity average-rating rounding postcheck",
    );
    if (activityRatingRoundingViolations !== 0) abort("PRODUCTION_ACTIVITY_SCHEMA_AVERAGE_RATING_ROUNDING_INCOMPLETE", String(activityRatingRoundingViolations));
    const materialRatingLinkViolations = count(
      "SELECT COUNT(*) AS count FROM report_materials m JOIN report_activities a ON a.id = m.activity_id AND a.report_id = m.report_id WHERE a.rating IS NOT NULL AND m.rating IS NOT a.rating;",
      "production material average-rating sync postcheck",
    );
    if (materialRatingLinkViolations !== 0) abort("PRODUCTION_ACTIVITY_SCHEMA_MATERIAL_AVERAGE_RATING_SYNC_INCOMPLETE", String(materialRatingLinkViolations));
    console.log("[littlewins] Activity average-rating rounding repair: PASS — migrated values use floating-point division and round to the nearest rating.");
  }
  verifyPostState();
  verifyWithReadOnlyProductionVerifier();
  console.log("[littlewins] Production activity schema reconciliation: PASS.");
  console.log("[littlewins] Next step: npm run deploy:production (the release pipeline still runs all gates and post-deploy smoke tests).");
}

main().catch((error) => {
  console.error(`[littlewins] Production activity schema reconciliation blocked: ${error.message}`);
  process.exit(1);
});
