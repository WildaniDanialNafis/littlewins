PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
  full_name TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  session_version INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS classes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  teacher_id INTEGER NOT NULL,
  class_id INTEGER NOT NULL,
  program_id INTEGER NOT NULL,
  subject TEXT NOT NULL,
  report_date TEXT NOT NULL,
  duration INTEGER CHECK (duration IS NULL OR duration > 0),
  rating_understanding INTEGER CHECK (rating_understanding IS NULL OR rating_understanding BETWEEN 1 AND 5),
  rating_activity INTEGER CHECK (rating_activity IS NULL OR rating_activity BETWEEN 1 AND 5),
  rating_discipline INTEGER CHECK (rating_discipline IS NULL OR rating_discipline BETWEEN 1 AND 5),
  rating_communication INTEGER CHECK (rating_communication IS NULL OR rating_communication BETWEEN 1 AND 5),
  score REAL CHECK (score IS NULL OR score BETWEEN 0 AND 100),
  attendance TEXT NOT NULL DEFAULT 'present' CHECK (attendance IN ('present', 'late', 'absent', 'excused')),
  homework TEXT,
  teacher_note TEXT,
  recommendation TEXT,
  summary TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE RESTRICT,
  FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS meeting_number_overrides (
  student_id INTEGER NOT NULL,
  meeting_date TEXT NOT NULL CHECK (meeting_date = date(meeting_date)),
  meeting_number INTEGER NOT NULL CHECK (meeting_number > 0 AND meeting_number <= 10000),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, meeting_date),
  UNIQUE (student_id, meeting_number),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS report_activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL,
  activity TEXT NOT NULL,
  score REAL CHECK (score IS NULL OR score BETWEEN 0 AND 100),
  rating INTEGER CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
  rating_understanding INTEGER CHECK (rating_understanding IS NULL OR rating_understanding BETWEEN 1 AND 5),
  rating_activity INTEGER CHECK (rating_activity IS NULL OR rating_activity BETWEEN 1 AND 5),
  rating_discipline INTEGER CHECK (rating_discipline IS NULL OR rating_discipline BETWEEN 1 AND 5),
  rating_communication INTEGER CHECK (rating_communication IS NULL OR rating_communication BETWEEN 1 AND 5),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS report_materials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL,
  activity_id INTEGER,
  material TEXT NOT NULL,
  score REAL CHECK (score IS NULL OR score BETWEEN 0 AND 100),
  rating INTEGER CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  FOREIGN KEY (activity_id) REFERENCES report_activities(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS report_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL,
  photo TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  key TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  blocked_until INTEGER,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_role_active ON users(role, is_active);
CREATE INDEX IF NOT EXISTS idx_users_role_name ON users(role, full_name COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS idx_reports_student_status_date ON reports(student_id, status, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_teacher_date ON reports(teacher_id, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_teacher_status_date ON reports(teacher_id, status, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_class_date ON reports(class_id, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_class_status_date ON reports(class_id, status, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_program_date ON reports(program_id, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_program_status_date ON reports(program_id, status, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_status_date_id ON reports(status, report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_reports_date_id ON reports(report_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_meeting_overrides_number ON meeting_number_overrides(student_id, meeting_number);
CREATE INDEX IF NOT EXISTS idx_report_materials_report ON report_materials(report_id);
CREATE INDEX IF NOT EXISTS idx_report_activities_report ON report_activities(report_id);
CREATE INDEX IF NOT EXISTS idx_report_materials_activity ON report_materials(activity_id);
CREATE INDEX IF NOT EXISTS idx_report_photos_report_order ON report_photos(report_id, sort_order, id);
CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_blocked ON auth_rate_limits(blocked_until, updated_at);

CREATE TRIGGER IF NOT EXISTS trg_reports_student_role_insert
BEFORE INSERT ON reports
WHEN COALESCE((SELECT role FROM users WHERE id = NEW.student_id), '') <> 'student'
BEGIN
  SELECT RAISE(ABORT, 'STUDENT_ROLE_INVALID');
END;

CREATE TRIGGER IF NOT EXISTS trg_reports_teacher_role_insert
BEFORE INSERT ON reports
WHEN COALESCE((SELECT role FROM users WHERE id = NEW.teacher_id), '') <> 'teacher'
BEGIN
  SELECT RAISE(ABORT, 'TEACHER_ROLE_INVALID');
END;

CREATE TRIGGER IF NOT EXISTS trg_reports_student_role_update
BEFORE UPDATE OF student_id ON reports
WHEN COALESCE((SELECT role FROM users WHERE id = NEW.student_id), '') <> 'student'
BEGIN
  SELECT RAISE(ABORT, 'STUDENT_ROLE_INVALID');
END;

CREATE TRIGGER IF NOT EXISTS trg_reports_teacher_role_update
BEFORE UPDATE OF teacher_id ON reports
WHEN COALESCE((SELECT role FROM users WHERE id = NEW.teacher_id), '') <> 'teacher'
BEGIN
  SELECT RAISE(ABORT, 'TEACHER_ROLE_INVALID');
END;

PRAGMA optimize;

-- FTS5-backed report search; D1 supports FTS5 for full-text search.
CREATE VIRTUAL TABLE IF NOT EXISTS reports_search USING fts5(
  report_id UNINDEXED,
  student_name,
  teacher_name,
  class_name,
  program_name,
  subject,
  summary,
  homework,
  teacher_note,
  recommendation,
  tokenize = 'unicode61 remove_diacritics 2'
);

CREATE TRIGGER IF NOT EXISTS trg_reports_search_insert
AFTER INSERT ON reports
BEGIN
  INSERT INTO reports_search(report_id, student_name, teacher_name, class_name, program_name, subject, summary, homework, teacher_note, recommendation)
  SELECT NEW.id,
    COALESCE((SELECT full_name FROM users WHERE id = NEW.student_id), ''),
    COALESCE((SELECT full_name FROM users WHERE id = NEW.teacher_id), ''),
    COALESCE((SELECT name FROM classes WHERE id = NEW.class_id), ''),
    COALESCE((SELECT name FROM programs WHERE id = NEW.program_id), ''),
    COALESCE(NEW.subject, ''), COALESCE(NEW.summary, ''), COALESCE(NEW.homework, ''), COALESCE(NEW.teacher_note, ''), COALESCE(NEW.recommendation, '');
END;

CREATE TRIGGER IF NOT EXISTS trg_reports_search_update
AFTER UPDATE ON reports
BEGIN
  DELETE FROM reports_search WHERE report_id = NEW.id;
  INSERT INTO reports_search(report_id, student_name, teacher_name, class_name, program_name, subject, summary, homework, teacher_note, recommendation)
  SELECT NEW.id,
    COALESCE((SELECT full_name FROM users WHERE id = NEW.student_id), ''),
    COALESCE((SELECT full_name FROM users WHERE id = NEW.teacher_id), ''),
    COALESCE((SELECT name FROM classes WHERE id = NEW.class_id), ''),
    COALESCE((SELECT name FROM programs WHERE id = NEW.program_id), ''),
    COALESCE(NEW.subject, ''), COALESCE(NEW.summary, ''), COALESCE(NEW.homework, ''), COALESCE(NEW.teacher_note, ''), COALESCE(NEW.recommendation, '');
END;

CREATE TRIGGER IF NOT EXISTS trg_reports_search_user_name_update
AFTER UPDATE OF full_name ON users
WHEN OLD.full_name IS NOT NEW.full_name
BEGIN
  DELETE FROM reports_search WHERE report_id IN (
    SELECT CAST(id AS TEXT) FROM reports WHERE student_id = NEW.id OR teacher_id = NEW.id
  );
  INSERT INTO reports_search(report_id, student_name, teacher_name, class_name, program_name, subject, summary, homework, teacher_note, recommendation)
  SELECT r.id,
    COALESCE(s.full_name, ''), COALESCE(t.full_name, ''), COALESCE(c.name, ''), COALESCE(p.name, ''),
    COALESCE(r.subject, ''), COALESCE(r.summary, ''), COALESCE(r.homework, ''), COALESCE(r.teacher_note, ''), COALESCE(r.recommendation, '')
  FROM reports r
  JOIN users s ON s.id = r.student_id
  JOIN users t ON t.id = r.teacher_id
  JOIN classes c ON c.id = r.class_id
  JOIN programs p ON p.id = r.program_id
  WHERE r.student_id = NEW.id OR r.teacher_id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS trg_reports_search_class_name_update
AFTER UPDATE OF name ON classes
WHEN OLD.name IS NOT NEW.name
BEGIN
  DELETE FROM reports_search WHERE CAST(report_id AS INTEGER) IN (SELECT id FROM reports WHERE class_id = NEW.id);
  INSERT INTO reports_search(report_id, student_name, teacher_name, class_name, program_name, subject, summary, homework, teacher_note, recommendation)
  SELECT r.id,
    COALESCE(s.full_name, ''), COALESCE(t.full_name, ''), NEW.name, COALESCE(p.name, ''),
    COALESCE(r.subject, ''), COALESCE(r.summary, ''), COALESCE(r.homework, ''), COALESCE(r.teacher_note, ''), COALESCE(r.recommendation, '')
  FROM reports r
  JOIN users s ON s.id = r.student_id
  JOIN users t ON t.id = r.teacher_id
  JOIN programs p ON p.id = r.program_id
  WHERE r.class_id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS trg_reports_search_program_name_update
AFTER UPDATE OF name ON programs
WHEN OLD.name IS NOT NEW.name
BEGIN
  DELETE FROM reports_search WHERE CAST(report_id AS INTEGER) IN (SELECT id FROM reports WHERE program_id = NEW.id);
  INSERT INTO reports_search(report_id, student_name, teacher_name, class_name, program_name, subject, summary, homework, teacher_note, recommendation)
  SELECT r.id,
    COALESCE(s.full_name, ''), COALESCE(t.full_name, ''), COALESCE(c.name, ''), NEW.name,
    COALESCE(r.subject, ''), COALESCE(r.summary, ''), COALESCE(r.homework, ''), COALESCE(r.teacher_note, ''), COALESCE(r.recommendation, '')
  FROM reports r
  JOIN users s ON s.id = r.student_id
  JOIN classes c ON c.id = r.class_id
  JOIN programs p ON p.id = r.program_id
  JOIN users t ON t.id = r.teacher_id
  WHERE r.program_id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS trg_reports_search_delete
AFTER DELETE ON reports
BEGIN
  DELETE FROM reports_search WHERE report_id = OLD.id;
END;

INSERT INTO reports_search(report_id, student_name, teacher_name, class_name, program_name, subject, summary, homework, teacher_note, recommendation)
SELECT r.id,
  COALESCE(s.full_name, ''), COALESCE(t.full_name, ''), COALESCE(c.name, ''), COALESCE(p.name, ''),
  COALESCE(r.subject, ''), COALESCE(r.summary, ''), COALESCE(r.homework, ''), COALESCE(r.teacher_note, ''), COALESCE(r.recommendation, '')
FROM reports r
JOIN users s ON s.id = r.student_id
JOIN users t ON t.id = r.teacher_id
JOIN classes c ON c.id = r.class_id
JOIN programs p ON p.id = r.program_id
WHERE NOT EXISTS (SELECT 1 FROM reports_search WHERE CAST(report_id AS INTEGER) = r.id);
