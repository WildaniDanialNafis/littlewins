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

CREATE INDEX IF NOT EXISTS idx_meeting_overrides_number
  ON meeting_number_overrides(student_id, meeting_number);
