import "server-only";

import { all, batchAll, execute, firstOrNull, lastInsertId, nowIso } from "../sql";
import type { D1DatabaseLike } from "../types";

export interface ReportRow {
  id: number;
  student_id: number;
  teacher_id: number;
  class_id: number;
  program_id: number;
  subject: string;
  report_date: string;
  duration: number | null;
  attendance: string;
  homework: string | null;
  teacher_note: string | null;
  recommendation: string | null;
  summary: string | null;
  status: string;
  meeting_number: number | null;
  student_name: string;
  teacher_name: string;
  class_name: string;
  program_name: string;
  average_score: number | null;
  average_rating: number | null;
}

const listSql = `
SELECT
  r.id, r.student_id, r.teacher_id, r.class_id, r.program_id,
  r.subject, r.report_date, r.duration, r.attendance,
  r.summary, r.status,
  mno.meeting_number AS meeting_number,
  s.full_name AS student_name,
  t.full_name AS teacher_name,
  c.name AS class_name,
  p.name AS program_name,
  assessment_avg.average_score,
  assessment_avg.average_rating
FROM reports r
LEFT JOIN meeting_number_overrides mno ON mno.student_id = r.student_id AND mno.meeting_date = r.report_date
JOIN users s ON s.id = r.student_id AND s.role = 'student'
JOIN users t ON t.id = r.teacher_id AND t.role = 'teacher'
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
`;

const detailSql = `
SELECT
  r.id, r.student_id, r.teacher_id, r.class_id, r.program_id,
  r.subject, r.report_date, r.duration, r.attendance,
  r.homework, r.teacher_note, r.recommendation, r.summary, r.status,
  mno.meeting_number AS meeting_number,
  s.full_name AS student_name,
  t.full_name AS teacher_name,
  c.name AS class_name,
  p.name AS program_name,
  assessment_avg.average_score,
  assessment_avg.average_rating
FROM reports r
LEFT JOIN meeting_number_overrides mno ON mno.student_id = r.student_id AND mno.meeting_date = r.report_date
JOIN users s ON s.id = r.student_id AND s.role = 'student'
JOIN users t ON t.id = r.teacher_id AND t.role = 'teacher'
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
`;

export interface ReportScope {
  role: "admin" | "teacher" | "student";
  entityId: number | null;
}

interface ReportFilters {
  studentId?: string;
  teacherId?: string;
  classId?: string;
  status?: string;
  limit?: number;
  cursor?: string;
}

function parseCursor(value?: string) {
  if (!value) return null;
  const separator = value.indexOf("|");
  if (separator <= 0) return null;
  try {
    const reportDate = decodeURIComponent(value.slice(0, separator));
    const id = Number(value.slice(separator + 1));
    if (!reportDate || !Number.isSafeInteger(id) || id <= 0) return null;
    return { reportDate, id };
  } catch {
    return null;
  }
}

export function makeReportCursor(report: Pick<ReportRow, "report_date" | "id">) {
  return `${encodeURIComponent(report.report_date)}|${report.id}`;
}

export async function listReports(
  db: D1DatabaseLike,
  filters: ReportFilters = {},
  scope?: ReportScope,
) {
  const conditions: string[] = [];
  const params: unknown[] = [];
  const requestedLimit = filters.limit ?? 50;
  const limit = Number(requestedLimit);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("INVALID_FIELD");
  }

  if (scope?.role === "student") {
    if (!scope.entityId) throw new Error("STUDENT_SCOPE_MISSING");
    conditions.push("r.student_id = ?", "r.status = 'completed'");
    params.push(scope.entityId);
  } else if (scope?.role === "teacher") {
    if (!scope.entityId) throw new Error("TEACHER_SCOPE_MISSING");
    conditions.push("r.teacher_id = ?");
    params.push(scope.entityId);
  }

  const numericFilter = (value: string | undefined) => {
    if (value === undefined || value === "") return null;
    const numeric = Number(value);
    if (!Number.isSafeInteger(numeric) || numeric <= 0) throw new Error("INVALID_FIELD");
    return numeric;
  };

  const studentId = numericFilter(filters.studentId);
  const teacherId = numericFilter(filters.teacherId);
  const classId = numericFilter(filters.classId);

  if (studentId !== null) { conditions.push("r.student_id = ?"); params.push(studentId); }
  if (teacherId !== null) { conditions.push("r.teacher_id = ?"); params.push(teacherId); }
  if (classId !== null) { conditions.push("r.class_id = ?"); params.push(classId); }
  if (filters.status) {
    if (!["draft", "completed", "cancelled"].includes(filters.status)) throw new Error("INVALID_FIELD");
    if (scope?.role === "student" && filters.status !== "completed") throw new Error("FORBIDDEN");
    conditions.push("r.status = ?");
    params.push(filters.status);
  }

  const cursor = parseCursor(filters.cursor);
  if (cursor) {
    conditions.push("(r.report_date, r.id) < (?, ?)");
    params.push(cursor.reportDate, cursor.id);
  }

  const where = conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
  const rows = await all<ReportRow>(
    db,
    `${listSql}${where} ORDER BY r.report_date DESC, r.id DESC LIMIT ?`,
    ...params,
    limit + 1,
  );

  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore ? makeReportCursor(items[items.length - 1]) : null;

  return { items, nextCursor };
}

