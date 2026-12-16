import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ACTIVITY_MIGRATION_COLUMNS,
  MIGRATIONS_11_12,
  MIGRATION_12_COLUMNS,
  MIGRATION_13,
  MIGRATIONS_11_13,
  classifyActivitySchemaReconciliation,
  flattenMissingActivityColumns,
  preflightAssessmentSafety,
  assessmentTransferViolations,
  validateMissingActivityColumns,
} from "../../scripts/production-activity-schema-reconcile-contract.mjs";
import { EXPECTED_PRODUCTION_MIGRATIONS } from "../../scripts/production-migration-gate.mjs";
import { REQUIRED_COLUMNS } from "../../scripts/production-schema-contract.mjs";
import { captureProductionD1RecoveryPoint } from "../../scripts/production-d1-recovery-point.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const allMissing = flattenMissingActivityColumns(ACTIVITY_MIGRATION_COLUMNS);
const emptyMissingByTable = Object.fromEntries(Object.keys(REQUIRED_COLUMNS).map((table) => [table, []]));
const allPending = `Migrations to be applied:\n${EXPECTED_PRODUCTION_MIGRATIONS.map((name) => `│ ${name} │`).join("\n")}`;
const lastThreePending = `Migrations to be applied:\n${MIGRATIONS_11_13.map((name) => `│ ${name} │`).join("\n")}`;

test("untracked schema snapshot accepts only the entire tracked migration inventory with absent history", () => {
  assert.equal(classifyActivitySchemaReconciliation({
    migrationOutput: allPending,
    historyState: "absent",
    missingColumns: allMissing,
    targetIndexPresent: false,
  }).mode, "reconcile-untracked-snapshot");
  assert.throws(() => classifyActivitySchemaReconciliation({
    migrationOutput: allPending,
    historyState: "nonempty",
    missingColumns: allMissing,
    targetIndexPresent: false,
  }), /PRODUCTION_ACTIVITY_SCHEMA_UNTRACKED_HISTORY_UNSAFE/);
});

test("tracked history uses official Wrangler apply when migrations 0011 through 0013 are pending and all nine fields are absent", () => {
  assert.equal(classifyActivitySchemaReconciliation({
    migrationOutput: lastThreePending,
    historyState: "nonempty",
    missingColumns: allMissing,
    targetIndexPresent: false,
  }).mode, "apply-tracked-migrations");
  assert.throws(() => classifyActivitySchemaReconciliation({
    migrationOutput: lastThreePending,
    historyState: "nonempty",
    missingColumns: allMissing.slice(1),
    targetIndexPresent: false,
  }), /PRODUCTION_ACTIVITY_SCHEMA_TRACKED_MIGRATIONS_REQUIRE_PRISTINE_0011_0013_STATE/);
});

test("clean migration ledger cannot hide missing schema, but can support index-only repair when all columns exist", () => {
  assert.throws(() => classifyActivitySchemaReconciliation({
    migrationOutput: "No migrations to apply!",
    historyState: "nonempty",
    missingColumns: ["report_activities.score"],
    targetIndexPresent: false,
  }), /PRODUCTION_ACTIVITY_SCHEMA_LEDGER_CLEAN_BUT_COLUMNS_MISSING/);
  assert.equal(classifyActivitySchemaReconciliation({
    migrationOutput: "No migrations to apply!",
    historyState: "nonempty",
    missingColumns: [],
    targetIndexPresent: false,
  }).mode, "repair-index-only");
  assert.equal(classifyActivitySchemaReconciliation({
    migrationOutput: "No migrations to apply!",
    historyState: "nonempty",
    missingColumns: [],
    targetIndexPresent: true,
  }).mode, "already-final");
});


test("a tracked 0012-only pending migration is accepted only when precisely its five columns and index are missing", () => {
  assert.equal(classifyActivitySchemaReconciliation({
    migrationOutput: `Migrations to be applied:\n${MIGRATIONS_11_12.at(-1)}`,
    historyState: "nonempty",
    missingColumns: MIGRATION_12_COLUMNS,
    targetIndexPresent: false,
  }).mode, "apply-tracked-migrations");
  assert.throws(() => classifyActivitySchemaReconciliation({
    migrationOutput: `Migrations to be applied:\n${MIGRATIONS_11_12.at(-1)}`,
    historyState: "nonempty",
    missingColumns: MIGRATION_12_COLUMNS.slice(1),
    targetIndexPresent: false,
  }), /PRODUCTION_ACTIVITY_SCHEMA_TRACKED_MIGRATION_0012_REQUIRES_PRISTINE_STATE/);
});


