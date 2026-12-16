import "server-only";
import { all, execute, firstOrNull, lastInsertId, nowIso } from "../sql";
import type { D1DatabaseLike } from "../types";

export interface ProgramRow { id: number; name: string; created_at: string; updated_at: string; }
export async function listPrograms(db: D1DatabaseLike) { return all<ProgramRow>(db, `SELECT id, name, created_at, updated_at FROM programs ORDER BY name COLLATE NOCASE ASC`); }
export async function getProgram(db:D1DatabaseLike,id:number){ return firstOrNull<ProgramRow>(db,`SELECT id,name,created_at,updated_at FROM programs WHERE id=? LIMIT 1`,id); }
export async function createProgram(db:D1DatabaseLike,input:{name:string}){const now=nowIso(); const result=await execute(db,`INSERT INTO programs(name,created_at,updated_at) VALUES(?,?,?)`,input.name,now,now); const id=lastInsertId(result); if(!id) throw new Error("PROGRAM_CREATE_FAILED"); return { id, name: input.name, created_at: now, updated_at: now };}
export async function updateProgram(db:D1DatabaseLike,id:number,input:{name?:string}){const current=await getProgram(db,id);if(!current)return null;const now=nowIso();await execute(db,`UPDATE programs SET name=?,updated_at=? WHERE id=?`,input.name?.trim()||current.name,now,id);return getProgram(db,id);}
export async function deleteProgram(db:D1DatabaseLike,id:number){
  const result = await execute(db, `DELETE FROM programs WHERE id = ? AND NOT EXISTS (SELECT 1 FROM reports WHERE program_id = ?)`, id, id);
  if (Number(result.meta?.changes ?? 0) > 0) return true;
  const report = await firstOrNull<{ id: number }>(db, `SELECT id FROM reports WHERE program_id = ? LIMIT 1`, id);
  if (report) throw new Error("PROGRAM_HAS_REPORTS");
  return false;
}
