PRAGMA foreign_keys = ON;

DROP INDEX IF EXISTS idx_class_students_student;
DROP INDEX IF EXISTS idx_class_teachers_teacher;
DROP INDEX IF EXISTS idx_class_students_class_student;
DROP INDEX IF EXISTS idx_class_teachers_class_teacher;
DROP TABLE IF EXISTS class_students;
DROP TABLE IF EXISTS class_teachers;