test("rounding-only repair migration is accepted only on the final 0011/0012 schema", () => {
  assert.equal(classifyActivitySchemaReconciliation({
    migrationOutput: `Migrations to be applied:\n${MIGRATION_13}`,
    historyState: "nonempty",
    missingColumns: [],
    targetIndexPresent: true,
  }).mode, "apply-tracked-migrations");
  assert.throws(() => classifyActivitySchemaReconciliation({
    migrationOutput: `Migrations to be applied:\n${MIGRATION_13}`,
    historyState: "nonempty",
    missingColumns: ["report_activities.rating"],
    targetIndexPresent: true,
  }), /PRODUCTION_ACTIVITY_SCHEMA_TRACKED_MIGRATION_0013_REQUIRES_FINAL_0011_0012_STATE/);
  assert.equal(classifyActivitySchemaReconciliation({
    migrationOutput: `Migrations to be applied:\n0012_activity_scoped_assessments.sql\n${MIGRATION_13}`,
    historyState: "nonempty",
    missingColumns: MIGRATION_12_COLUMNS,
    targetIndexPresent: false,
  }).mode, "apply-tracked-migrations");
});

test("partial and unknown migration histories fail closed", () => {
  assert.throws(() => classifyActivitySchemaReconciliation({
    migrationOutput: `Migrations to be applied:\n${EXPECTED_PRODUCTION_MIGRATIONS.at(-3)}`,
    historyState: "nonempty",
    missingColumns: allMissing,
    targetIndexPresent: false,
  }), /PRODUCTION_ACTIVITY_SCHEMA_PARTIAL_MIGRATION_LEDGER/);
  assert.throws(() => classifyActivitySchemaReconciliation({
    migrationOutput: "Cloudflare API unavailable",
    historyState: "unknown",
    missingColumns: allMissing,
    targetIndexPresent: false,
  }), /PRODUCTION_ACTIVITY_SCHEMA_MIGRATION_STATUS_UNRECOGNIZED/);
});

test("only columns introduced by migrations 0011 and 0012 may be added by this recovery command", () => {
  const allowedMissing = {
    ...emptyMissingByTable,
    report_activities: ["score", "rating", "rating_understanding", "rating_activity", "rating_discipline", "rating_communication"],
    report_materials: ["score", "rating", "activity_id"],
  };
  assert.deepEqual(validateMissingActivityColumns(allowedMissing, REQUIRED_COLUMNS), flattenMissingActivityColumns(ACTIVITY_MIGRATION_COLUMNS));
  assert.throws(() => validateMissingActivityColumns({
    ...allowedMissing,
    users: ["password_hash"],
  }, REQUIRED_COLUMNS), /PRODUCTION_ACTIVITY_SCHEMA_UNEXPECTED_COLUMNS_MISSING/);
});

test("assessment preflight only permits orphaned legacy assessments when every row is explicitly recoverable", () => {
  assert.equal(preflightAssessmentSafety({ reportsWithAssessmentNoActivity: 0, recoverableReportsWithoutActivity: 0, conflicts: 0, materialLinkViolations: 0 }), true);
  assert.equal(preflightAssessmentSafety({ reportsWithAssessmentNoActivity: 1, recoverableReportsWithoutActivity: 1, conflicts: 0, materialLinkViolations: 0 }), true);
  assert.throws(() => preflightAssessmentSafety({ reportsWithAssessmentNoActivity: 2, recoverableReportsWithoutActivity: 1, conflicts: 0, materialLinkViolations: 0 }), /REPORT_ASSESSMENTS_WITHOUT_ACTIVITY=1/);
  assert.throws(() => preflightAssessmentSafety({ reportsWithAssessmentNoActivity: 2, recoverableReportsWithoutActivity: 3, conflicts: 0, materialLinkViolations: 0 }), /REPORT_ASSESSMENT_RECOVERY_COUNT_INVALID/);
  assert.throws(() => preflightAssessmentSafety({ reportsWithAssessmentNoActivity: 2, conflicts: 0, materialLinkViolations: 0 }), /REPORT_ASSESSMENTS_WITHOUT_ACTIVITY=2/);
  assert.throws(() => preflightAssessmentSafety({ reportsWithAssessmentNoActivity: 0, conflicts: 3, materialLinkViolations: 0 }), /EXISTING_ACTIVITY_ASSESSMENT_CONFLICTS=3/);
  assert.throws(() => preflightAssessmentSafety({ reportsWithAssessmentNoActivity: 0, conflicts: 0, materialLinkViolations: 1 }), /EXISTING_MATERIAL_ACTIVITY_LINK_VIOLATIONS=1/);
});


test("legacy assessment snapshot detects lost score/rating values and passes exact preserved child values", () => {
  const legacy = [{ id: 41, score: 88.5, rating_understanding: 4, rating_activity: 5, rating_discipline: 3, rating_communication: 4 }];
  const preserved = [{ report_id: 41, score: 88.5, rating: 4, rating_understanding: 4, rating_activity: 5, rating_discipline: 3, rating_communication: 4 }];
  assert.deepEqual(assessmentTransferViolations(legacy, preserved), []);
  assert.deepEqual(assessmentTransferViolations(legacy, [{ ...preserved[0], score: null }]), ["activity-score-not-preserved"]);
  assert.deepEqual(assessmentTransferViolations(legacy, [{ ...preserved[0], rating_activity: 2 }]), ["activity-rating-dimension-not-preserved"]);
  assert.deepEqual(assessmentTransferViolations(legacy, []), ["assessed-report-without-activity"]);
});

