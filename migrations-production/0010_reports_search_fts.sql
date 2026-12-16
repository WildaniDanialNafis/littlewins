PRAGMA foreign_keys = ON;

-- Primary report search index. FTS5 keeps the expensive text scan out of the
-- main reports table and supports Unicode-aware tokenisation/prefix matching.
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

-- Keep the search projection transactionally aligned with report changes.
CREATE TRIGGER IF NOT EXISTS trg_reports_search_insert
AFTER INSERT ON reports
BEGIN
  INSERT INTO reports_search(
    report_id, student_name, teacher_name, class_name, program_name,
    subject, summary, homework, teacher_note, recommendation
  )
  SELECT
    NEW.id,
    COALESCE((SELECT full_name FROM users WHERE id = NEW.student_id), ''),
    COALESCE((SELECT full_name FROM users WHERE id = NEW.teacher_id), ''),
    COALESCE((SELECT name FROM classes WHERE id = NEW.class_id), ''),
    COALESCE((SELECT name FROM programs WHERE id = NEW.program_id), ''),
    COALESCE(NEW.subject, ''), COALESCE(NEW.summary, ''), COALESCE(NEW.homework, ''),
    COALESCE(NEW.teacher_note, ''), COALESCE(NEW.recommendation, '');
END;

CREATE TRIGGER IF NOT EXISTS trg_reports_search_update
AFTER UPDATE ON reports
BEGIN
  DELETE FROM reports_search WHERE report_id = NEW.id;
  INSERT INTO reports_search(
    report_id, student_name, teacher_name, class_name, program_name,
    subject, summary, homework, teacher_note, recommendation
  )
  SELECT
    NEW.id,
    COALESCE((SELECT full_name FROM users WHERE id = NEW.student_id), ''),
    COALESCE((SELECT full_name FROM users WHERE id = NEW.teacher_id), ''),
    COALESCE((SELECT name FROM classes WHERE id = NEW.class_id), ''),
    COALESCE((SELECT name FROM programs WHERE id = NEW.program_id), ''),
    COALESCE(NEW.subject, ''), COALESCE(NEW.summary, ''), COALESCE(NEW.homework, ''),
    COALESCE(NEW.teacher_note, ''), COALESCE(NEW.recommendation, '');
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

-- Backfill existing reports exactly once. INSERT is idempotent because the
-- virtual table is rebuilt from its current contents only when empty.
INSERT INTO reports_search(
  report_id, student_name, teacher_name, class_name, program_name,
  subject, summary, homework, teacher_note, recommendation
)
SELECT
  r.id,
  COALESCE(s.full_name, ''), COALESCE(t.full_name, ''), COALESCE(c.name, ''), COALESCE(p.name, ''),
  COALESCE(r.subject, ''), COALESCE(r.summary, ''), COALESCE(r.homework, ''),
  COALESCE(r.teacher_note, ''), COALESCE(r.recommendation, '')
FROM reports r
JOIN users s ON s.id = r.student_id
JOIN users t ON t.id = r.teacher_id
JOIN classes c ON c.id = r.class_id
JOIN programs p ON p.id = r.program_id
WHERE NOT EXISTS (SELECT 1 FROM reports_search WHERE CAST(report_id AS INTEGER) = r.id);

PRAGMA optimize;
