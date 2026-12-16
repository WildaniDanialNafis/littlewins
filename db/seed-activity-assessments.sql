-- LittleWins activity-scoped assessment seed. Idempotent and intentionally bounded.
-- Existing sessions start with sensible activity-level values; users may edit each activity independently.
UPDATE report_activities
SET
  score = COALESCE(score, (SELECT r.score FROM reports r WHERE r.id = report_activities.report_id)),
  rating_understanding = COALESCE(rating_understanding, (SELECT r.rating_understanding FROM reports r WHERE r.id = report_activities.report_id)),
  rating_activity = COALESCE(rating_activity, (SELECT r.rating_activity FROM reports r WHERE r.id = report_activities.report_id)),
  rating_discipline = COALESCE(rating_discipline, (SELECT r.rating_discipline FROM reports r WHERE r.id = report_activities.report_id)),
  rating_communication = COALESCE(rating_communication, (SELECT r.rating_communication FROM reports r WHERE r.id = report_activities.report_id))
WHERE score IS NULL
   OR rating_understanding IS NULL
   OR rating_activity IS NULL
   OR rating_discipline IS NULL
   OR rating_communication IS NULL;

-- Materials belong to an activity. Legacy material rows without an explicit parent
-- are attached to the first activity of their session. New writes always store activity_id.
UPDATE report_materials
SET activity_id = (
  SELECT MIN(a.id) FROM report_activities a WHERE a.report_id = report_materials.report_id
)
WHERE activity_id IS NULL;

-- The active application model has no session-level score/rating.
UPDATE reports
SET score = NULL,
    rating_understanding = NULL,
    rating_activity = NULL,
    rating_discipline = NULL,
    rating_communication = NULL;

PRAGMA optimize;
