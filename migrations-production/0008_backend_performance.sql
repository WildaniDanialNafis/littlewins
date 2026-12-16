PRAGMA foreign_keys = ON;

-- The earlier migrations already provide the scoped report indexes.
-- Remove duplicate cursor indexes introduced by the previous hardening layer
-- so writes do not maintain two equivalent B-trees.
DROP INDEX IF EXISTS idx_reports_student_status_cursor;
DROP INDEX IF EXISTS idx_reports_teacher_status_cursor;
DROP INDEX IF EXISTS idx_reports_class_status_cursor;

-- Stable global keyset pagination and status-filtered admin queries.
CREATE INDEX IF NOT EXISTS idx_reports_status_date_id
  ON reports(status, report_date DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_reports_date_id
  ON reports(report_date DESC, id DESC);

PRAGMA optimize;
