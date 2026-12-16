import type { Report, ReportPhoto } from "@/data/reports";
import type { Student } from "@/data/students";
import type { Teacher } from "@/data/teachers";
import type { SchoolClass } from "@/data/classes";
import type { Program } from "@/data/programs";

type ApiRow = Record<string, unknown>;
type ApiResponse<T> = { data: T };
type ApiErrorPayload = { error?: { message?: string; code?: string } };

type ClientCacheEntry = { value: unknown; expiresAt: number };
const CACHE_TTL_BY_PREFIX: Array<[string, number]> = [
  ["/api/bootstrap", 5_000],
  ["/api/dashboard", 2_000],
  ["/api/reports?", 1_500],
  ["/api/classes", 10_000],
  ["/api/programs", 10_000],
  ["/api/students", 10_000],
  ["/api/tutors", 10_000],
];
const DEFAULT_GET_CACHE_TTL_MS = 2_000;

function cacheTtlFor(path: string) {
  return CACHE_TTL_BY_PREFIX.find(([prefix]) => path === prefix.slice(0, -1) || path.startsWith(prefix))?.[1]
    ?? DEFAULT_GET_CACHE_TTL_MS;
}
const getCache = new Map<string, ClientCacheEntry>();
const getInFlight = new Map<string, Promise<unknown>>();
let loadAllCached: { value: LoadAllResult; expiresAt: number } | null = null;
let cacheGeneration = 0;

function isCacheableGet(init: RequestInit) {
  return (init.method ?? "GET").toUpperCase() === "GET" && !init.signal;
}

export function invalidateClientReadCache() {
  cacheGeneration += 1;
  getCache.clear();
  getInFlight.clear();
  loadAllCached = null;
  loadAllInFlight = null;
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const generation = cacheGeneration;
  const cacheable = isCacheableGet(init);
  const cacheKey = path;
  if (cacheable) {
    const now = Date.now();
    const cached = getCache.get(cacheKey);
    if (cached && cached.expiresAt > now) return cached.value as T;
    if (cached) getCache.delete(cacheKey);
    const inFlight = getInFlight.get(cacheKey);
    if (inFlight) return inFlight as Promise<T>;
  }

  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body !== undefined) headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");

  const timeout = new AbortController();
  const timer = window.setTimeout(() => timeout.abort(), 15000);
  const signal = init.signal
    ? AbortSignal.any([init.signal, timeout.signal])
    : timeout.signal;

  const operation = (async () => {
    try {
      const response = await fetch(path, {
        ...init,
        headers,
        credentials: "same-origin",
        cache: "no-store",
        signal,
      });

      let payload: ApiResponse<T> | ApiErrorPayload | null = null;
      try {
        payload = (await response.json()) as ApiResponse<T> | ApiErrorPayload;
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const message = payload && "error" in payload ? payload.error?.message : undefined;
        throw new Error(message || `Request failed: ${response.status}`);
      }

      const value = !payload || !("data" in payload) ? undefined as T : payload.data;
      if (cacheable && generation === cacheGeneration) {
        getCache.set(cacheKey, { value, expiresAt: Date.now() + cacheTtlFor(cacheKey) });
      }
      if (!cacheable) invalidateClientReadCache();
      return value;
    } finally {
      window.clearTimeout(timer);
    }
  })();

  if (cacheable) {
    getInFlight.set(cacheKey, operation);
    try { return await operation; }
    finally {
      if (getInFlight.get(cacheKey) === operation) getInFlight.delete(cacheKey);
    }
  }
  return operation;
}

const rating = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(5, Math.max(1, Math.round(n))) : null;
};
const attendanceToUi: Record<string, Report["attendance"]> = { present:"Present", late:"Late", absent:"Absent", excused:"Excused" };
const attendanceToDb = (v: Report["attendance"]) => ({ Present:"present", Late:"late", Absent:"absent", Excused:"excused" }[v]);

export const mapStudent = (row: ApiRow): Student => ({ id:String(row.id), name:String(row.full_name??""), studentId:String(row.username??row.id), username:String(row.username??""), email:String(row.email??""), status:Number(row.is_active) === 0 ? "Inactive" : "Active" });
export const mapTeacher = (row: ApiRow): Teacher => ({ id:String(row.id), name:String(row.full_name??""), email:String(row.email??""), tutorCode:String(row.username??row.id), username:String(row.username??""), subject:String(row.subject??"Tutor"), classes:0, status:Number(row.is_active) === 0 ? "Inactive" : "Active" });
export const mapProgram = (row: ApiRow): Program => ({ id:String(row.id), name:String(row.name??""), description:"", active:true });
export const mapClass = (row: ApiRow): SchoolClass => ({ id:String(row.id), name:String(row.name??""), status:row.status === "inactive" ? "inactive" : "active" });

