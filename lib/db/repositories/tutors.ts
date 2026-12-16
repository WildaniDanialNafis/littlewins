import "server-only";
import { all, execute, firstOrNull, nowIso } from "../sql";
import type { D1DatabaseLike } from "../types";
import { hashPassword } from "@/lib/server/password";

export interface TutorRow {
  id: number;
  full_name: string;
  username: string;
  created_at: string;
  updated_at: string;
  is_active: number;
}

const SELECT = `
SELECT
  u.id,
  u.full_name,
  u.username,
  u.created_at,
  u.updated_at,
  u.is_active
FROM users u
WHERE u.role = 'teacher'
`;

const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,63}$/;
const MIN_ACCOUNT_PASSWORD = 8;

function normalizeUsername(value: string) {
  return value.trim().toLowerCase();
}

function validateCredentials(username: string, password?: string) {
  const normalized = normalizeUsername(username);
  if (!USERNAME_RE.test(normalized)) throw new Error("INVALID_USERNAME");
  if (password !== undefined && password.length < MIN_ACCOUNT_PASSWORD) throw new Error("PASSWORD_TOO_SHORT");
  return normalized;
}

async function ensureUsernameAvailable(db: D1DatabaseLike, username: string, excludeId?: number) {
  const row = await firstOrNull<{ id: number }>(
    db,
    `SELECT id FROM users WHERE username = ? ${excludeId ? "AND id <> ?" : ""} LIMIT 1`,
    ...(excludeId ? [username, excludeId] : [username]),
  );
  if (row) throw new Error("USERNAME_TAKEN");
}

export async function listTutors(db: D1DatabaseLike) {
  return all<TutorRow>(db, `${SELECT} ORDER BY full_name COLLATE NOCASE ASC`);
}

export async function getTutor(db: D1DatabaseLike, id: number) {
  return firstOrNull<TutorRow>(db, `${SELECT} AND id = ? LIMIT 1`, id);
}

async function getTutorCredentials(db: D1DatabaseLike, id: number) {
  return firstOrNull<{ username: string; password_hash: string; is_active: number }>(
    db,
    `SELECT username, password_hash, is_active FROM users WHERE id = ? AND role = 'teacher' LIMIT 1`,
    id,
  );
}

export interface CreateTutorInput {
  name: string;
  username: string;
  password: string;
  isActive?: boolean;
}

export async function createTutor(db: D1DatabaseLike, input: CreateTutorInput) {
  const now = nowIso();
  const username = validateCredentials(input.username, input.password);
  const [passwordHash] = await Promise.all([
    hashPassword(input.password),
    ensureUsernameAvailable(db, username),
  ]);
  const result = await execute(
    db,
    `INSERT INTO users (
      username, password_hash, role, full_name, is_active, session_version, created_at, updated_at
    ) VALUES (?, ?, 'teacher', ?, ?, 1, ?, ?)`,
    username,
    passwordHash,
    input.name.trim(),
    input.isActive === false ? 0 : 1,
    now,
    now,
  );
  const id = Number(result.meta?.last_row_id ?? 0);
  if (!id) throw new Error("USER_CREATE_FAILED");
  return {
    id,
    full_name: input.name.trim(),
    username,
    created_at: now,
    updated_at: now,
    is_active: input.isActive === false ? 0 : 1,
  } satisfies TutorRow;
}

export async function updateTutor(
  db: D1DatabaseLike,
  id: number,
  input: { name?: string; username?: string; password?: string; isActive?: boolean },
) {
  const current = await getTutor(db, id);
  const credentials = await getTutorCredentials(db, id);
  if (!current || !credentials) return null;
  const nextUsername = input.username === undefined ? credentials.username : validateCredentials(input.username, input.password);
  const hasPasswordChange = input.password !== undefined && input.password.length > 0;
  if (hasPasswordChange) validateCredentials(nextUsername, input.password);
  if (nextUsername !== credentials.username) {
    await ensureUsernameAvailable(db, nextUsername, id);
  }
  const nextActive = input.isActive === undefined ? Number(current.is_active) === 1 : input.isActive;
  const sessionVersionBump = hasPasswordChange || nextActive !== (Number(current.is_active) === 1) || nextUsername !== credentials.username;
  const now = nowIso();
  await execute(
    db,
    `UPDATE users SET
      username = ?, password_hash = ?, full_name = ?, is_active = ?,
      session_version = session_version + ?, updated_at = ?
     WHERE id = ? AND role = 'teacher'`,
    nextUsername,
    hasPasswordChange ? await hashPassword(input.password!) : credentials.password_hash,
    input.name?.trim() || current.full_name,
    nextActive ? 1 : 0,
    sessionVersionBump ? 1 : 0,
    now,
    id,
  );
  return getTutor(db, id);
}

export async function deleteTutor(db: D1DatabaseLike, id: number) {
  const result = await execute(db, `DELETE FROM users WHERE id = ? AND role = 'teacher' AND NOT EXISTS (SELECT 1 FROM reports WHERE teacher_id = ?)`, id, id);
  if (Number(result.meta?.changes ?? 0) > 0) return true;
  const report = await firstOrNull<{ id: number }>(db, `SELECT id FROM reports WHERE teacher_id = ? LIMIT 1`, id);
  if (report) throw new Error("TUTOR_HAS_REPORTS");
  return false;
}
