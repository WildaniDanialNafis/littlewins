PRAGMA foreign_keys = ON;

-- One session contains activities. Each activity owns one score and four ratings.
ALTER TABLE report_activities ADD COLUMN rating_understanding INTEGER CHECK (rating_understanding IS NULL OR rating_understanding BETWEEN 1 AND 5);
ALTER TABLE report_activities ADD COLUMN rating_activity INTEGER CHECK (rating_activity IS NULL OR rating_activity BETWEEN 1 AND 5);
ALTER TABLE report_activities ADD COLUMN rating_discipline INTEGER CHECK (rating_discipline IS NULL OR rating_discipline BETWEEN 1 AND 5);
ALTER TABLE report_activities ADD COLUMN rating_communication INTEGER CHECK (rating_communication IS NULL OR rating_communication BETWEEN 1 AND 5);

-- Materials belong to an activity. Keep report_id for existing ownership semantics.
ALTER TABLE report_materials ADD COLUMN activity_id INTEGER REFERENCES report_activities(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_report_materials_activity ON report_materials(activity_id);

-- Preserve existing data at the new activity scope by copying legacy session ratings
-- into every legacy activity. The application no longer reads session-level values.
UPDATE report_activities
SET
  rating_understanding = (SELECT r.rating_understanding FROM reports r WHERE r.id = report_activities.report_id),
  rating_activity = (SELECT r.rating_activity FROM reports r WHERE r.id = report_activities.report_id),
  rating_discipline = (SELECT r.rating_discipline FROM reports r WHERE r.id = report_activities.report_id),
  rating_communication = (SELECT r.rating_communication FROM reports r WHERE r.id = report_activities.report_id),
  score = COALESCE(score, (SELECT r.score FROM reports r WHERE r.id = report_activities.report_id))
WHERE rating_understanding IS NULL
   OR rating_activity IS NULL
   OR rating_discipline IS NULL
   OR rating_communication IS NULL
   OR score IS NULL;

UPDATE report_materials
SET activity_id = (
  SELECT MIN(a.id) FROM report_activities a WHERE a.report_id = report_materials.report_id
)
WHERE activity_id IS NULL;

-- Retire session-level assessments at the data layer while retaining the physical columns
-- for SQLite migration-history compatibility. All active reads/writes are activity-scoped.
UPDATE reports
SET score = NULL,
    rating_understanding = NULL,
    rating_activity = NULL,
    rating_discipline = NULL,
    rating_communication = NULL;

PRAGMA optimize;
