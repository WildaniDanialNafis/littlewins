/**
 * Runtime contract checks for the canonical report aggregate API shape.
 * Materials and assessment ratings belong to activities, never to the report root.
 */
export function countReportMaterials(aggregate) {
  if (!Array.isArray(aggregate?.activities)) {
    throw new Error("REPORT_ACTIVITIES_SHAPE_INVALID");
  }

  return aggregate.activities.reduce((total, activity, index) => {
    if (!activity || !Array.isArray(activity.materials)) {
      throw new Error(`ACTIVITY_MATERIALS_SHAPE_INVALID:${index}`);
    }
    return total + activity.materials.length;
  }, 0);
}

export function assertReportChildCounts(aggregate, expectedActivities, expectedMaterials, label) {
  if (!Number.isSafeInteger(expectedActivities) || expectedActivities < 0) {
    throw new TypeError("EXPECTED_ACTIVITY_COUNT_INVALID");
  }
  if (!Number.isSafeInteger(expectedMaterials) || expectedMaterials < 0) {
    throw new TypeError("EXPECTED_MATERIAL_COUNT_INVALID");
  }
  if (typeof label !== "string" || !label.trim()) {
    throw new TypeError("REPORT_CONTRACT_LABEL_REQUIRED");
  }

  const activityCount = aggregate?.activities?.length;
  const materialCount = countReportMaterials(aggregate);
  if (activityCount !== expectedActivities || materialCount !== expectedMaterials) {
    throw new Error(
      `${label}:EXPECTED_ACTIVITIES_${expectedActivities}_MATERIALS_${expectedMaterials}_GOT_${activityCount}_${materialCount}`,
    );
  }
  if (Object.hasOwn(aggregate, "materials")) {
    throw new Error(`${label}:RETIRED_TOP_LEVEL_MATERIALS_FIELD`);
  }
  return { activities: activityCount, materials: materialCount };
}
