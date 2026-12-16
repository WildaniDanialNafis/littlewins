import fs from "node:fs";

export const EXPECTED_PRODUCTION_MIGRATIONS = Object.freeze([
  "0001_initial.sql",
  "0002_backend_performance.sql",
  "0003_backend_advanced.sql",
  "0004_backend_hardening.sql",
  "0005_data_integrity.sql",
  "0006_remove_class_membership.sql",
  "0007_simplify_transactional_model.sql",
  "0008_backend_performance.sql",
  "0009_meeting_number_overrides.sql",
  "0010_reports_search_fts.sql",
  "0011_learning_item_assessments.sql",
  "0012_activity_scoped_assessments.sql",
  "0013_correct_activity_average_rating_rounding.sql",
]);

export function verifyProductionMigrationInventory(root) {
  const directory = `${root}/migrations-production`;
  const actual = fs.readdirSync(directory)
    .filter((name) => name.endsWith(".sql"))
    .sort();
  const expected = [...EXPECTED_PRODUCTION_MIGRATIONS].sort();
  if (actual.length !== expected.length || actual.some((name, index) => name !== expected[index])) {
    const expectedText = expected.join(",");
    const actualText = actual.join(",") || "none";
    throw new Error(`PRODUCTION_MIGRATION_BASELINE_CHANGED_REQUIRES_REVIEW:expected=${expectedText}:actual=${actualText}`);
  }
  return actual;
}

export function classifyProductionMigrationStatus(output, { historyState = "unknown" } = {}) {
  const normalized = String(output ?? "");
  if (/No migrations to apply!/i.test(normalized)) {
    return Object.freeze({ state: "clean", pending: Object.freeze([]) });
  }

  const pending = [...new Set(normalized.match(/\b[A-Za-z0-9_-]+\.sql\b/g) ?? [])].sort();
  if (pending.length === 0) {
    throw new Error(`PRODUCTION_MIGRATION_STATUS_UNRECOGNIZED:${normalized.replace(/[\r\n]+/g, " ").slice(0, 500)}`);
  }

  const expected = [...EXPECTED_PRODUCTION_MIGRATIONS].sort();
  if (pending.length === expected.length && pending.every((name, index) => name === expected[index])) {
    if (historyState !== "absent" && historyState !== "empty") {
      throw new Error(`PRODUCTION_MIGRATION_HISTORY_NOT_EMPTY_OR_UNKNOWN:${historyState}:deploy_refused`);
    }
    return Object.freeze({ state: "untracked-final-snapshot", pending: Object.freeze(pending), historyState });
  }

  throw new Error(`PRODUCTION_MIGRATION_LEDGER_PARTIAL:pending=${pending.join(",")}:deploy_refused`);
}
