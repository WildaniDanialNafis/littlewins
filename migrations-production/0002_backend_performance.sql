PRAGMA foreign_keys = ON;

DROP INDEX IF EXISTS idx_users_name;
DROP INDEX IF EXISTS idx_reports_student_date;
DROP INDEX IF EXISTS idx_reports_teacher_date;
DROP INDEX IF EXISTS idx_reports_class_date;
DROP INDEX IF EXISTS idx_reports_program_date;

CREATE INDEX idx_users_role_name
ON users(role, full_name COLLATE NOCASE);

CREATE INDEX idx_reports_student_status_date
ON reports(student_id, status, report_date DESC, id DESC);

CREATE INDEX idx_reports_teacher_date
ON reports(teacher_id, report_date DESC, id DESC);

CREATE INDEX idx_reports_teacher_status_date
ON reports(teacher_id, status, report_date DESC, id DESC);

CREATE INDEX idx_reports_class_date
ON reports(class_id, report_date DESC, id DESC);

CREATE INDEX idx_reports_class_status_date
ON reports(class_id, status, report_date DESC, id DESC);

CREATE INDEX idx_reports_program_date
ON reports(program_id, report_date DESC, id DESC);

CREATE INDEX idx_reports_program_status_date
ON reports(program_id, status, report_date DESC, id DESC);

PRAGMA optimize;
