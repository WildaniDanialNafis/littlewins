import { getReadDb } from "@/lib/server/infra/db-read";
import { requireServerAuth } from "@/lib/server/auth";
import { jsonError, jsonOk, ApiError } from "@/lib/server/api";

export const dynamic = "force-dynamic";

const MAX_QUERY_CHARS = 120;
const MAX_TERMS = 12;
const MAX_TERM_CHARS = 40;

function normalizeSearchQuery(value: string) {
  const normalized = value.normalize("NFKC").trim().replace(/\s+/g, " ");
  if (!normalized) return [];
  const terms = normalized
    .split(" ")
    .map((term) => term.replace(/[^\p{L}\p{N}_-]+/gu, "").slice(0, MAX_TERM_CHARS))
    .filter(Boolean)
    .slice(0, MAX_TERMS);
  return terms;
}

function toFtsPrefixQuery(terms: string[]) {
  return terms
    .map((term) => `"${term.replaceAll('"', '""')}"*`)
    .join(" AND ");
}

function scopeConditions(role: string, userId: number) {
  if (role === "student") return { sql: ["r.student_id = ?", "r.status = 'completed'"], params: [userId] };
  if (role === "teacher") return { sql: ["r.teacher_id = ?"], params: [userId] };
  return { sql: [], params: [] };
}

export async function GET(request: Request) {
  try {
    const scope = await requireServerAuth();
    const raw = new URL(request.url).searchParams.get("q")?.trim() ?? "";
    if (!raw) throw new ApiError(400, "INVALID_FIELD", "q wajib diisi.");
    if (raw.length > MAX_QUERY_CHARS) throw new ApiError(400, "INVALID_FIELD", "q terlalu panjang.");

    const terms = normalizeSearchQuery(raw);
    if (!terms.length) throw new ApiError(400, "INVALID_FIELD", "q tidak mengandung kata yang dapat dicari.");

    const db = await getReadDb(request.headers.get("x-d1-bookmark") ?? undefined, "replica");
    const scopeFilter = scopeConditions(scope.user.role, scope.user.id);
    const prefixQuery = toFtsPrefixQuery(terms);

    const ftsRows = await db.prepare(`
      SELECT r.id, r.student_id, r.teacher_id, r.class_id, r.program_id,
             r.report_date, r.status, r.subject, s.full_name AS student_name,
             t.full_name AS teacher_name, c.name AS class_name, p.name AS program_name,
             r.summary, assessment_avg.average_score, assessment_avg.average_rating
      FROM reports_search rs
      JOIN reports r ON r.id = CAST(rs.report_id AS INTEGER)
      JOIN users s ON s.id = r.student_id
      JOIN users t ON t.id = r.teacher_id
      JOIN classes c ON c.id = r.class_id
      JOIN programs p ON p.id = r.program_id
      LEFT JOIN (
        SELECT
          report_id,
          ROUND(AVG(score), 1) AS average_score,
          CASE
            WHEN (
              COUNT(rating_understanding) +
              COUNT(rating_activity) +
              COUNT(rating_discipline) +
              COUNT(rating_communication)
            ) > 0 THEN ROUND(
              1.0 * (
                COALESCE(SUM(rating_understanding), 0) +
                COALESCE(SUM(rating_activity), 0) +
                COALESCE(SUM(rating_discipline), 0) +
                COALESCE(SUM(rating_communication), 0)
              ) / (
                COUNT(rating_understanding) +
                COUNT(rating_activity) +
                COUNT(rating_discipline) +
                COUNT(rating_communication)
              ),
              1
            )
            ELSE NULL
          END AS average_rating
        FROM report_activities
        GROUP BY report_id
      ) assessment_avg ON assessment_avg.report_id = r.id
      WHERE reports_search MATCH ?
        ${scopeFilter.sql.length ? `AND ${scopeFilter.sql.join(" AND ")}` : ""}
      ORDER BY bm25(reports_search), r.report_date DESC, r.id DESC
      LIMIT 50
    `).bind(prefixQuery, ...scopeFilter.params).all<Record<string, unknown>>();

    if (ftsRows.results.length) return jsonOk(ftsRows.results);

    // FTS5 is the primary path. For zero-hit short queries, retain a bounded
    // substring fallback for legacy/partial-term discoverability.
    const fallbackQuery = `%${terms.join(" ")}%`;
    if (new TextEncoder().encode(fallbackQuery).byteLength > 50) return jsonOk([]);
    const fallbackRows = await db.prepare(`
      SELECT r.id, r.student_id, r.teacher_id, r.class_id, r.program_id,
             r.report_date, r.status, r.subject, s.full_name AS student_name,
             t.full_name AS teacher_name, c.name AS class_name, p.name AS program_name,
             r.summary, assessment_avg.average_score, assessment_avg.average_rating
      FROM reports r
      JOIN users s ON s.id = r.student_id
      JOIN users t ON t.id = r.teacher_id
      JOIN classes c ON c.id = r.class_id
      JOIN programs p ON p.id = r.program_id
      LEFT JOIN (
        SELECT
          report_id,
          ROUND(AVG(score), 1) AS average_score,
          CASE
            WHEN (
              COUNT(rating_understanding) +
              COUNT(rating_activity) +
              COUNT(rating_discipline) +
              COUNT(rating_communication)
            ) > 0 THEN ROUND(
              1.0 * (
                COALESCE(SUM(rating_understanding), 0) +
                COALESCE(SUM(rating_activity), 0) +
                COALESCE(SUM(rating_discipline), 0) +
                COALESCE(SUM(rating_communication), 0)
              ) / (
                COUNT(rating_understanding) +
                COUNT(rating_activity) +
                COUNT(rating_discipline) +
                COUNT(rating_communication)
              ),
              1
            )
            ELSE NULL
          END AS average_rating
        FROM report_activities
        GROUP BY report_id
      ) assessment_avg ON assessment_avg.report_id = r.id
      WHERE (r.subject LIKE ? OR r.summary LIKE ? OR r.homework LIKE ? OR r.teacher_note LIKE ? OR r.recommendation LIKE ?
         OR s.full_name LIKE ? OR t.full_name LIKE ? OR c.name LIKE ? OR p.name LIKE ?)
        ${scopeFilter.sql.length ? `AND ${scopeFilter.sql.join(" AND ")}` : ""}
      ORDER BY r.report_date DESC, r.id DESC
      LIMIT 50
    `).bind(...Array(9).fill(fallbackQuery), ...scopeFilter.params).all<Record<string, unknown>>();

    return jsonOk(fallbackRows.results);
  } catch (error) {
    return jsonError(error);
  }
}
