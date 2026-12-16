PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS outbox_events;
DROP TABLE IF EXISTS domain_events;
DROP TABLE IF EXISTS aggregate_versions;
DROP TABLE IF EXISTS user_report_summary;
DROP TABLE IF EXISTS dashboard_summary;
DROP TABLE IF EXISTS reports_search;

PRAGMA foreign_keys = ON;