export async function getReport(db: D1DatabaseLike, id: number) {
  return firstOrNull<ReportRow>(
    db,
    `${detailSql} WHERE r.id = ? LIMIT 1`,
    id,
  );
}

export async function getReportAggregate(db: D1DatabaseLike, id: number) {
  const [reports, activities, materials, photos] = await batchAll<ReportRow | Record<string, unknown>>(db, [
    { query: `${detailSql} WHERE r.id = ? LIMIT 1`, params: [id] },
    { query: `SELECT id, report_id, activity, score, rating_understanding, rating_activity, rating_discipline, rating_communication FROM report_activities WHERE report_id = ? ORDER BY id ASC`, params: [id] },
    { query: `SELECT id, report_id, activity_id, material FROM report_materials WHERE report_id = ? ORDER BY id ASC`, params: [id] },
    { query: `SELECT id, report_id, photo, sort_order FROM report_photos WHERE report_id = ? ORDER BY sort_order ASC, id ASC`, params: [id] },
  ]);

  const report = reports[0] as ReportRow | undefined;
  if (!report) return null;

  const materialRows = materials as Array<Record<string, unknown>>;
  const nestedActivities = (activities as Array<Record<string, unknown>>).map((item) => ({
    ...item,
    materials: materialRows
      .filter((material) => Number(material.activity_id) === Number(item.id))
      .map((material) => ({
        id: material.id,
        report_id: material.report_id,
        activity_id: material.activity_id,
        material: material.material,
      })),
  }));

  return {
    report,
    activities: nestedActivities,
    photos,
  };
}

async function validateRelations(
  db: D1DatabaseLike,
  input: { studentId: number; teacherId: number; classId: number; programId: number },
) {
  const row = await firstOrNull<{
    student_id: number;
    teacher_id: number;
    class_id: number;
    program_id: number;
    program_name: string;
  }>(db, `
    SELECT
      s.id AS student_id,
      t.id AS teacher_id,
      c.id AS class_id,
      p.id AS program_id,
      p.name AS program_name
    FROM users s
    JOIN users t
      ON t.id = ? AND t.role = 'teacher' AND t.is_active = 1
    JOIN classes c
      ON c.id = ?
    JOIN programs p
      ON p.id = ?
    WHERE s.id = ? AND s.role = 'student' AND s.is_active = 1
    LIMIT 1
  `, input.teacherId, input.classId, input.programId, input.studentId);

  if (!row) {
    const student = await firstOrNull<{ id: number }>(db,
      `SELECT id FROM users WHERE id = ? AND role = 'student' AND is_active = 1 LIMIT 1`,
      input.studentId,
    );
    if (!student) throw new Error("STUDENT_NOT_FOUND");

    const teacher = await firstOrNull<{ id: number }>(db,
      `SELECT id FROM users WHERE id = ? AND role = 'teacher' AND is_active = 1 LIMIT 1`,
      input.teacherId,
    );
    if (!teacher) throw new Error("TEACHER_NOT_FOUND");

    const cls = await firstOrNull<{ id: number }>(db, `SELECT id FROM classes WHERE id = ? LIMIT 1`, input.classId);
    if (!cls) throw new Error("CLASS_NOT_FOUND");

    const program = await firstOrNull<{ id: number; name: string }>(db, `SELECT id, name FROM programs WHERE id = ? LIMIT 1`, input.programId);
    if (!program) throw new Error("PROGRAM_NOT_FOUND");
  }

  return { classId: input.classId, programName: row?.program_name ?? (await firstOrNull<{ name: string }>(db, `SELECT name FROM programs WHERE id = ? LIMIT 1`, input.programId))?.name ?? "" };
}

