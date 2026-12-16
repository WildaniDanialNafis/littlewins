export const REQUIRED_TABLES = Object.freeze([
  "users", "classes", "programs", "reports", "report_materials", "report_activities",
  "report_photos", "auth_rate_limits", "meeting_number_overrides", "reports_search",
]);
export const REQUIRED_COLUMNS = Object.freeze({
  users: ["id", "username", "password_hash", "role", "full_name", "is_active", "session_version", "last_login_at", "created_at", "updated_at"],
  classes: ["id", "name", "created_at", "updated_at"],
  programs: ["id", "name", "created_at", "updated_at"],
  reports: ["id", "student_id", "teacher_id", "class_id", "program_id", "subject", "report_date", "duration", "rating_understanding", "rating_activity", "rating_discipline", "rating_communication", "score", "attendance", "homework", "teacher_note", "recommendation", "summary", "status", "created_at", "updated_at"],
  report_activities: ["id", "report_id", "activity", "score", "rating", "rating_understanding", "rating_activity", "rating_discipline", "rating_communication", "created_at"],
  report_materials: ["id", "report_id", "activity_id", "material", "score", "rating", "created_at"],
  report_photos: ["id", "report_id", "photo", "sort_order", "created_at"],
  auth_rate_limits: ["key", "window_started_at", "attempt_count", "blocked_until", "updated_at"],
  meeting_number_overrides: ["student_id", "meeting_date", "meeting_number", "created_at", "updated_at"],
});
export const REQUIRED_INDEXES = Object.freeze([
  "idx_users_role_active", "idx_users_role_name", "idx_reports_student_status_date",
  "idx_reports_teacher_date", "idx_reports_teacher_status_date", "idx_reports_class_date",
  "idx_reports_class_status_date", "idx_reports_program_date", "idx_reports_program_status_date",
  "idx_reports_status_date_id", "idx_reports_date_id", "idx_meeting_overrides_number",
  "idx_report_materials_report", "idx_report_activities_report", "idx_report_materials_activity",
  "idx_report_photos_report_order", "idx_auth_rate_limits_blocked",
]);
export const REQUIRED_TRIGGERS = Object.freeze([
  "trg_reports_student_role_insert", "trg_reports_teacher_role_insert",
  "trg_reports_student_role_update", "trg_reports_teacher_role_update",
  "trg_reports_search_insert", "trg_reports_search_update",
  "trg_reports_search_user_name_update", "trg_reports_search_class_name_update",
  "trg_reports_search_program_name_update", "trg_reports_search_delete",
]);
export const FORBIDDEN_RETIRED_TABLES = Object.freeze([
  "class_students", "class_teachers", "domain_events", "outbox_events",
  "aggregate_versions", "user_report_summary", "dashboard_summary",
]);

