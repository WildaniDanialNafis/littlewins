import test from "node:test";
import assert from "node:assert/strict";
import { assertReportChildCounts, countReportMaterials } from "../../scripts/report-aggregate-contract.mjs";

test("counts materials nested under each activity", () => {
  const aggregate = {
    report: { id: 9 },
    activities: [
      { id: 1, materials: [{ title: "A" }] },
      { id: 2, materials: [{ title: "B" }, { title: "C" }] },
    ],
  };
  assert.equal(countReportMaterials(aggregate), 3);
  assert.deepEqual(assertReportChildCounts(aggregate, 2, 3, "VALID_AGGREGATE"), {
    activities: 2,
    materials: 3,
  });
});

test("accepts an empty activity list with zero materials", () => {
  assert.deepEqual(assertReportChildCounts({ activities: [] }, 0, 0, "EMPTY_AGGREGATE"), {
    activities: 0,
    materials: 0,
  });
});

test("rejects missing activity collections and missing per-activity materials", () => {
  assert.throws(() => countReportMaterials({ report: { id: 1 } }), /REPORT_ACTIVITIES_SHAPE_INVALID/);
  assert.throws(() => countReportMaterials({ activities: [{ id: 1 }] }), /ACTIVITY_MATERIALS_SHAPE_INVALID:0/);
});

test("rejects incorrect nested counts with a diagnostic contract label", () => {
  const aggregate = { activities: [{ materials: [] }] };
  assert.throws(
    () => assertReportChildCounts(aggregate, 2, 1, "E2E_CREATE"),
    /E2E_CREATE:EXPECTED_ACTIVITIES_2_MATERIALS_1_GOT_1_0/,
  );
});

test("rejects the retired top-level materials property", () => {
  assert.throws(
    () => assertReportChildCounts({ activities: [], materials: [] }, 0, 0, "OLD_SHAPE"),
    /OLD_SHAPE:RETIRED_TOP_LEVEL_MATERIALS_FIELD/,
  );
});

test("rejects invalid expected counts and missing labels", () => {
  assert.throws(() => assertReportChildCounts({ activities: [] }, -1, 0, "INVALID"), /EXPECTED_ACTIVITY_COUNT_INVALID/);
  assert.throws(() => assertReportChildCounts({ activities: [] }, 0, Number.NaN, "INVALID"), /EXPECTED_MATERIAL_COUNT_INVALID/);
  assert.throws(() => assertReportChildCounts({ activities: [] }, 0, 0, "  "), /REPORT_CONTRACT_LABEL_REQUIRED/);
});
