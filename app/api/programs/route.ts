import { getReadDb } from "@/lib/server/infra/db-read";
import { getDb } from "@/lib/db/get-db";
import { createProgram, listPrograms } from "@/lib/db/repositories/programs";
import { requireServerAuth } from "@/lib/server/auth";
import { ApiError, jsonError, jsonOk, readJson, requireString } from "@/lib/server/api";
export const dynamic="force-dynamic";
export async function GET(){try{const scope=await requireServerAuth();void scope;return jsonOk(await listPrograms(await getReadDb(undefined, "replica")))}catch(e){return jsonError(e)}}
export async function POST(request: Request){try{const scope=await requireServerAuth();if(scope.user.role!=="admin")throw new ApiError(403, "FORBIDDEN", "Anda tidak memiliki akses untuk tindakan ini.");const b=await readJson<{name?:unknown}>(request);return jsonOk(await createProgram(await getDb(),{name:requireString(b.name,"name")}),201)}catch(e){return jsonError(e)}}
