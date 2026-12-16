PRAGMA foreign_keys = ON;

ALTER TABLE users ADD COLUMN session_version INTEGER NOT NULL DEFAULT 1;
ALTER TABLE users ADD COLUMN last_login_at TEXT;

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  key TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  blocked_until INTEGER,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_blocked
ON auth_rate_limits(blocked_until, updated_at);

CREATE TABLE IF NOT EXISTS class_students (
  class_id INTEGER NOT NULL,
  student_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (class_id, student_id),
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_class_students_student
ON class_students(student_id, class_id);

CREATE TABLE IF NOT EXISTS class_teachers (
  class_id INTEGER NOT NULL,
  teacher_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (class_id, teacher_id),
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_class_teachers_teacher
ON class_teachers(teacher_id, class_id);

-- Backfill the relationships that are already proven by historical reports.
INSERT OR IGNORE INTO class_students(class_id, student_id)
SELECT DISTINCT class_id, student_id FROM reports;

INSERT OR IGNORE INTO class_teachers(class_id, teacher_id)
SELECT DISTINCT class_id, teacher_id FROM reports;

-- Report queries are consistently ordered by date + id for stable cursor pagination.
CREATE INDEX IF NOT EXISTS idx_reports_student_status_cursor
ON reports(student_id, status, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_teacher_status_cursor
ON reports(teacher_id, status, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_class_status_cursor
ON reports(class_id, status, report_date DESC, id DESC);

CREATE TABLE IF NOT EXISTS aggregate_versions (
  aggregate_type TEXT NOT NULL,
  aggregate_id INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (aggregate_type, aggregate_id)
);

CREATE INDEX IF NOT EXISTS idx_outbox_retry
ON outbox_events(status, available_at, attempts, id);