export interface ActivityRatingsInput {
  understanding?: number | null;
  activity?: number | null;
  discipline?: number | null;
  communication?: number | null;
}

export interface ActivityInput {
  title: string;
  score?: number | null;
  ratings?: ActivityRatingsInput | null;
  materials?: Array<{ title: string }>;
}

async function validateMeetingNumberOverride(
  db: D1DatabaseLike,
  studentId: number,
  meetingDate: string,
  meetingNumber: number | null | undefined,
  excludeDate?: string,
) {
  if (meetingNumber === undefined || meetingNumber === null) return;
  if (!Number.isSafeInteger(meetingNumber) || meetingNumber <= 0 || meetingNumber > 10000) {
    throw new Error("INVALID_MEETING_NUMBER");
  }
  const existing = await firstOrNull<{ meeting_date: string }>(db,
    `SELECT meeting_date FROM meeting_number_overrides WHERE student_id = ? AND meeting_number = ? LIMIT 1`,
    studentId, meetingNumber,
  );
  if (existing && existing.meeting_date !== (excludeDate ?? meetingDate)) {
    throw new Error("MEETING_NUMBER_ALREADY_USED");
  }
}

export interface CreateReportInput {
  studentId: number;
  teacherId: number;
  classId: number;
  programId: number;
  subject?: string | null;
  reportDate: string;
  meetingNumber?: number | null;
  duration?: number | null;
  attendance?: string;
  homework?: string | null;
  teacherNote?: string | null;
  recommendation?: string | null;
  summary?: string | null;
  status?: string;
  activities?: ActivityInput[];
}

function normalizeRatingGroup(ratings: ActivityRatingsInput | null | undefined) {
  const normalize = (value: number | null | undefined) => value === null || value === undefined
    ? null
    : Math.min(5, Math.max(1, Math.round(Number(value))));
  return {
    understanding: normalize(ratings?.understanding),
    activity: normalize(ratings?.activity),
    discipline: normalize(ratings?.discipline),
    communication: normalize(ratings?.communication),
  };
}

