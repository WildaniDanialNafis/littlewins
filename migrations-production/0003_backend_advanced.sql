PRAGMA foreign_keys = ON;

-- Immutable domain-event journal + transactional outbox.
CREATE TABLE IF NOT EXISTS domain_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  aggregate_type TEXT NOT NULL,
  aggregate_id INTEGER NOT NULL,
  aggregate_version INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  actor_user_id INTEGER,
  payload TEXT NOT NULL,
  occurred_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (aggregate_type, aggregate_id, aggregate_version),
  FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_domain_events_aggregate
ON domain_events(aggregate_type, aggregate_id, aggregate_version);

CREATE INDEX IF NOT EXISTS idx_domain_events_actor_date
ON domain_events(actor_user_id, occurred_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS outbox_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  topic TEXT NOT NULL,
  payload TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'published', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  available_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_at TEXT,
  last_error TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (event_id),
  FOREIGN KEY (event_id) REFERENCES domain_events(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_outbox_pending
ON outbox_events(status, available_at, id);

-- Materialized read models used by dashboards and user-level summaries.
CREATE TABLE IF NOT EXISTS user_report_summary (
  user_id INTEGER PRIMARY KEY,
  report_count INTEGER NOT NULL DEFAULT 0,
  completed_count INTEGER NOT NULL DEFAULT 0,
  attended_count INTEGER NOT NULL DEFAULT 0,
  absent_count INTEGER NOT NULL DEFAULT 0,
  average_score REAL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS dashboard_summary (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  total_reports INTEGER NOT NULL DEFAULT 0,
  completed_reports INTEGER NOT NULL DEFAULT 0,
  total_students INTEGER NOT NULL DEFAULT 0,
  total_teachers INTEGER NOT NULL DEFAULT 0,
  total_classes INTEGER NOT NULL DEFAULT 0,
  average_score REAL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO dashboard_summary (id) VALUES (1);

-- SQLite FTS5 search index; content is maintained by the event projector.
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

-- Minimal regional metadata for storage abstraction. D1 remains source-of-truth.
ALTER TABLE report_photos ADD COLUMN storage_backend TEXT NOT NULL DEFAULT 'd1';
ALTER TABLE report_photos ADD COLUMN storage_region TEXT NOT NULL DEFAULT 'primary';
