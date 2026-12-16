-- LittleWins v65 rescue seed: Laila legacy data migrated into current schema.
-- This replaces the demo-only report seed while preserving the current admin account.
-- Idempotent: safe to execute repeatedly.

PRAGMA foreign_keys = ON;

INSERT INTO users (username, password_hash, role, full_name, is_active)
VALUES
  ('wildani', 'pbkdf2-sha256-v1$100000$00112233445566778899aabbccddeeff$8dba2f07a325ceedd0e3916c1e1d3f68d9e60e52509d649dd927beaeede44cb3', 'admin', 'Wildani Danial Nafis', 1),
  ('laila',   'pbkdf2-sha256-v1$100000$00112233445566778899aabbccddeeff$8dba2f07a325ceedd0e3916c1e1d3f68d9e60e52509d649dd927beaeede44cb3', 'teacher', 'Laila Hafidzah', 1),
  ('azka',    'pbkdf2-sha256-v1$100000$00112233445566778899aabbccddeeff$8dba2f07a325ceedd0e3916c1e1d3f68d9e60e52509d649dd927beaeede44cb3', 'student', 'Azka Ghifari Hidayat', 1)
ON CONFLICT(username) DO UPDATE SET
  password_hash = excluded.password_hash,
  role = excluded.role,
  full_name = excluded.full_name,
  is_active = excluded.is_active,
  session_version = CASE
    WHEN users.password_hash != excluded.password_hash
      OR users.role != excluded.role
      OR users.is_active != excluded.is_active
    THEN users.session_version + 1
    ELSE users.session_version
  END,
  updated_at = CURRENT_TIMESTAMP;

-- 2) Reference data.
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'TK','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='TK');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SD 1','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SD 1');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SD 2','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SD 2');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SD 3','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SD 3');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SD 4','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SD 4');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SD 5','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SD 5');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SD 6','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SD 6');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SMP 7','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SMP 7');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SMP 8','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SMP 8');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SMP 9','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SMP 9');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SMA 10','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SMA 10');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SMA 11','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SMA 11');
INSERT OR IGNORE INTO classes (name,created_at,updated_at) SELECT 'SMA 12','2026-08-10 17:44:48','2026-08-10 17:44:48' WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name='SMA 12');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Membaca','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Membaca');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Menulis','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Menulis');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Menghitung','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Menghitung');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Matematika','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Matematika');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Bahasa Indonesia','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Bahasa Indonesia');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Bahasa Inggris','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Bahasa Inggris');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'IPA','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='IPA');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'IPS','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='IPS');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Al-Qur''an','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Al-Qur''an');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Tahsin','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Tahsin');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Tahfidz','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Tahfidz');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Bahasa Arab','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Bahasa Arab');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Pendidikan Agama Islam','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Pendidikan Agama Islam');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Fisika','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Fisika');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Kimia','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Kimia');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Biologi','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Biologi');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Sejarah','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Sejarah');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Geografi','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Geografi');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Ekonomi','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Ekonomi');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Sosiologi','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Sosiologi');
INSERT OR IGNORE INTO programs (name,created_at,updated_at) SELECT 'Informatika','2026-08-10 17:44:53','2026-08-10 17:44:53' WHERE NOT EXISTS (SELECT 1 FROM programs WHERE name='Informatika');


-- 3) Temporary report mapping.
DROP TABLE IF EXISTS __legacy_laila_report_map;
CREATE TABLE __legacy_laila_report_map (legacy_report_id INTEGER PRIMARY KEY, target_report_id INTEGER NOT NULL);

