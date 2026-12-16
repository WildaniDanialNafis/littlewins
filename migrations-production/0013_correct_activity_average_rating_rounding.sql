PRAGMA foreign_keys = ON;

-- SQLite performs integer division when both operands are integers. The old
-- ROUND(sum / count) therefore truncated before rounding (e.g. 18 / 4 -> 4).
-- Force floating-point division so stored compatibility ratings match the
-- average of the activity's preserved rating dimensions.
UPDATE report_activities
SET rating = ROUND(
  1.0 * (
    COALESCE(rating_understanding, 0) +
    COALESCE(rating_activity, 0) +
    COALESCE(rating_discipline, 0) +
    COALESCE(rating_communication, 0)
  ) / NULLIF(
    (rating_understanding IS NOT NULL) +
    (rating_activity IS NOT NULL) +
    (rating_discipline IS NOT NULL) +
    (rating_communication IS NOT NULL),
    0
  )
)
WHERE rating_understanding IS NOT NULL
   OR rating_activity IS NOT NULL
   OR rating_discipline IS NOT NULL
   OR rating_communication IS NOT NULL;

-- The compatibility rating on each material follows the activity to which it
-- is linked; the application calculates live aggregates from dimensions.
UPDATE report_materials
SET rating = (
  SELECT a.rating
  FROM report_activities a
  WHERE a.id = report_materials.activity_id
    AND a.report_id = report_materials.report_id
)
WHERE activity_id IS NOT NULL
  AND EXISTS (
    SELECT 1
    FROM report_activities a
    WHERE a.id = report_materials.activity_id
      AND a.report_id = report_materials.report_id
      AND a.rating IS NOT NULL
  );

PRAGMA optimize;
