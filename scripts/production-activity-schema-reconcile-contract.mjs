import { EXPECTED_PRODUCTION_MIGRATIONS } from "./production-migration-gate.mjs";

export const TARGET_INDEX = "idx_report_materials_activity";
export const MIGRATIONS_11_12 = Object.freeze([
  "0011_learning_item_assessments.sql",
  "0012_activity_scoped_assessments.sql",
]);
export const MIGRATION_13 = "0013_correct_activity_average_rating_rounding.sql";
export const MIGRATIONS_11_13 = Object.freeze([...MIGRATIONS_11_12, MIGRATION_13]);
export const MIGRATION_12_COLUMNS = Object.freeze([
  "report_activities.rating_understanding",
  "report_activities.rating_activity",
  "report_activities.rating_discipline",
  "report_activities.rating_communication",
  "report_materials.activity_id",
]);

export const ACTIVITY_MIGRATION_COLUMNS = Object.freeze({
  report_activities: Object.freeze([
    "score",
    "rating",
    "rating_understanding",
    "rating_activity",
    "rating_discipline",
    "rating_communication",
  ]),
  report_materials: Object.freeze(["score", "rating", "activity_id"]),
});

export const ACTIVITY_MIGRATION_COLUMN_DEFINITIONS = Object.freeze({
  report_activities: Object.freeze({
    score: "score REAL CHECK (score IS NULL OR score BETWEEN 0 AND 100)",
    rating: "rating INTEGER CHECK (rating IS NULL OR rating BETWEEN 1 AND 5)",
    rating_understanding: "rating_understanding INTEGER CHECK (rating_understanding IS NULL OR rating_understanding BETWEEN 1 AND 5)",
    rating_activity: "rating_activity INTEGER CHECK (rating_activity IS NULL OR rating_activity BETWEEN 1 AND 5)",
    rating_discipline: "rating_discipline INTEGER CHECK (rating_discipline IS NULL OR rating_discipline BETWEEN 1 AND 5)",
    rating_communication: "rating_communication INTEGER CHECK (rating_communication IS NULL OR rating_communication BETWEEN 1 AND 5)",
  }),
  report_materials: Object.freeze({
    score: "score REAL CHECK (score IS NULL OR score BETWEEN 0 AND 100)",
    rating: "rating INTEGER CHECK (rating IS NULL OR rating BETWEEN 1 AND 5)",
    activity_id: "activity_id INTEGER REFERENCES report_activities(id) ON DELETE CASCADE",
  }),
});

