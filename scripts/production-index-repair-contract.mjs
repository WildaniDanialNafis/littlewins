export const TARGET_INDEX = "idx_report_materials_activity";
export const TARGET_TABLE = "report_materials";
export const TARGET_COLUMN = "activity_id";
export const REQUIRED_DATA_CHECKS = Object.freeze([
  "legacy_report_assessments",
  "materials_without_activity",
  "materials_cross_report_activity",
  "reports_missing_search_projection",
]);

export function classifyIndexRepairPreflight({ indexRows, columnRows, dataRows }) {
  const index = indexRows.find((row) => String(row?.name ?? "") === TARGET_INDEX);
  if (index) {
    const sql = String(index.sql ?? "").replace(/[`"[\]]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
    if (!sql.includes("on report_materials(activity_id)") && !sql.includes("on report_materials (activity_id)")) {
      throw new Error("PRODUCTION_INDEX_REPAIR_EXISTING_INDEX_DEFINITION_MISMATCH");
    }
    return { state: "already-present" };
  }

  if (!columnRows.some((row) => String(row?.name ?? "") === TARGET_COLUMN)) {
    throw new Error("PRODUCTION_INDEX_REPAIR_REQUIRED_COLUMN_MISSING:report_materials.activity_id");
  }

  const byName = new Map(dataRows.map((row) => [String(row?.check_name ?? ""), Number(row?.violations)]));
  const missingChecks = REQUIRED_DATA_CHECKS.filter((name) => !byName.has(name) || !Number.isFinite(byName.get(name)));
  if (missingChecks.length) {
    throw new Error(`PRODUCTION_INDEX_REPAIR_DATA_CHECKS_MISSING:${missingChecks.join(",")}`);
  }
  const violations = REQUIRED_DATA_CHECKS.filter((name) => byName.get(name) !== 0)
    .map((name) => `${name}=${byName.get(name)}`);
  if (violations.length) {
    throw new Error(`PRODUCTION_INDEX_REPAIR_DATA_STATE_FAILED:${violations.join(",")}`);
  }

  return { state: "repair-required" };
}

export function indexColumnMatches(rows) {
  return rows.length === 1 && String(rows[0]?.name ?? "") === TARGET_COLUMN;
}
