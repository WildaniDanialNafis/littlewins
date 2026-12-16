import fs from "node:fs";

const root = process.cwd();
const finish = fs.readFileSync(`${root}/scripts/production-finish.mjs`, "utf8");
const authCli = fs.readFileSync(`${root}/scripts/production-auth-cli.mjs`, "utf8");
const smoke = fs.readFileSync(`${root}/scripts/production-smoke.mjs`, "utf8");
const loginSmoke = fs.readFileSync(`${root}/scripts/production-login-smoke.mjs`, "utf8");
const verify = fs.readFileSync(`${root}/scripts/verify-production.mjs`, "utf8");
const indexRepair = fs.readFileSync(`${root}/scripts/repair-production-activity-index.mjs`, "utf8");
const activitySchemaRepair = fs.readFileSync(`${root}/scripts/reconcile-production-activity-schema.mjs`, "utf8");
const activitySchemaContract = fs.readFileSync(`${root}/scripts/production-activity-schema-reconcile-contract.mjs`, "utf8");
const d1RecoveryPoint = fs.readFileSync(`${root}/scripts/production-d1-recovery-point.mjs`, "utf8");
const migrationGate = fs.readFileSync(`${root}/scripts/production-migration-gate.mjs`, "utf8");
const dependencyRefresh = fs.readFileSync(`${root}/scripts/refresh-security-dependencies.mjs`, "utf8");
const cloudflareRuntimeAudit = fs.readFileSync(`${root}/scripts/cloudflare-runtime-compatibility-audit.mjs`, "utf8");
const cloudflarePreviewSmoke = fs.readFileSync(`${root}/scripts/cloudflare-preview-smoke.mjs`, "utf8");
const packageManifest = JSON.parse(fs.readFileSync(`${root}/package.json`, "utf8"));

