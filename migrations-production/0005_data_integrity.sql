PRAGMA foreign_keys = ON;

-- Keep report role references valid at the database boundary, not only in API code.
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

CREATE INDEX IF NOT EXISTS idx_class_students_class_student
ON class_students(class_id, student_id);

CREATE INDEX IF NOT EXISTS idx_class_teachers_class_teacher
ON class_teachers(class_id, teacher_id);