INSERT INTO reports (
student_id,teacher_id,class_id,program_id,subject,report_date,duration,
rating_understanding,rating_activity,rating_discipline,rating_communication,
score,attendance,homework,teacher_note,recommendation,summary,status,created_at,updated_at
)
SELECT
(SELECT id FROM users WHERE username='azka' AND role='student'),
(SELECT id FROM users WHERE username='laila' AND role='teacher'),
(SELECT id FROM classes WHERE name='TK'),
(SELECT id FROM programs WHERE name='Membaca'),
'Membaca','2026-08-20',30,
5,5,5,5,
90.0,'present',NULL,NULL,NULL,NULL,'completed','2026-08-24 00:17:04','2026-08-24 00:34:35'
WHERE NOT EXISTS (SELECT 1
FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Membaca'
WHERE 
r.report_date='2026-08-20'
AND r.duration =30
AND r.rating_understanding =5
AND r.rating_activity =5
AND r.rating_discipline =5
AND r.rating_communication =5
AND r.score =90.0
AND r.status='completed'
LIMIT 1);
INSERT INTO __legacy_laila_report_map (legacy_report_id,target_report_id)
SELECT 17, r.id FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Membaca'
WHERE 
r.report_date='2026-08-20'
AND r.duration =30
AND r.rating_understanding =5
AND r.rating_activity =5
AND r.rating_discipline =5
AND r.rating_communication =5
AND r.score =90.0
AND r.status='completed'
ORDER BY r.id DESC LIMIT 1;
INSERT INTO reports (
student_id,teacher_id,class_id,program_id,subject,report_date,duration,
rating_understanding,rating_activity,rating_discipline,rating_communication,
score,attendance,homework,teacher_note,recommendation,summary,status,created_at,updated_at
)
SELECT
(SELECT id FROM users WHERE username='azka' AND role='student'),
(SELECT id FROM users WHERE username='laila' AND role='teacher'),
(SELECT id FROM classes WHERE name='TK'),
(SELECT id FROM programs WHERE name='Menghitung'),
'Menghitung','2026-08-20',30,
4,4,3,5,
90.0,'present',NULL,NULL,NULL,NULL,'completed','2026-08-24 00:30:22','2026-08-24 00:30:22'
WHERE NOT EXISTS (SELECT 1
FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Menghitung'
WHERE 
r.report_date='2026-08-20'
AND r.duration =30
AND r.rating_understanding =4
AND r.rating_activity =4
AND r.rating_discipline =3
AND r.rating_communication =5
AND r.score =90.0
AND r.status='completed'
LIMIT 1);
INSERT INTO __legacy_laila_report_map (legacy_report_id,target_report_id)
SELECT 18, r.id FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Menghitung'
WHERE 
r.report_date='2026-08-20'
AND r.duration =30
AND r.rating_understanding =4
AND r.rating_activity =4
AND r.rating_discipline =3
AND r.rating_communication =5
AND r.score =90.0
AND r.status='completed'
ORDER BY r.id DESC LIMIT 1;
INSERT INTO reports (
student_id,teacher_id,class_id,program_id,subject,report_date,duration,
rating_understanding,rating_activity,rating_discipline,rating_communication,
score,attendance,homework,teacher_note,recommendation,summary,status,created_at,updated_at
)
SELECT
(SELECT id FROM users WHERE username='azka' AND role='student'),
(SELECT id FROM users WHERE username='laila' AND role='teacher'),
(SELECT id FROM classes WHERE name='TK'),
(SELECT id FROM programs WHERE name='Membaca'),
'Membaca','2026-08-21',50,
5,5,3,5,
95.0,'present',NULL,NULL,NULL,NULL,'completed','2026-08-24 00:39:58','2026-08-24 00:42:58'
WHERE NOT EXISTS (SELECT 1
FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Membaca'
WHERE 
r.report_date='2026-08-21'
AND r.duration =50
AND r.rating_understanding =5
AND r.rating_activity =5
AND r.rating_discipline =3
AND r.rating_communication =5
AND r.score =95.0
AND r.status='completed'
LIMIT 1);
INSERT INTO __legacy_laila_report_map (legacy_report_id,target_report_id)
SELECT 19, r.id FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Membaca'
WHERE 
r.report_date='2026-08-21'
AND r.duration =50
AND r.rating_understanding =5
AND r.rating_activity =5
AND r.rating_discipline =3
AND r.rating_communication =5
AND r.score =95.0
AND r.status='completed'
ORDER BY r.id DESC LIMIT 1;
INSERT INTO reports (
student_id,teacher_id,class_id,program_id,subject,report_date,duration,
rating_understanding,rating_activity,rating_discipline,rating_communication,
score,attendance,homework,teacher_note,recommendation,summary,status,created_at,updated_at
)
SELECT
(SELECT id FROM users WHERE username='azka' AND role='student'),
(SELECT id FROM users WHERE username='laila' AND role='teacher'),
(SELECT id FROM classes WHERE name='TK'),
(SELECT id FROM programs WHERE name='Menghitung'),
'Menghitung','2026-08-21',10,
5,5,5,5,
100.0,'present',NULL,NULL,NULL,NULL,'completed','2026-08-24 00:44:09','2026-08-24 00:44:20'
WHERE NOT EXISTS (SELECT 1
FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Menghitung'
WHERE 
r.report_date='2026-08-21'
AND r.duration =10
AND r.rating_understanding =5
AND r.rating_activity =5
AND r.rating_discipline =5
AND r.rating_communication =5
AND r.score =100.0
AND r.status='completed'
LIMIT 1);
INSERT INTO __legacy_laila_report_map (legacy_report_id,target_report_id)
SELECT 20, r.id FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Menghitung'
WHERE 
r.report_date='2026-08-21'
AND r.duration =10
AND r.rating_understanding =5
AND r.rating_activity =5
AND r.rating_discipline =5
AND r.rating_communication =5
AND r.score =100.0
AND r.status='completed'
ORDER BY r.id DESC LIMIT 1;
INSERT INTO reports (
student_id,teacher_id,class_id,program_id,subject,report_date,duration,
rating_understanding,rating_activity,rating_discipline,rating_communication,
score,attendance,homework,teacher_note,recommendation,summary,status,created_at,updated_at
)
SELECT
(SELECT id FROM users WHERE username='azka' AND role='student'),
(SELECT id FROM users WHERE username='laila' AND role='teacher'),
(SELECT id FROM classes WHERE name='TK'),
(SELECT id FROM programs WHERE name='Membaca'),
'Membaca','2026-08-22',30,
3,5,5,5,
80.0,'present',NULL,NULL,NULL,NULL,'completed','2026-08-24 00:52:36','2026-08-24 01:00:37'
WHERE NOT EXISTS (SELECT 1
FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Membaca'
WHERE 
r.report_date='2026-08-22'
AND r.duration =30
AND r.rating_understanding =3
AND r.rating_activity =5
AND r.rating_discipline =5
AND r.rating_communication =5
AND r.score =80.0
AND r.status='completed'
LIMIT 1);
INSERT INTO __legacy_laila_report_map (legacy_report_id,target_report_id)
SELECT 21, r.id FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Membaca'
WHERE 
r.report_date='2026-08-22'
AND r.duration =30
AND r.rating_understanding =3
AND r.rating_activity =5
AND r.rating_discipline =5
AND r.rating_communication =5
AND r.score =80.0
AND r.status='completed'
ORDER BY r.id DESC LIMIT 1;
INSERT INTO reports (
student_id,teacher_id,class_id,program_id,subject,report_date,duration,
rating_understanding,rating_activity,rating_discipline,rating_communication,
score,attendance,homework,teacher_note,recommendation,summary,status,created_at,updated_at
)
SELECT
(SELECT id FROM users WHERE username='azka' AND role='student'),
(SELECT id FROM users WHERE username='laila' AND role='teacher'),
(SELECT id FROM classes WHERE name='TK'),
(SELECT id FROM programs WHERE name='Menulis'),
'Menulis','2026-08-22',15,
4,3,3,5,
80.0,'present',NULL,NULL,NULL,NULL,'completed','2026-08-24 00:57:18','2026-08-24 01:00:27'
WHERE NOT EXISTS (SELECT 1
FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Menulis'
WHERE 
r.report_date='2026-08-22'
AND r.duration =15
AND r.rating_understanding =4
AND r.rating_activity =3
AND r.rating_discipline =3
AND r.rating_communication =5
AND r.score =80.0
AND r.status='completed'
LIMIT 1);
INSERT INTO __legacy_laila_report_map (legacy_report_id,target_report_id)
SELECT 22, r.id FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Menulis'
WHERE 
r.report_date='2026-08-22'
AND r.duration =15
AND r.rating_understanding =4
AND r.rating_activity =3
AND r.rating_discipline =3
AND r.rating_communication =5
AND r.score =80.0
AND r.status='completed'
ORDER BY r.id DESC LIMIT 1;
INSERT INTO reports (
student_id,teacher_id,class_id,program_id,subject,report_date,duration,
rating_understanding,rating_activity,rating_discipline,rating_communication,
score,attendance,homework,teacher_note,recommendation,summary,status,created_at,updated_at
)
SELECT
(SELECT id FROM users WHERE username='azka' AND role='student'),
(SELECT id FROM users WHERE username='laila' AND role='teacher'),
(SELECT id FROM classes WHERE name='TK'),
(SELECT id FROM programs WHERE name='Menghitung'),
'Menghitung','2026-08-22',15,
5,5,5,5,
100.0,'present',NULL,NULL,NULL,NULL,'completed','2026-08-24 00:59:52','2026-08-24 01:00:14'
WHERE NOT EXISTS (SELECT 1
FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Menghitung'
WHERE 
r.report_date='2026-08-22'
AND r.duration =15
AND r.rating_understanding =5
AND r.rating_activity =5
AND r.rating_discipline =5
AND r.rating_communication =5
AND r.score =100.0
AND r.status='completed'
LIMIT 1);
INSERT INTO __legacy_laila_report_map (legacy_report_id,target_report_id)
SELECT 23, r.id FROM reports r
JOIN users s ON s.id=r.student_id AND s.username='azka' AND s.role='student'
JOIN users t ON t.id=r.teacher_id AND t.username='laila' AND t.role='teacher'
JOIN classes c ON c.id=r.class_id AND c.name='TK'
JOIN programs p ON p.id=r.program_id AND p.name='Menghitung'
WHERE 
r.report_date='2026-08-22'
AND r.duration =15
AND r.rating_understanding =5
AND r.rating_activity =5
AND r.rating_discipline =5
AND r.rating_communication =5
AND r.score =100.0
AND r.status='completed'
ORDER BY r.id DESC LIMIT 1;

