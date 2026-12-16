import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  TARGET_INDEX,
  TARGET_TABLE,
  TARGET_COLUMN,
  REQUIRED_DATA_CHECKS,
  classifyIndexRepairPreflight,
  indexColumnMatches,
} from "../../scripts/production-index-repair-contract.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cleanData = REQUIRED_DATA_CHECKS.map((check_name) => ({ check_name, violations: 0 }));

function preflight(overrides = {}) {
  return classifyIndexRepairPreflight({
    indexRows: [],
    columnRows: [{ name: TARGET_COLUMN }],
    dataRows: cleanData,
    ...overrides,
  });
}

test("index repair requires exactly the missing final-schema index and returns a repair-needed state", () => {
  assert.deepEqual(preflight(), { state: "repair-required" });
  assert.equal(TARGET_INDEX, "idx_report_materials_activity");
  assert.equal(TARGET_TABLE, "report_materials");
  assert.equal(TARGET_COLUMN, "activity_id");
});

test("index repair is a no-op when the expected named index is already correct", () => {
  assert.deepEqual(preflight({
    indexRows: [{ name: TARGET_INDEX, sql: "CREATE INDEX idx_report_materials_activity ON report_materials(activity_id)" }],
  }), { state: "already-present" });
});

test("index repair accepts an equivalent SQLite index definition using bracketed identifiers", () => {
  assert.deepEqual(preflight({
    indexRows: [{
      name: TARGET_INDEX,
      sql: "CREATE INDEX [idx_report_materials_activity] ON [report_materials]([activity_id])",
    }],
  }), { state: "already-present" });
});

test("index repair rejects an existing index name whose definition differs", () => {
  assert.throws(() => preflight({
    indexRows: [{ name: TARGET_INDEX, sql: "CREATE INDEX idx_report_materials_activity ON report_materials(report_id)" }],
  }), /PRODUCTION_INDEX_REPAIR_EXISTING_INDEX_DEFINITION_MISMATCH/);
});

test("index repair fails closed if its source column is absent", () => {
  assert.throws(() => preflight({ columnRows: [] }), /PRODUCTION_INDEX_REPAIR_REQUIRED_COLUMN_MISSING/);
});

test("index repair fails closed if any expected migration data check is missing", () => {
  assert.throws(() => preflight({ dataRows: cleanData.slice(0, -1) }), /PRODUCTION_INDEX_REPAIR_DATA_CHECKS_MISSING/);
});

test("index repair fails closed when data invariants are nonzero", () => {
  const rows = cleanData.map((row) => ({ ...row }));
  rows.find((row) => row.check_name === "materials_without_activity").violations = 2;
  assert.throws(() => preflight({ dataRows: rows }), /materials_without_activity=2/);
});

test("postcheck requires a single-column activity_id index", () => {
  assert.equal(indexColumnMatches([{ seqno: 0, name: "activity_id" }]), true);
  assert.equal(indexColumnMatches([{ seqno: 0, name: "report_id" }]), false);
  assert.equal(indexColumnMatches([]), false);
});

test("production repair script requires explicit confirmation, records a D1 recovery point before DDL, and only creates one index", () => {
  const script = fs.readFileSync(path.join(root, "scripts/repair-production-activity-index.mjs"), "utf8");
  const verifyScript = fs.readFileSync(path.join(root, "scripts/verify-production.mjs"), "utf8");
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.match(manifest.scripts["production:repair:activity-index"], /repair-production-activity-index/);
  assert.match(script, /CLOUDFLARE_API_TOKEN_MISSING/);
  assert.match(script, /LITTLEWINS_CONFIRM_PRODUCTION_INDEX_REPAIR/);
  assert.match(script, /PRODUCTION_INDEX_REPAIR_REQUIRED_TABLES_MISSING/);
  assert.match(script, /PRODUCTION_INDEX_REPAIR_REQUIRED_COLUMNS_MISSING_/);
  assert.match(script, /PRODUCTION_INDEX_REPAIR_REQUIRED_TRIGGERS_MISSING/);
  assert.match(script, /PRODUCTION_INDEX_REPAIR_ACTIVE_ADMIN_MISSING/);
  assert.match(script, /for \(const table of Object\.keys\(REQUIRED_COLUMNS\)\)/);
  assert.doesNotMatch(script, /columnQueries\.join\(" UNION ALL "\)/);
  assert.match(verifyScript, /for \(const table of Object\.keys\(REQUIRED_COLUMNS\)\)/);
  assert.doesNotMatch(verifyScript, /columnQueries\.join\(" UNION ALL "\)/);
  assert.match(script, /captureProductionD1RecoveryPoint/);
  assert.match(script, /PRODUCTION_INDEX_REPAIR_RECOVERY_POINT_FAILED/);
  assert.doesNotMatch(script, /"d1", "export"/);
  assert.ok(script.indexOf("captureProductionD1RecoveryPoint({") < script.indexOf('`--command=CREATE INDEX IF NOT EXISTS'));
  assert.match(script, /CREATE INDEX IF NOT EXISTS \$\{TARGET_INDEX\} ON \$\{TARGET_TABLE\}\(\$\{TARGET_COLUMN\}\)/);
  assert.doesNotMatch(script, /d1\s+migrations\s+apply/i);
  assert.doesNotMatch(script, /\b(?:INSERT|UPDATE|DELETE|REPLACE)\s+INTO?\s+users\b/i);
});
