PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
  full_name TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE classes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reports (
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

CREATE TABLE report_materials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL,
  material TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

CREATE TABLE report_activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL,
  activity TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

CREATE TABLE report_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL,
  photo TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

CREATE INDEX idx_users_role_active ON users(role, is_active);
CREATE INDEX idx_users_name ON users(full_name);
CREATE INDEX idx_reports_student_date ON reports(student_id, report_date DESC);
CREATE INDEX idx_reports_teacher_date ON reports(teacher_id, report_date DESC);
CREATE INDEX idx_reports_class_date ON reports(class_id, report_date DESC);
CREATE INDEX idx_reports_program_date ON reports(program_id, report_date DESC);
CREATE INDEX idx_reports_date ON reports(report_date DESC);
CREATE INDEX idx_reports_status_date ON reports(status, report_date DESC);
CREATE INDEX idx_report_materials_report ON report_materials(report_id);
CREATE INDEX idx_report_activities_report ON report_activities(report_id);
CREATE INDEX idx_report_photos_report_order ON report_photos(report_id, sort_order);
