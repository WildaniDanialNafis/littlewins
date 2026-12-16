import { getReadDb } from "@/lib/server/infra/db-read";
import { getDb } from "@/lib/db/get-db";
import { deleteClass, getClass, updateClass } from "@/lib/db/repositories/classes";
import { ApiError, jsonError, jsonOk, positiveInt, readJson } from "@/lib/server/api";
import { requireServerAuth } from "@/lib/server/auth";
export const dynamic="force-dynamic";
export async function GET(_request: Request,{params}:{params:Promise<{id:string}>}){try{const scope=await requireServerAuth();void scope;const {id}=await params;const numericId=positiveInt(id,"id");const d=await getClass(await getReadDb(undefined, "latest"),numericId);if(!d)throw new ApiError(404,"CLASS_NOT_FOUND","Kelas tidak ditemukan.");return jsonOk(d)}catch(e){return jsonError(e)}}
export async function PATCH(request: Request,{params}:{params:Promise<{id:string}>}){try{const scope=await requireServerAuth();if(scope.user.role!=="admin")throw new ApiError(403, "FORBIDDEN", "Anda tidak memiliki akses untuk tindakan ini.");const {id}=await params;const numericId=positiveInt(id,"id");const b=await readJson<{name?:unknown}>(request);const d=await updateClass(await getDb(),numericId,{name:typeof b.name==='string'?b.name:undefined});if(!d)throw new ApiError(404,"CLASS_NOT_FOUND","Kelas tidak ditemukan.");return jsonOk(d)}catch(e){return jsonError(e)}}
export async function DELETE(_request: Request,{params}:{params:Promise<{id:string}>}){try{const scope=await requireServerAuth();if(scope.user.role!=="admin")throw new ApiError(403, "FORBIDDEN", "Anda tidak memiliki akses untuk tindakan ini.");const {id}=await params;const numericId=positiveInt(id,"id");await deleteClass(await getDb(),numericId);return jsonOk({id:numericId})}catch(e){return jsonError(e)}}
