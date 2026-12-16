PRAGMA foreign_keys = ON;

-- Store assessment at the activity/material level so one meeting can contain
-- multiple learning items without forcing separate reports.
ALTER TABLE report_activities ADD COLUMN score REAL CHECK (score IS NULL OR score BETWEEN 0 AND 100);
ALTER TABLE report_activities ADD COLUMN rating INTEGER CHECK (rating IS NULL OR rating BETWEEN 1 AND 5);
ALTER TABLE report_materials ADD COLUMN score REAL CHECK (score IS NULL OR score BETWEEN 0 AND 100);
ALTER TABLE report_materials ADD COLUMN rating INTEGER CHECK (rating IS NULL OR rating BETWEEN 1 AND 5);

-- Preserve the meaning of legacy records by carrying the existing session
-- score/rating into every legacy child item until it is individually edited.
UPDATE report_activities
SET
  score = (SELECT r.score FROM reports r WHERE r.id = report_activities.report_id),
  rating = (SELECT ROUND((COALESCE(r.rating_understanding, 0) + COALESCE(r.rating_activity, 0) + COALESCE(r.rating_discipline, 0) + COALESCE(r.rating_communication, 0)) / NULLIF((r.rating_understanding IS NOT NULL) + (r.rating_activity IS NOT NULL) + (r.rating_discipline IS NOT NULL) + (r.rating_communication IS NOT NULL), 0)) FROM reports r WHERE r.id = report_activities.report_id)
WHERE score IS NULL AND rating IS NULL;

UPDATE report_materials
SET
  score = (SELECT r.score FROM reports r WHERE r.id = report_materials.report_id),
  rating = (SELECT ROUND((COALESCE(r.rating_understanding, 0) + COALESCE(r.rating_activity, 0) + COALESCE(r.rating_discipline, 0) + COALESCE(r.rating_communication, 0)) / NULLIF((r.rating_understanding IS NOT NULL) + (r.rating_activity IS NOT NULL) + (r.rating_discipline IS NOT NULL) + (r.rating_communication IS NOT NULL), 0)) FROM reports r WHERE r.id = report_materials.report_id)
WHERE score IS NULL AND rating IS NULL;

PRAGMA optimize;