test("production activity-schema recovery records a private Time Travel checkpoint before any remote DDL or tracked migration apply", () => {
  const script = fs.readFileSync(path.join(root, "scripts/reconcile-production-activity-schema.mjs"), "utf8");
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.match(manifest.scripts["production:reconcile:activity-schema"], /reconcile-production-activity-schema/);
  assert.match(script, /LITTLEWINS_CONFIRM_PRODUCTION_ACTIVITY_SCHEMA_RECONCILIATION/);
  assert.match(script, /PRODUCTION_ACTIVITY_SCHEMA_RECOVERY_POINT_FAILED/);
  assert.match(script, /captureProductionD1RecoveryPoint/);
  assert.doesNotMatch(script, /"d1", "export"/);
  assert.match(script, /captureRecoveryPoint\(\);/);
  assert.match(script, /LITTLEWINS_PRODUCTION_WRITE_WINDOW_CONFIRMED/);
  assert.ok(script.indexOf("captureRecoveryPoint();") < script.indexOf("createRecoveryActivities(preflight.reportsWithAssessmentNoActivity, columnMap);") );
  assert.ok(script.indexOf("createRecoveryActivities(preflight.reportsWithAssessmentNoActivity, columnMap);") < script.indexOf("addMissingColumns(missing);") );
  assert.ok(script.indexOf("captureRecoveryPoint();") < script.indexOf('"d1", "migrations", "apply"'));
  assert.match(script, /Aktivitas pemulihan penilaian sesi sebelumnya/);
  assert.match(script, /const activityColumnMap = columnMap\.get\("report_activities"\)/);
  assert.match(script, /rating: parentRatingExpression\("r"\)/);
  assert.match(script, /PRODUCTION_ACTIVITY_SCHEMA_RECOVERY_ACTIVITY_CREATION_INCOMPLETE/);
  assert.match(script, /verifyAssessmentTransferBeforeClearing\(\)/);
  assert.match(script, /verifyAssessmentTransferFromSnapshot\(preflight\.legacyAssessmentSnapshot\)/);
  assert.match(script, /UPDATE reports SET score = NULL/);
  assert.match(script, /verifyWithReadOnlyProductionVerifier\(\)/);
  assert.doesNotMatch(script, /d1_migrations\s*\([^)]*\)\s*VALUES/i);
  assert.doesNotMatch(script, /INSERT\s+INTO\s+users|UPDATE\s+users|DELETE\s+FROM\s+users/i);
});


test("production D1 FTS-compatible recovery captures and persists a private Time Travel bookmark", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "littlewins-d1-recovery-point-"));
  const expectedBookmark = "00000085-0000024c-00004c6d-8e61117bf38d7adb71b934ebbf891683";
  try {
    const result = captureProductionD1RecoveryPoint({
      runWrangler(args, label) {
        assert.deepEqual(args, ["d1", "time-travel", "info", "littlewins-db", "--config", "wrangler.production.toml"]);
        assert.match(label, /Time Travel recovery point/);
        return `\u001b[33m🚧 Time Traveling...\n⚠️ The current bookmark is '\u001b[0m${expectedBookmark}\u001b[33m'\u001b[0m\n`;
      },
      databaseName: "littlewins-db",
      configFile: "wrangler.production.toml",
      artifactPrefix: "littlewins-test",
      backupDir: directory,
      now: () => new Date("2026-10-11T12:00:00.000Z"),
    });
    const artifact = JSON.parse(fs.readFileSync(result.artifactPath, "utf8"));
    assert.equal(artifact.bookmark, expectedBookmark);
    assert.equal(artifact.status, "verified");
    assert.match(artifact.restoreCommand, /time-travel restore littlewins-db --bookmark=/);
    assert.match(artifact.warning, /not a portable SQL dump/i);
    assert.equal(fs.statSync(result.artifactPath).mode & 0o777, 0o600);
    assert.equal(fs.statSync(directory).mode & 0o777, 0o700);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("production D1 recovery fails closed when Wrangler does not return a verifiable bookmark", () => {
  const directory = path.join(os.tmpdir(), `littlewins-d1-no-bookmark-${process.pid}`);
  fs.rmSync(directory, { recursive: true, force: true });
  assert.throws(() => captureProductionD1RecoveryPoint({
    runWrangler: () => "Time Travel failed: unsupported storage",
    databaseName: "littlewins-db",
    configFile: "wrangler.production.toml",
    artifactPrefix: "littlewins-test",
    backupDir: directory,
  }), /PRODUCTION_D1_TIME_TRAVEL_BOOKMARK_UNVERIFIED/);
  assert.equal(fs.existsSync(directory), false);
});
