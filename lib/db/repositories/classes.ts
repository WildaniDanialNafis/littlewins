import "server-only";
import { all, execute, firstOrNull, lastInsertId, nowIso } from "../sql";
import type { D1DatabaseLike } from "../types";

export interface ClassRow { id: number; name: string; created_at: string; updated_at: string; }
export async function listClasses(db: D1DatabaseLike) { return all<ClassRow>(db, `SELECT id, name, created_at, updated_at FROM classes ORDER BY name COLLATE NOCASE ASC`); }
export async function getClass(db: D1DatabaseLike, id: number) { return firstOrNull<ClassRow>(db, `SELECT id, name, created_at, updated_at FROM classes WHERE id = ? LIMIT 1`, id); }
export async function createClass(db: D1DatabaseLike, input: { name: string }) { const now=nowIso(); const result=await execute(db, `INSERT INTO classes (name, created_at, updated_at) VALUES (?, ?, ?)`, input.name, now, now); const id=lastInsertId(result); if(!id) throw new Error("CLASS_CREATE_FAILED"); return { id, name: input.name, created_at: now, updated_at: now }; }
export async function updateClass(db: D1DatabaseLike, id: number, input: { name?: string }) { const current=await getClass(db,id); if(!current)return null; const now=nowIso(); await execute(db, `UPDATE classes SET name = ?, updated_at = ? WHERE id = ?`, input.name?.trim() || current.name, now, id); return getClass(db,id); }
export async function deleteClass(db: D1DatabaseLike, id: number) {
  const result = await execute(db, `DELETE FROM classes WHERE id = ? AND NOT EXISTS (SELECT 1 FROM reports WHERE class_id = ?)`, id, id);
  if (Number(result.meta?.changes ?? 0) > 0) return true;
  const report = await firstOrNull<{ id: number }>(db, `SELECT id FROM reports WHERE class_id = ? LIMIT 1`, id);
  if (report) throw new Error("CLASS_HAS_REPORTS");
  return false;
}
