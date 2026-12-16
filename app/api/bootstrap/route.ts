import { getReadDb } from "@/lib/server/infra/db-read";
import { requireServerAuth } from "@/lib/server/auth";
import { jsonError, jsonOk, requestIdFrom } from "@/lib/server/api";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = requestIdFrom(request);
  try {
    const scope = await requireServerAuth();
    const db = await getReadDb(request.headers.get("x-d1-bookmark") ?? undefined, "replica");

    const studentQuery = scope.user.role === "student"
      ? db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE id = ? AND role = 'student' LIMIT 1`).bind(scope.user.id)
      : db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE role = 'student' ORDER BY full_name COLLATE NOCASE ASC`);
    const tutorQuery = scope.user.role === "admin"
      ? db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE role = 'teacher' ORDER BY full_name COLLATE NOCASE ASC`)
      : scope.user.role === "teacher"
        ? db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE id = ? AND role = 'teacher' LIMIT 1`).bind(scope.user.id)
        : db.prepare(`SELECT id, full_name, username, created_at, updated_at, is_active FROM users WHERE 1 = 0`);
    const classQuery = scope.user.role === "student"
      ? db.prepare(`SELECT id, name, created_at, updated_at FROM classes WHERE 1 = 0`)
      : db.prepare(`SELECT id, name, created_at, updated_at FROM classes ORDER BY name COLLATE NOCASE ASC`);
    const programQuery = scope.user.role === "student"
      ? db.prepare(`SELECT id, name, created_at, updated_at FROM programs WHERE 1 = 0`)
      : db.prepare(`SELECT id, name, created_at, updated_at FROM programs ORDER BY name COLLATE NOCASE ASC`);

    const reportConditions: string[] = [];
    const reportParams: unknown[] = [];
    if (scope.user.role === "student") {
      reportConditions.push("r.student_id = ?", "r.status = 'completed'");
      reportParams.push(scope.user.id);
    } else if (scope.user.role === "teacher") {
      reportConditions.push("r.teacher_id = ?");
      reportParams.push(scope.user.id);
    }
    const reportWhere = reportConditions.length ? ` WHERE ${reportConditions.join(" AND ")}` : "";
    const reportQuery = db.prepare(`
      SELECT
        r.id, r.student_id, r.teacher_id, r.class_id, r.program_id,
        r.subject, r.report_date, r.duration, r.attendance,
        r.homework, r.teacher_note, r.recommendation, r.summary, r.status,
        s.full_name AS student_name,
        t.full_name AS teacher_name,
        c.name AS class_name,
        p.name AS program_name
      FROM reports r
      JOIN users s ON s.id = r.student_id AND s.role = 'student'
      JOIN users t ON t.id = r.teacher_id AND t.role = 'teacher'
      JOIN classes c ON c.id = r.class_id
      JOIN programs p ON p.id = r.program_id
      ${reportWhere}
      ORDER BY r.report_date DESC, r.id DESC
      LIMIT 51
    `).bind(...reportParams);

    const dashboardQuery = scope.user.role === "admin"
      ? db.prepare(`
          SELECT
            (SELECT COUNT(*) FROM users WHERE role = 'student' AND is_active = 1) AS total_students,
            (SELECT COUNT(*) FROM users WHERE role = 'teacher' AND is_active = 1) AS total_teachers,
            (SELECT COUNT(*) FROM classes) AS total_classes,
            COUNT(*) AS total_reports,
            COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed_reports,
            COALESCE(SUM(CASE WHEN report_date >= date('now','start of month') THEN 1 ELSE 0 END), 0) AS current_month_reports,
            ROUND(AVG((SELECT AVG(ra.score) FROM report_activities ra WHERE ra.report_id = reports.id)), 1) AS average_score
          FROM reports
        `)
      : db.prepare(`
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
          WHERE ${scope.user.role === "student" ? "student_id" : "teacher_id"} = ?
        `).bind(scope.user.id);

    const [students, tutors, programs, classes, reports, dashboard] = await db.batch([
      studentQuery,
      tutorQuery,
      programQuery,
      classQuery,
      reportQuery,
      dashboardQuery,
    ]);

    const reportRows = reports.results as Record<string, unknown>[];
    const reportItems = reportRows.slice(0, 50);
    const last = reportItems[reportItems.length - 1];
    const nextCursor = reportRows.length > 50 && last
      ? `${encodeURIComponent(String(last.report_date ?? ""))}|${String(last.id ?? "")}`
      : null;

    const dashboardRow = (dashboard.results?.[0] ?? {}) as Record<string, number | null>;
    const dashboardData = scope.user.role === "admin"
      ? {
          students: Number(dashboardRow.total_students ?? 0),
          teachers: Number(dashboardRow.total_teachers ?? 0),
          classes: Number(dashboardRow.total_classes ?? 0),
          reports: Number(dashboardRow.total_reports ?? 0),
          completed_reports: Number(dashboardRow.completed_reports ?? 0),
          current_month_reports: Number(dashboardRow.current_month_reports ?? 0),
          average_score: dashboardRow.average_score ?? null,
        }
      : {
          students: scope.user.role === "student" ? (Number(dashboardRow.report_count ?? 0) > 0 ? 1 : 0) : 0,
          teachers: scope.user.role === "teacher" ? 1 : 0,
          classes: 0,
          reports: Number(dashboardRow.report_count ?? 0),
          completed_reports: Number(dashboardRow.completed_count ?? 0),
          attended_sessions: Number(dashboardRow.attended_count ?? 0),
          absent_sessions: Number(dashboardRow.absent_count ?? 0),
          current_month_reports: Number(dashboardRow.current_month_reports ?? 0),
          unique_classes: Number(dashboardRow.unique_classes ?? 0),
          unique_programs: Number(dashboardRow.unique_programs ?? 0),
          unique_students: Number(dashboardRow.unique_students ?? 0),
          average_score: dashboardRow.average_score ?? null,
        };

    return jsonOk({
      students: students.results,
      teachers: tutors.results,
      programs: programs.results,
      classes: classes.results,
      reports: { items: reportItems, nextCursor },
      dashboard: dashboardData,
    }, 200, undefined, requestId);
  } catch (error) {
    return jsonError(error, requestId);
  }
}