function normalizeActivities(items: ActivityInput[] = []) {
  return items
    .map((item) => ({
      title: item.title.trim(),
      score: item.score === null || item.score === undefined ? null : Math.min(100, Math.max(0, Number(item.score))),
      ratings: normalizeRatingGroup(item.ratings),
      materials: Array.isArray(item.materials)
        ? item.materials.map((material) => ({ title: String(material.title ?? '').trim() })).filter((material) => Boolean(material.title)).slice(0, 50)
        : [],
    }))
    .filter((item) => Boolean(item.title));
}
async function persistActivities(db: D1DatabaseLike, reportId: number, activities: ActivityInput[]) {
  const normalized = normalizeActivities(activities);
  if (!normalized.length) return;

  const activityResults = await db.batch(normalized.map((item) => db.prepare(`
    INSERT INTO report_activities(
      report_id, activity, score,
      rating_understanding, rating_activity, rating_discipline, rating_communication
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
    reportId,
    item.title,
    item.score,
    item.ratings.understanding,
    item.ratings.activity,
    item.ratings.discipline,
    item.ratings.communication,
  )));

  const materialStatements: Array<ReturnType<D1DatabaseLike["prepare"]>> = [];
  normalized.forEach((item, index) => {
    const activityId = lastInsertId(activityResults[index]);
    if (!activityId) throw new Error("ACTIVITY_CREATE_FAILED");
    for (const material of item.materials) {
      materialStatements.push(db.prepare(`INSERT INTO report_materials(report_id, activity_id, material) VALUES (?, ?, ?)`)
        .bind(reportId, activityId, material.title));
    }
  });
  if (materialStatements.length) await db.batch(materialStatements);
}

export async function createReport(db: D1DatabaseLike, input: CreateReportInput) {
  const relations = await validateRelations(db, input);
  const now = nowIso();
  const subject = input.subject?.trim() || relations.programName;
  if (input.meetingNumber !== undefined) {
    await validateMeetingNumberOverride(db, input.studentId, input.reportDate, input.meetingNumber);
  }

  const reportInsert = db.prepare(`INSERT INTO reports (
      student_id, teacher_id, class_id, program_id, subject, report_date, duration,
      attendance, homework, teacher_note, recommendation, summary, status,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
      input.studentId,
      input.teacherId,
      input.classId,
      input.programId,
      subject,
      input.reportDate,
      input.duration ?? null,
      input.attendance ?? "present",
      input.homework ?? null,
      input.teacherNote ?? null,
      input.recommendation ?? null,
      input.summary ?? null,
      input.status ?? "completed",
      now,
      now,
    );

  const initialStatements = [reportInsert];
  if (input.meetingNumber !== undefined) {
    const nowForOverride = nowIso();
    if (input.meetingNumber === null) {
      initialStatements.push(db.prepare(`DELETE FROM meeting_number_overrides WHERE student_id = ? AND meeting_date = ?`).bind(input.studentId, input.reportDate));
    } else {
      initialStatements.push(db.prepare(`INSERT INTO meeting_number_overrides(student_id, meeting_date, meeting_number, created_at, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(student_id, meeting_date) DO UPDATE SET meeting_number = excluded.meeting_number, updated_at = excluded.updated_at`).bind(input.studentId, input.reportDate, input.meetingNumber, nowForOverride, nowForOverride));
    }
  }
  const results = await db.batch(initialStatements);
  const reportResult = results[0];
  const reportId = lastInsertId(reportResult);
  if (!reportId) throw new Error("REPORT_CREATE_FAILED");

  try {
    await persistActivities(db, reportId, input.activities ?? []);
  } catch (error) {
    try {
      await execute(db, `DELETE FROM reports WHERE id = ?`, reportId);
      if (input.meetingNumber !== undefined && input.meetingNumber !== null) {
        await execute(db, `DELETE FROM meeting_number_overrides WHERE student_id = ? AND meeting_date = ?`, input.studentId, input.reportDate);
      }
    } catch {
      // Preserve original error.
    }
    throw error;
  }

  return getReportAggregate(db, reportId);
}

export async function updateReport(
  db: D1DatabaseLike,
  id: number,
  input: Partial<CreateReportInput>,
  existing?: ReportRow | null,
) {
  const current = existing === undefined ? await getReport(db, id) : existing;
  if (!current) return null;

  const studentId = input.studentId ?? current.student_id;
  const teacherId = input.teacherId ?? current.teacher_id;
  const classId = input.classId ?? current.class_id;
  const programId = input.programId ?? current.program_id;
  const nextStatus = input.status ?? current.status;
  const allowedTransitions: Record<string, readonly string[]> = {
    draft: ["draft", "completed", "cancelled"],
    completed: ["completed"],
    cancelled: ["cancelled"],
  };
  if (!Object.prototype.hasOwnProperty.call(allowedTransitions, current.status) || !allowedTransitions[current.status].includes(nextStatus)) {
    throw new Error("INVALID_STATUS_TRANSITION");
  }

  const relations = await validateRelations(db, { studentId, teacherId, classId, programId });
  const now = nowIso();
  const valueOrCurrent = <T>(value: T | undefined, currentValue: T) => value === undefined ? currentValue : value;
  const subject = input.programId !== undefined || input.subject !== undefined
    ? (input.subject?.trim() || relations.programName)
    : current.subject;
  const nextReportDate = valueOrCurrent(input.reportDate, current.report_date);
  if (input.meetingNumber !== undefined) {
    await validateMeetingNumberOverride(db, studentId, nextReportDate, input.meetingNumber, current.report_date);
  }

  const updateStatement = db.prepare(`UPDATE reports SET
      student_id = ?, teacher_id = ?, class_id = ?, program_id = ?, subject = ?,
      report_date = ?, duration = ?, attendance = ?, homework = ?, teacher_note = ?,
      recommendation = ?, summary = ?, status = ?, updated_at = ?
     WHERE id = ?`).bind(
    studentId,
    teacherId,
    classId,
    programId,
    subject,
    nextReportDate,
    valueOrCurrent(input.duration, current.duration),
    valueOrCurrent(input.attendance, current.attendance),
    valueOrCurrent(input.homework, current.homework),
    valueOrCurrent(input.teacherNote, current.teacher_note),
    valueOrCurrent(input.recommendation, current.recommendation),
    valueOrCurrent(input.summary, current.summary),
    nextStatus,
    now,
    id,
  );

  const statements = [updateStatement];
  if (input.meetingNumber !== undefined) {
    const nowForOverride = nowIso();
    if (input.meetingNumber === null) {
      statements.push(db.prepare(`DELETE FROM meeting_number_overrides WHERE student_id = ? AND meeting_date = ?`).bind(studentId, nextReportDate));
    } else {
      statements.push(db.prepare(`INSERT INTO meeting_number_overrides(student_id, meeting_date, meeting_number, created_at, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(student_id, meeting_date) DO UPDATE SET meeting_number = excluded.meeting_number, updated_at = excluded.updated_at`).bind(studentId, nextReportDate, input.meetingNumber, nowForOverride, nowForOverride));
    }
  }
  if (current.report_date !== nextReportDate) {
    statements.push(db.prepare(`DELETE FROM meeting_number_overrides WHERE student_id = ? AND meeting_date = ? AND NOT EXISTS (SELECT 1 FROM reports WHERE student_id = ? AND report_date = ? AND id <> ?)`).bind(studentId, current.report_date, studentId, current.report_date, id));
  }

  if (input.activities !== undefined) {
    statements.push(db.prepare(`DELETE FROM report_materials WHERE report_id = ?`).bind(id));
    statements.push(db.prepare(`DELETE FROM report_activities WHERE report_id = ?`).bind(id));
  }
  await db.batch(statements);

  if (input.activities !== undefined) {
    await persistActivities(db, id, input.activities);
  }
  return getReportAggregate(db, id);
}

export async function deleteReport(db: D1DatabaseLike, id: number) {
  const current = await getReport(db, id);
  if (!current) return false;
  const result = await execute(db, `DELETE FROM reports WHERE id = ?`, id);
  if (Number(result.meta?.changes ?? 0) > 0) {
    const remaining = await firstOrNull<{ id: number }>(db, `SELECT id FROM reports WHERE student_id = ? AND report_date = ? LIMIT 1`, current.student_id, current.report_date);
    if (!remaining) await execute(db, `DELETE FROM meeting_number_overrides WHERE student_id = ? AND meeting_date = ?`, current.student_id, current.report_date);
    return true;
  }
  return false;
}

const MAX_PHOTO_DATA_URL_LENGTH = 1_500_000;
const ALLOWED_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function uploadPhoto(
  db: D1DatabaseLike,
  reportId: number,
  dataUrl: string,
  sortOrder: number,
) {
  if (!dataUrl.startsWith("data:") || dataUrl.length > MAX_PHOTO_DATA_URL_LENGTH) {
    throw new Error("PHOTO_TOO_LARGE");
  }

  const match = /^data:(image\/(?:jpeg|png|webp));base64,[A-Za-z0-9+/=]+$/.exec(dataUrl);
  if (!match || !ALLOWED_PHOTO_TYPES.has(match[1])) {
    throw new Error("INVALID_PHOTO");
  }

  const normalizedSortOrder = Math.min(Math.max(Math.floor(sortOrder), 0), 99);
  const result = await execute(
    db,
    `INSERT INTO report_photos(report_id, photo, sort_order)
     SELECT ?, ?, ?
     WHERE (SELECT COUNT(*) FROM report_photos WHERE report_id = ?) < 10`,
    reportId,
    dataUrl,
    normalizedSortOrder,
    reportId,
  );

  if (Number(result.meta?.changes ?? 0) !== 1) {
    throw new Error("PHOTO_LIMIT_REACHED");
  }

  const id = lastInsertId(result);
  return { id, report_id: reportId, sort_order: normalizedSortOrder };
}

export async function deletePhoto(db: D1DatabaseLike, reportId: number, photoId: number) {
  await execute(
    db,
    `DELETE FROM report_photos WHERE id = ? AND report_id = ?`,
    photoId,
    reportId,
  );
}

export async function getReportPhoto(
  db: D1DatabaseLike,
  reportId: number,
  photoId: number,
) {
  return firstOrNull(
    db,
    `SELECT id, report_id, photo, sort_order FROM report_photos WHERE id = ? AND report_id = ? LIMIT 1`,
    photoId,
    reportId,
  );
}

export async function listReportPhotos(db: D1DatabaseLike, reportId: number) {
  return all(
    db,
    `SELECT id, report_id, photo, sort_order FROM report_photos WHERE report_id = ? ORDER BY sort_order ASC, id ASC`,
    reportId,
  );
}