export function mapReport(row: ApiRow): Report {
  return {
    id:String(row.id??""), studentId:String(row.student_id??""), teacherId:String(row.teacher_id??""), programId:String(row.program_id??""), classId:String(row.class_id??""),
    date:String(row.report_date??""), meetingNumber:Number.isSafeInteger(Number(row.meeting_number)) && Number(row.meeting_number) > 0 ? Number(row.meeting_number) : null, subject:String(row.subject ?? ""), studentName:String(row.student_name??""), teacher:String(row.teacher_name??""), programName:String(row.program_name??""), className:String(row.class_name??""),
    status:String(row.status)==="completed"?"Published":"Draft", duration:Number(row.duration??0),
    averageScore: row.average_score === null || row.average_score === undefined || !Number.isFinite(Number(row.average_score)) ? null : Number(row.average_score),
    averageRating: row.average_rating === null || row.average_rating === undefined || !Number.isFinite(Number(row.average_rating)) ? null : Number(row.average_rating),
    attendance:attendanceToUi[String(row.attendance??"present")]??"Present", summary:String(row.summary??""), homework:String(row.homework??""), teacherNote:String(row.teacher_note??""), recommendation:String(row.recommendation??""),
    activities:Array.isArray(row.activities)?(row.activities as ApiRow[]).map((x)=>({
      id:String(x.id),
      title:String(x.activity??""),
      description:"",
      score:x.score===null||x.score===undefined?null:(Number.isFinite(Number(x.score))?Number(x.score):null),
      ratings:{understanding:rating(x.rating_understanding),activity:rating(x.rating_activity),discipline:rating(x.rating_discipline),communication:rating(x.rating_communication)},
      materials:Array.isArray(x.materials)?(x.materials as ApiRow[]).map((m)=>({id:String(m.id),title:String(m.material??""),description:""})):[],
    })):[],
    photos:Array.isArray(row.photos)?(row.photos as ApiRow[]).map((x)=>({id:String(x.id),src:String(x.photo??""),alt:"Dokumentasi sesi"})):[],
  };
}

export interface ReportListPage {
  items: Report[];
  nextCursor: string | null;
}

export interface DashboardSummary {
  students: number;
  teachers: number;
  classes: number;
  reports: number;
  completed_reports: number;
  current_month_reports?: number;
  attended_sessions?: number;
  absent_sessions?: number;
  unique_classes?: number;
  unique_programs?: number;
  unique_students?: number;
  average_score: number | null;
}

export async function listReportsPage(params: {
  limit?: number;
  cursor?: string | null;
  studentId?: string;
  teacherId?: string;
  classId?: string;
  status?: string;
} = {}) {
  const query = new URLSearchParams({ limit: String(params.limit ?? 50) });
  if (params.cursor) query.set("cursor", params.cursor);
  if (params.studentId) query.set("studentId", params.studentId);
  if (params.teacherId) query.set("teacherId", params.teacherId);
  if (params.classId) query.set("classId", params.classId);
  if (params.status) query.set("status", params.status);
  const page = await request<{ items: ApiRow[]; nextCursor: string | null }>(`/api/reports?${query.toString()}`);
  return { ...page, items: page.items.map(mapReport) };
}

export async function searchReports(query: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ q: query.trim() });
  return (await request<ApiRow[]>(`/api/reports/search?${params.toString()}`, { signal })).map(mapReport);
}

export async function getDashboardSummary(init: Pick<RequestInit, "headers"> = {}): Promise<DashboardSummary> {
  return request<DashboardSummary>("/api/dashboard", init);
}

type LoadAllResult = {
  students: Student[];
  teachers: Teacher[];
  programs: Program[];
  classes: SchoolClass[];
  reports: Report[];
  reportsNextCursor: string | null;
  dashboard: DashboardSummary;
};
type BootstrapApiPayload = {
  students: ApiRow[];
  teachers: ApiRow[];
  programs: ApiRow[];
  classes: ApiRow[];
  reports: { items: ApiRow[]; nextCursor: string | null };
  dashboard: DashboardSummary;
};

let loadAllInFlight: Promise<LoadAllResult> | null = null;

export async function loadAll(): Promise<LoadAllResult> {
  if (loadAllInFlight) return loadAllInFlight;
  if (loadAllCached && loadAllCached.expiresAt > Date.now()) return loadAllCached.value;

  const generation = cacheGeneration;
  const operation = request<BootstrapApiPayload>("/api/bootstrap")
    .then((remote) => {
      const students = Array.isArray(remote?.students) ? remote.students : [];
      const teachers = Array.isArray(remote?.teachers) ? remote.teachers : [];
      const programs = Array.isArray(remote?.programs) ? remote.programs : [];
      const classes = Array.isArray(remote?.classes) ? remote.classes : [];
      const reports = remote?.reports && typeof remote.reports === "object" && Array.isArray(remote.reports.items)
        ? remote.reports
        : { items: [], nextCursor: null };
      const result: LoadAllResult = {
        students: students.map(mapStudent),
        teachers: teachers.map(mapTeacher),
        programs: programs.map(mapProgram),
        classes: classes.map(mapClass),
        reports: reports.items.map(mapReport),
        reportsNextCursor: reports.nextCursor ?? null,
        dashboard: remote?.dashboard ?? { students: 0, teachers: 0, classes: 0, reports: 0, completed_reports: 0, average_score: null },
      };
      if (generation === cacheGeneration) {
        loadAllCached = { value: result, expiresAt: Date.now() + cacheTtlFor("/api/bootstrap") };
      }
      return result;
    })
    .finally(() => {
      if (loadAllInFlight === operation) loadAllInFlight = null;
    });

  loadAllInFlight = operation;
  return operation;
}