if (!authCli.includes("process.env.PRODUCTION_USERNAME") || !authCli.includes("process.env.PRODUCTION_PASSWORD")) {
  throw new Error("PRODUCTION_CREDENTIAL_CONTRACT_MISSING");
}
if (!finish.includes("Existing production auth secrets present; no secret rotation.")) throw new Error("PRODUCTION_SECRET_STABILITY_GUARD_MISSING");
if (finish.includes("PRODUCTION_ROTATE_AUTH_SECRET")) throw new Error("UNSAFE_DEPLOY_SECRET_ROTATION_FLAG");
if (/migrations\s*["']\s*,?\s*["']apply["']|d1\s+migrations\s+apply/i.test(finish)) throw new Error("PRODUCTION_DEPLOY_MIGRATION_WRITE_FORBIDDEN");
if (/\["wrangler"\s*,\s*"d1"\s*,\s*"execute"[\s\S]{0,500}(?:INSERT|UPDATE|DELETE|REPLACE)/i.test(finish)) throw new Error("PRODUCTION_DEPLOY_SQL_WRITE_FORBIDDEN");
if (!finish.includes("Production D1 WRITE GATE: LOCKED")) throw new Error("PRODUCTION_DB_LOCK_MARKER_MISSING");
if (!smoke.includes('method: "GET"')) throw new Error("PRODUCTION_SMOKE_MUST_BE_GET_ONLY");
if (/api\/auth\/login|method:\s*"POST"|readProductionCredentials/.test(smoke)) throw new Error("PRODUCTION_SMOKE_DB_WRITE_RISK");
if (!smoke.includes("DB read-only")) throw new Error("PRODUCTION_SMOKE_DB_READONLY_MARKER_MISSING");
if (!loginSmoke.includes("readProductionCredentials")) throw new Error("PRODUCTION_LOGIN_SMOKE_CONTRACT_MISSING");
if (!finish.includes('opennextjs-cloudflare", "build')) throw new Error("OPENNEXT_BUILD_MISSING");
if (!verify.includes("CLOUDFLARE_API_TOKEN_MISSING") || !verify.includes("--remote") || !verify.includes("PRODUCTION_DATABASE_ID_INVALID")) {
  throw new Error("PRODUCTION_VERIFY_FAIL_CLOSED_CONTRACT_MISSING");
}
if (!verify.includes("PRODUCTION_FINAL_SCHEMA_DATA_CONTRACT:PASS") || !verify.includes("REQUIRED_COLUMNS") || !verify.includes("PRODUCTION_DATA_STATE_CONTRACT_FAILED")) {
  throw new Error("PRODUCTION_FINAL_SCHEMA_AND_DATA_CONTRACT_MISSING");
}
if (!verify.includes("for (const table of Object.keys(REQUIRED_COLUMNS))") || verify.includes('columnQueries.join(" UNION ALL ")')) {
  throw new Error("PRODUCTION_SCHEMA_COLUMN_QUERIES_MUST_AVOID_D1_COMPOUND_SELECT_LIMIT");
}
if (!indexRepair.includes("for (const table of Object.keys(REQUIRED_COLUMNS))") || indexRepair.includes('columnQueries.join(" UNION ALL ")')) {
  throw new Error("PRODUCTION_INDEX_REPAIR_COLUMN_QUERIES_MUST_AVOID_D1_COMPOUND_SELECT_LIMIT");
}
if (!migrationGate.includes("PRODUCTION_MIGRATION_LEDGER_PARTIAL") || !migrationGate.includes("PRODUCTION_MIGRATION_HISTORY_NOT_EMPTY_OR_UNKNOWN") || !migrationGate.includes("PRODUCTION_MIGRATION_BASELINE_CHANGED_REQUIRES_REVIEW") || !migrationGate.includes("0012_activity_scoped_assessments.sql")) {
  throw new Error("PRODUCTION_MIGRATION_LEDGER_RECONCILIATION_GUARD_MISSING");
}
if (!finish.includes("Treating this as a pre-provisioned canonical snapshot") || !finish.includes("full final schema/data contract passed")) {
  throw new Error("PRODUCTION_SNAPSHOT_ADOPTION_MUST_REQUIRE_FULL_SCHEMA_DATA_CONTRACT");
}
if (/\b(?:INSERT|UPDATE|DELETE|REPLACE)\s+INTO\b/i.test(verify)) throw new Error("PRODUCTION_VERIFY_MUST_BE_READ_ONLY");
if (!dependencyRefresh.includes("next@16.3.8") || !dependencyRefresh.includes("@opennextjs/cloudflare@1.20.10")) {
  throw new Error("OPENNEXT_NEXTJS_PREVIEW_PROPS_COMPATIBILITY_PIN_MISSING");
}
if (!cloudflareRuntimeAudit.includes("preview-props manifest") || !cloudflareRuntimeAudit.includes("LOCAL_PREVIEW_DB_MUST_BE_LOCAL_ONLY")) {
  throw new Error("CLOUDFLARE_RUNTIME_COMPATIBILITY_GUARD_MISSING");
}
if (!packageManifest.scripts.build.includes("cloudflare-runtime-compatibility-audit") || !packageManifest.scripts.preview.includes("ensure-local-d1") || !packageManifest.scripts.deploy.includes("cloudflare-runtime-compatibility-audit")) {
  throw new Error("CLOUDFLARE_BUILD_PREVIEW_DEPLOY_GUARD_MISSING");
}
if (!cloudflarePreviewSmoke.includes("/api/health") || !cloudflarePreviewSmoke.includes("PREVIEW_HTTP_5XX")) {
  throw new Error("CLOUDFLARE_PREVIEW_RUNTIME_SMOKE_MISSING");
}
if (!dependencyRefresh.includes("--save-exact") || /run\(\[[^\]]*["']--force["']/.test(dependencyRefresh)) {
  throw new Error("SECURITY_DEPENDENCY_REFRESH_MUST_BE_EXACT_AND_NON_FORCE");
}

if (!packageManifest.scripts["production:reconcile:activity-schema"]?.includes("reconcile-production-activity-schema")) {
  throw new Error("PRODUCTION_ACTIVITY_SCHEMA_RECONCILIATION_COMMAND_MISSING");
}
if (!activitySchemaRepair.includes("LITTLEWINS_CONFIRM_PRODUCTION_ACTIVITY_SCHEMA_RECONCILIATION") ||
    !activitySchemaRepair.includes("PRODUCTION_ACTIVITY_SCHEMA_RECOVERY_POINT_FAILED") ||
    !activitySchemaRepair.includes("LITTLEWINS_PRODUCTION_WRITE_WINDOW_CONFIRMED") ||
    !activitySchemaRepair.includes("PRODUCTION_ACTIVITY_SCHEMA_ASSESSMENT_TRANSFER_INCOMPLETE") ||
    !activitySchemaRepair.includes("PRODUCTION_ACTIVITY_SCHEMA_READ_ONLY_VERIFY_FAILED")) {
  throw new Error("PRODUCTION_ACTIVITY_SCHEMA_RECONCILIATION_GUARDS_MISSING");
}
if (activitySchemaRepair.indexOf("captureRecoveryPoint();") > activitySchemaRepair.indexOf("addMissingColumns(missing);") ||
    activitySchemaRepair.indexOf("captureRecoveryPoint();") > activitySchemaRepair.indexOf('"d1", "migrations", "apply"')) {
  throw new Error("PRODUCTION_ACTIVITY_SCHEMA_BACKUP_MUST_PRECEDE_WRITES");
}
if (!d1RecoveryPoint.includes('"d1", "time-travel", "info"') ||
    !d1RecoveryPoint.includes("PRODUCTION_D1_TIME_TRAVEL_BOOKMARK_UNVERIFIED") ||
    !d1RecoveryPoint.includes("not a portable SQL dump")) {
  throw new Error("PRODUCTION_D1_RECOVERY_POINT_MUST_BE_VERIFIED_AND_HONESTLY_LABELLED");
}
if (activitySchemaRepair.includes('"d1", "export"') || indexRepair.includes('"d1", "export"')) {
  throw new Error("PRODUCTION_FTS5_RECOVERY_MUST_NOT_USE_UNSUPPORTED_D1_EXPORT");
}
if (!activitySchemaRepair.includes("validateMissingActivityColumns(missing, REQUIRED_COLUMNS)") ||
    !activitySchemaRepair.includes("verifyAssessmentTransferBeforeClearing()") ||
    !activitySchemaContract.includes("PRODUCTION_ACTIVITY_SCHEMA_DATA_PRESERVATION_BLOCKED")) {
  throw new Error("PRODUCTION_ACTIVITY_SCHEMA_PRESERVATION_CHECKS_MISSING");
}
if (/INSERT\s+INTO\s+users|UPDATE\s+users|DELETE\s+FROM\s+users/i.test(activitySchemaRepair) ||
    /INSERT\s+INTO\s+d1_migrations|UPDATE\s+d1_migrations|DELETE\s+FROM\s+d1_migrations/i.test(activitySchemaRepair)) {
  throw new Error("PRODUCTION_ACTIVITY_SCHEMA_RECOVERY_MUST_NOT_MUTATE_USERS_OR_MIGRATION_LEDGER");
}

console.log("[littlewins] Production environment consistency audit: PASS");