function sortedEqual(left, right) {
  const a = [...left].sort();
  const b = [...right].sort();
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

export function flattenMissingActivityColumns(missingByTable) {
  return Object.entries(missingByTable)
    .flatMap(([table, columns]) => columns.map((column) => `${table}.${column}`))
    .sort();
}

export function classifyActivitySchemaReconciliation({ migrationOutput, historyState, missingColumns, targetIndexPresent }) {
  const output = String(migrationOutput ?? "");
  const missing = [...missingColumns].sort();
  const allExpected = EXPECTED_PRODUCTION_MIGRATIONS;

  if (/No migrations to apply!/i.test(output)) {
    if (missing.length > 0) {
      throw new Error("PRODUCTION_ACTIVITY_SCHEMA_LEDGER_CLEAN_BUT_COLUMNS_MISSING");
    }
    if (targetIndexPresent) return Object.freeze({ mode: "already-final", pending: Object.freeze([]) });
    return Object.freeze({ mode: "repair-index-only", pending: Object.freeze([]) });
  }

  const pending = [...new Set(output.match(/\b[A-Za-z0-9_-]+\.sql\b/g) ?? [])].sort();
  if (pending.length === 0) {
    throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_MIGRATION_STATUS_UNRECOGNIZED:${output.replace(/[\r\n]+/g, " ").slice(0, 300)}`);
  }

  if (sortedEqual(pending, allExpected)) {
    if (historyState !== "absent" && historyState !== "empty") {
      throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_UNTRACKED_HISTORY_UNSAFE:${historyState}`);
    }
    return Object.freeze({ mode: "reconcile-untracked-snapshot", pending: Object.freeze(pending) });
  }

  if (sortedEqual(pending, MIGRATIONS_11_13)) {
    if (historyState !== "nonempty") {
      throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_TRACKED_HISTORY_UNSAFE:${historyState}`);
    }
    const expectedMissing = Object.entries(ACTIVITY_MIGRATION_COLUMNS)
      .flatMap(([table, columns]) => columns.map((column) => `${table}.${column}`))
      .sort();
    if (!sortedEqual(missing, expectedMissing) || targetIndexPresent) {
      throw new Error("PRODUCTION_ACTIVITY_SCHEMA_TRACKED_MIGRATIONS_REQUIRE_PRISTINE_0011_0013_STATE");
    }
    return Object.freeze({ mode: "apply-tracked-migrations", pending: Object.freeze(pending) });
  }

  if (sortedEqual(pending, MIGRATIONS_11_12)) {
    if (historyState !== "nonempty") {
      throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_TRACKED_HISTORY_UNSAFE:${historyState}`);
    }
    const expectedMissing = Object.entries(ACTIVITY_MIGRATION_COLUMNS)
      .flatMap(([table, columns]) => columns.map((column) => `${table}.${column}`))
      .sort();
    if (!sortedEqual(missing, expectedMissing) || targetIndexPresent) {
      throw new Error("PRODUCTION_ACTIVITY_SCHEMA_TRACKED_MIGRATIONS_REQUIRE_PRISTINE_0011_0012_STATE");
    }
    return Object.freeze({ mode: "apply-tracked-migrations", pending: Object.freeze(pending) });
  }

  if (sortedEqual(pending, ["0012_activity_scoped_assessments.sql", MIGRATION_13])) {
    if (historyState !== "nonempty") {
      throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_TRACKED_HISTORY_UNSAFE:${historyState}`);
    }
    if (!sortedEqual(missing, MIGRATION_12_COLUMNS) || targetIndexPresent) {
      throw new Error("PRODUCTION_ACTIVITY_SCHEMA_TRACKED_MIGRATIONS_0012_0013_REQUIRE_PRISTINE_STATE");
    }
    return Object.freeze({ mode: "apply-tracked-migrations", pending: Object.freeze(pending) });
  }

  if (sortedEqual(pending, ["0012_activity_scoped_assessments.sql"])) {
    if (historyState !== "nonempty") {
      throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_TRACKED_HISTORY_UNSAFE:${historyState}`);
    }
    if (!sortedEqual(missing, MIGRATION_12_COLUMNS) || targetIndexPresent) {
      throw new Error("PRODUCTION_ACTIVITY_SCHEMA_TRACKED_MIGRATION_0012_REQUIRES_PRISTINE_STATE");
    }
    return Object.freeze({ mode: "apply-tracked-migrations", pending: Object.freeze(pending) });
  }

  if (sortedEqual(pending, [MIGRATION_13])) {
    if (historyState !== "nonempty") {
      throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_TRACKED_HISTORY_UNSAFE:${historyState}`);
    }
    if (missing.length !== 0 || !targetIndexPresent) {
      throw new Error("PRODUCTION_ACTIVITY_SCHEMA_TRACKED_MIGRATION_0013_REQUIRES_FINAL_0011_0012_STATE");
    }
    return Object.freeze({ mode: "apply-tracked-migrations", pending: Object.freeze(pending) });
  }

  throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_PARTIAL_MIGRATION_LEDGER:${pending.join(",")}`);
}