export async function getReportDetail(id:string){ const data=await request<ApiRow>(`/api/reports/${id}`); return mapReport({...((data.report??{}) as ApiRow), activities:data.activities, materials:data.materials, photos:data.photos}); }

export async function createStudent(student:Student){ return mapStudent(await request<ApiRow>("/api/students",{method:"POST",body:JSON.stringify({name:student.name,username:student.username,password:student.accountPassword,isActive:student.status!=="Inactive"})})); }
export async function updateStudent(id:string,student:Student){ return mapStudent(await request<ApiRow>(`/api/students/${id}`,{method:"PATCH",body:JSON.stringify({name:student.name,username:student.username,password:student.accountPassword,isActive:student.status!=="Inactive"})})); }
export async function deleteStudent(id:string){ await request(`/api/students/${id}`,{method:"DELETE"}); }

export async function createTeacher(teacher:Teacher){ return mapTeacher(await request<ApiRow>("/api/tutors",{method:"POST",body:JSON.stringify({name:teacher.name,username:teacher.username,password:teacher.accountPassword,isActive:teacher.status!=="Inactive"})})); }
export async function updateTeacher(id:string,teacher:Teacher){ return mapTeacher(await request<ApiRow>(`/api/tutors/${id}`,{method:"PATCH",body:JSON.stringify({name:teacher.name,username:teacher.username,password:teacher.accountPassword,isActive:teacher.status!=="Inactive"})})); }
export async function deleteTeacher(id:string){ await request(`/api/tutors/${id}`,{method:"DELETE"}); }

export async function createClass(c:SchoolClass){ return mapClass(await request<ApiRow>("/api/classes",{method:"POST",body:JSON.stringify({name:c.name})})); }
export async function updateClass(id:string,c:SchoolClass){ return mapClass(await request<ApiRow>(`/api/classes/${id}`,{method:"PATCH",body:JSON.stringify({name:c.name})})); }
export async function deleteClass(id:string){ await request(`/api/classes/${id}`,{method:"DELETE"}); }

export async function createProgram(p:Program){ return mapProgram(await request<ApiRow>("/api/programs",{method:"POST",body:JSON.stringify({name:p.name})})); }
export async function updateProgram(id:string,p:Program){ return mapProgram(await request<ApiRow>(`/api/programs/${id}`,{method:"PATCH",body:JSON.stringify({name:p.name})})); }
export async function deleteProgram(id:string){ await request(`/api/programs/${id}`,{method:"DELETE"}); }

export async function createReport(report:Report){
  const data=await request<ApiRow>("/api/reports",{method:"POST",body:JSON.stringify({studentId:Number(report.studentId),teacherId:Number(report.teacherId),classId:Number(report.classId),programId:Number(report.programId),subject:report.subject,reportDate:report.date,meetingNumber:report.meetingNumber,duration:report.duration,attendance:attendanceToDb(report.attendance),homework:report.homework,teacherNote:report.teacherNote,recommendation:report.recommendation,summary:report.summary,status:report.status==="Published"?"completed":"draft",activities:report.activities.map(x=>({title:x.title,score:x.score,ratings:x.ratings,materials:x.materials.map(m=>({title:m.title}))}))})});
  return mapReport({...((data.report??{}) as ApiRow),activities:data.activities,materials:data.materials,photos:data.photos});
}
export async function updateReport(id:string,report:Report){
  const data=await request<ApiRow>(`/api/reports/${id}`,{method:"PATCH",body:JSON.stringify({studentId:Number(report.studentId),teacherId:Number(report.teacherId),classId:Number(report.classId),programId:Number(report.programId),subject:report.subject,reportDate:report.date,meetingNumber:report.meetingNumber,duration:report.duration,attendance:attendanceToDb(report.attendance),homework:report.homework,teacherNote:report.teacherNote,recommendation:report.recommendation,summary:report.summary,status:report.status==="Published"?"completed":"draft",activities:report.activities.map(x=>({title:x.title,score:x.score,ratings:x.ratings,materials:x.materials.map(m=>({title:m.title}))}))})});
  return mapReport({...((data.report??{}) as ApiRow),activities:data.activities,materials:data.materials,photos:data.photos});
}
export async function deleteReport(id:string){ await request(`/api/reports/${id}`,{method:"DELETE"}); }
export async function deleteReportPhoto(reportId:string,photoId:string){ await request(`/api/reports/${reportId}/photos/${photoId}`,{method:"DELETE"}); }
export async function uploadReportPhoto(reportId:string,photo:ReportPhoto & {src:string}){ if(!photo.src.startsWith("data:"))return; await request(`/api/reports/${reportId}/photos`,{method:"POST",body:JSON.stringify({dataUrl:photo.src,mimeType:photo.src.slice(5,photo.src.indexOf(";")),fileName:photo.alt})}); }
