import { getReadDb } from "@/lib/server/infra/db-read";
import { requireServerAuth } from "@/lib/server/auth";
import { jsonError, jsonOk } from "@/lib/server/api";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const scope = await requireServerAuth();
    const db = await getReadDb(request.headers.get("x-d1-bookmark") ?? undefined, "replica");

    if (scope.user.role === "admin") {
      const row = await db.prepare(`
        SELECT
          (SELECT COUNT(*) FROM users WHERE role = 'student' AND is_active = 1) AS total_students,
          (SELECT COUNT(*) FROM users WHERE role = 'teacher' AND is_active = 1) AS total_teachers,
          (SELECT COUNT(*) FROM classes) AS total_classes,
          COUNT(*) AS total_reports,
          COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed_reports,
          COALESCE(SUM(CASE WHEN report_date >= date('now','start of month') THEN 1 ELSE 0 END), 0) AS current_month_reports,
          ROUND(AVG((SELECT AVG(ra.score) FROM report_activities ra WHERE ra.report_id = reports.id)), 1) AS average_score
        FROM reports
      `).first<Record<string, number | null>>();

      return jsonOk({
        students: Number(row?.total_students ?? 0),
        teachers: Number(row?.total_teachers ?? 0),
        classes: Number(row?.total_classes ?? 0),
        reports: Number(row?.total_reports ?? 0),
        completed_reports: Number(row?.completed_reports ?? 0),
        current_month_reports: Number(row?.current_month_reports ?? 0),
        average_score: row?.average_score ?? null,
      });
    }

    const filters = scope.user.role === "student" ? "student_id = ?" : "teacher_id = ?";
    const row = await db.prepare(`
      SELECT
        COUNT(*) AS report_count,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed_count,
        COALESCE(SUM(CASE WHEN attendance IN ('present', 'late') THEN 1 ELSE 0 END), 0) AS attended_count,
        COALESCE(SUM(CASE WHEN attendance = 'absent' THEN 1 ELSE 0 END), 0) AS absent_count,
        COALESCE(SUM(CASE WHEN report_date >= date('now','start of month') THEN 1 ELSE 0 END), 0) AS current_month_reports,
        COUNT(DISTINCT class_id) AS unique_classes,
        COUNT(DISTINCT program_id) AS unique_programs,
        COUNT(DISTINCT student_id) AS unique_students,
        ROUND(AVG((SELECT AVG(ra.score) FROM report_activities ra WHERE ra.report_id = reports.id)), 1) AS average_score
      FROM reports
      WHERE ${filters}
    `).bind(scope.user.id).first<Record<string, number | null>>();

    return jsonOk({
      students: scope.user.role === "student" ? (Number(row?.report_count ?? 0) > 0 ? 1 : 0) : 0,
      teachers: scope.user.role === "teacher" ? 1 : 0,
      classes: 0,
      reports: Number(row?.report_count ?? 0),
      completed_reports: Number(row?.completed_count ?? 0),
      attended_sessions: Number(row?.attended_count ?? 0),
      absent_sessions: Number(row?.absent_count ?? 0),
      current_month_reports: Number(row?.current_month_reports ?? 0),
      unique_classes: Number(row?.unique_classes ?? 0),
      unique_programs: Number(row?.unique_programs ?? 0),
      unique_students: Number(row?.unique_students ?? 0),
      average_score: row?.average_score ?? null,
    });
  } catch (error) {
    return jsonError(error);
  }
}