export function validateMissingActivityColumns(missingByTable, requiredColumns) {
  const allowed = new Map(Object.entries(ACTIVITY_MIGRATION_COLUMNS).map(([table, columns]) => [table, new Set(columns)]));
  const unexpected = [];
  for (const [table, columns] of Object.entries(missingByTable)) {
    const tableAllowed = allowed.get(table) ?? new Set();
    for (const column of columns) {
      if (!tableAllowed.has(column)) unexpected.push(`${table}.${column}`);
    }
  }
  const requiredTables = Object.keys(requiredColumns);
  for (const table of requiredTables) {
    if (!Object.hasOwn(missingByTable, table)) unexpected.push(`${table}.<column-inspection-missing>`);
  }
  if (unexpected.length) {
    throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_UNEXPECTED_COLUMNS_MISSING:${unexpected.sort().join(",")}`);
  }
  return flattenMissingActivityColumns(missingByTable);
}

export function preflightAssessmentSafety({
  reportsWithAssessmentNoActivity,
  recoverableReportsWithoutActivity = 0,
  conflicts,
  materialLinkViolations,
}) {
  const violations = [];
  const orphanCount = Number(reportsWithAssessmentNoActivity);
  const recoverableCount = Number(recoverableReportsWithoutActivity);
  if (!Number.isSafeInteger(orphanCount) || orphanCount < 0
    || !Number.isSafeInteger(recoverableCount) || recoverableCount < 0
    || recoverableCount > orphanCount) {
    violations.push("REPORT_ASSESSMENT_RECOVERY_COUNT_INVALID");
  } else if (orphanCount - recoverableCount !== 0) {
    violations.push(`REPORT_ASSESSMENTS_WITHOUT_ACTIVITY=${orphanCount - recoverableCount}`);
  }
  if (Number(conflicts) !== 0) violations.push(`EXISTING_ACTIVITY_ASSESSMENT_CONFLICTS=${conflicts}`);
  if (Number(materialLinkViolations) !== 0) violations.push(`EXISTING_MATERIAL_ACTIVITY_LINK_VIOLATIONS=${materialLinkViolations}`);
  if (violations.length) throw new Error(`PRODUCTION_ACTIVITY_SCHEMA_DATA_PRESERVATION_BLOCKED:${violations.join(",")}`);
  return true;
}


export function assessmentTransferViolations(legacyAssessmentRows, activityRows) {
  const byReport = new Map();
  for (const activity of activityRows) {
    const reportId = String(activity?.report_id ?? "");
    if (!reportId) continue;
    const rows = byReport.get(reportId) ?? [];
    rows.push(activity);
    byReport.set(reportId, rows);
  }

  const violations = [];
  const numberOrNull = (value) => value === null || value === undefined || value === "" ? null : Number(value);
  const ratings = ["rating_understanding", "rating_activity", "rating_discipline", "rating_communication"];

  for (const legacy of legacyAssessmentRows) {
    const reportId = String(legacy?.id ?? "");
    const children = byReport.get(reportId) ?? [];
    if (!reportId || !children.length) {
      violations.push("assessed-report-without-activity");
      continue;
    }

    const expectedScore = numberOrNull(legacy.score);
    const dimensionValues = ratings.map((column) => numberOrNull(legacy[column]));
    const presentRatings = dimensionValues.filter((value) => value !== null);
    const expectedAverageRating = presentRatings.length
      ? Math.floor(presentRatings.reduce((sum, value) => sum + value, 0) / presentRatings.length + 0.5)
      : null;

    for (const child of children) {
      if (expectedScore !== null) {
        const actualScore = numberOrNull(child.score);
        if (actualScore === null || !Number.isFinite(actualScore) || Math.abs(actualScore - expectedScore) > 0.000001) {
          violations.push("activity-score-not-preserved");
        }
      }
      if (expectedAverageRating !== null && numberOrNull(child.rating) !== expectedAverageRating) {
        violations.push("activity-average-rating-not-preserved");
      }
      ratings.forEach((column, index) => {
        const expected = dimensionValues[index];
        if (expected !== null && numberOrNull(child[column]) !== expected) {
          violations.push("activity-rating-dimension-not-preserved");
        }
      });
    }
  }

  return violations;
}