-- 4) Child records.

INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Mengenal suku kata cacicuceco','2026-08-24 00:17:04' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=17
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Mengenal suku kata cacicuceco');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Mengenal kata berakhiran "am"','2026-08-24 00:34:35' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=17
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Mengenal kata berakhiran "am"');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Penjumlahan bilangan sederhana dengan gambar','2026-08-24 00:30:22' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=18
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Penjumlahan bilangan sederhana dengan gambar');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Mencocokkan angka dengan warna','2026-08-24 00:30:22' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=18
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Mencocokkan angka dengan warna');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Mengenal suku kata dadidudedo','2026-08-24 00:39:58' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=19
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Mengenal suku kata dadidudedo');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Membaca kata sederhana dengan suku kata akhir "am"','2026-08-24 00:39:58' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=19
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Membaca kata sederhana dengan suku kata akhir "am"');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Mengenal kata berakiran "as"','2026-08-24 00:41:15' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=19
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Mengenal kata berakiran "as"');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Penjumlahan sederhana','2026-08-24 00:44:09' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=20
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Penjumlahan sederhana');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Mengenal suku kata fafifufefo','2026-08-24 00:52:36' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=21
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Mengenal suku kata fafifufefo');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Membaca kata sederhana dengan suku kata akhir "as"','2026-08-24 00:52:36' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=21
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Membaca kata sederhana dengan suku kata akhir "as"');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Mengenal kata berakhiran "al"','2026-08-24 00:52:37' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=21
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Mengenal kata berakhiran "al"');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Pengenalan huruf dan konsep coding','2026-08-24 00:57:18' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=22
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Pengenalan huruf dan konsep coding');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Menebalkan dan menulis kata sederhana','2026-08-24 00:57:18' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=22
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Menebalkan dan menulis kata sederhana');
INSERT INTO report_materials (report_id,material,created_at)
SELECT m.target_report_id,'Penjumlahan sederhana menggunakan simbol/gambar sebagai representasi bilangan.','2026-08-24 00:59:52' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=23
AND NOT EXISTS (SELECT 1 FROM report_materials x WHERE x.report_id=m.target_report_id AND x.material='Penjumlahan sederhana menggunakan simbol/gambar sebagai representasi bilangan.');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Mencocokkan flashcard suku kata dengan kosa kata','2026-08-24 00:17:04' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=17
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Mencocokkan flashcard suku kata dengan kosa kata');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Membaca flashcard suku kata yang diacak','2026-08-24 00:17:04' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=17
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Membaca flashcard suku kata yang diacak');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Membaca sb3 hal 20','2026-08-24 00:34:35' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=17
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Membaca sb3 hal 20');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Berhitung dan menjumlahkan dengan gambar','2026-08-24 00:30:22' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=18
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Berhitung dan menjumlahkan dengan gambar');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Mewarnai sesuai angka','2026-08-24 00:30:22' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=18
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Mewarnai sesuai angka');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Membaca flashcard dadidudedo','2026-08-24 00:39:59' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=19
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Membaca flashcard dadidudedo');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Melingkari suku kata dadidudedo','2026-08-24 00:39:59' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=19
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Melingkari suku kata dadidudedo');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Membaca sb3 hal 21','2026-08-24 00:41:16' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=19
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Membaca sb3 hal 21');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'(aktivitas wordwall) Random wheel - membaca kata yang muncul','2026-08-24 00:42:40' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=19
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='(aktivitas wordwall) Random wheel - membaca kata yang muncul');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'(aktivitas wordwall) Find the match - mencocokkan kata dengan gambar yang sesuai','2026-08-24 00:42:40' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=19
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='(aktivitas wordwall) Find the match - mencocokkan kata dengan gambar yang sesuai');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Menjumlahkan bilangan sederhana','2026-08-24 00:44:09' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=20
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Menjumlahkan bilangan sederhana');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Mengenal suku kata melalui flashcard','2026-08-24 00:52:37' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=21
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Mengenal suku kata melalui flashcard');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'(aktivitas wordwall) Random Wheel','2026-08-24 00:52:37' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=21
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='(aktivitas wordwall) Random Wheel');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Membaca sb3 halaman 22 (1/2)','2026-08-24 00:52:37' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=21
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Membaca sb3 halaman 22 (1/2)');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Mencocokkan warna dengan huruf pada kunci, kemudian menerjemahkan urutan warna menjadi huruf dan menuliskannya pada kolom jawaban','2026-08-24 00:57:18' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=22
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Mencocokkan warna dengan huruf pada kunci, kemudian menerjemahkan urutan warna menjadi huruf dan menuliskannya pada kolom jawaban');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'worksheet menebalkan kata berpola titik-titik, kemudian menyalin kata tersebut.','2026-08-24 00:57:18' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=22
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='worksheet menebalkan kata berpola titik-titik, kemudian menyalin kata tersebut.');
INSERT INTO report_activities (report_id,activity,created_at)
SELECT m.target_report_id,'Worksheet penjumlahan sederhana 1–10 melalui kode gambar.','2026-08-24 00:59:52' FROM __legacy_laila_report_map m
WHERE m.legacy_report_id=23
AND NOT EXISTS (SELECT 1 FROM report_activities x WHERE x.report_id=m.target_report_id AND x.activity='Worksheet penjumlahan sederhana 1–10 melalui kode gambar.');


-- Photo rescue is executed separately in db/seed-photos to keep each Wrangler input small.
DROP TABLE IF EXISTS __legacy_laila_report_map;
PRAGMA optimize;
