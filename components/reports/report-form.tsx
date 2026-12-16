"use client";

import { ArrowLeft, CalendarDays, Check, Clock3, GraduationCap, Plus, Star, Trash2, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import type { AttendanceStatus, Report, ReportActivity, ReportMaterial, ReportRatings } from "@/data";
import type { UserRole } from "@/lib/navigation";
import { useSimulation } from "@/components/simulation/simulation-provider";
import { useAuth } from "@/components/auth/auth-provider";
import { useUnsavedChanges } from "@/components/admin/use-unsaved-changes";
import { PhotoUpload, type PhotoItem } from "@/components/reports/photo-upload";
import { ReportFormSection } from "@/components/reports/report-form-section";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { getMeetingNumber } from "@/components/reports/meeting-number";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Toast } from "@/components/ui/toast";

interface ReportFormProps {
  mode: "create" | "edit";
  role: UserRole;
  initialData?: Partial<Report> & { id?: string };
  initialPhotos?: Array<string | PhotoItem>;
  cancelHref?: string;
}
type SubmitMode = "saving" | null;
type Errors = Partial<Record<"studentId"|"teacherId"|"programId"|"classId"|"subject"|"date"|"duration"|"meetingNumber"|"activities",string>>;
type SaveFeedback = { title: string; description: string; variant: "success" };
const inputClass="ui-input h-11 w-full px-3 text-sm text-foreground outline-none";
const textareaClass="ui-input min-h-28 w-full resize-y px-3 py-2.5 text-sm leading-6 text-foreground outline-none";
const attendanceLabels:Record<AttendanceStatus,string>={Present:"Hadir",Late:"Terlambat",Absent:"Tidak hadir",Excused:"Izin"};
const emptyRatings=():ReportRatings=>({understanding:null,activity:null,discipline:null,communication:null});
const newMaterial=():ReportMaterial=>({id:`material-${crypto.randomUUID()}`,title:"",description:""});
const newActivity=():ReportActivity=>({id:`activity-${crypto.randomUUID()}`,title:"",description:"",score:null,ratings:emptyRatings(),materials:[newMaterial()]});
const ratingLabels:[keyof ReportRatings,string][]=[
  ["understanding","Pemahaman"],
  ["activity","Keaktifan"],
  ["discipline","Kedisiplinan"],
  ["communication","Komunikasi"],
];
function sameStringArray(a:string[],b:string[]) { return a.length===b.length && a.every((value,index)=>value===b[index]); }
function getTodayInputValue() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
type ReportFormState = {
  studentId:string; studentName:string; teacherId:string; teacher:string;
  programId:string; programName:string; classId:string; className:string; subject:string;
  date:string; meetingNumber:number|null; duration:number; attendance:AttendanceStatus;
  summary:string; homework:string; teacherNote:string; recommendation:string;
  activities:ReportActivity[];
};
function sameRatings(a:ReportRatings,b:ReportRatings){return ratingLabels.every(([key])=>a[key]===b[key]);}
function sameForm(a:ReportFormState,b:ReportFormState){
  if (a.studentId!==b.studentId || a.studentName!==b.studentName || a.teacherId!==b.teacherId || a.teacher!==b.teacher ||
      a.programId!==b.programId || a.programName!==b.programName || a.classId!==b.classId || a.className!==b.className || a.subject!==b.subject ||
      a.date!==b.date || a.meetingNumber!==b.meetingNumber || a.duration!==b.duration || a.attendance!==b.attendance ||
      a.summary!==b.summary || a.homework!==b.homework || a.teacherNote!==b.teacherNote || a.recommendation!==b.recommendation) return false;
  if (a.activities.length!==b.activities.length) return false;
  for (let i=0;i<a.activities.length;i++) {
    const aa=a.activities[i],bb=b.activities[i];
    if (aa.id!==bb.id || aa.title!==bb.title || aa.score!==bb.score || !sameRatings(aa.ratings,bb.ratings) || aa.materials.length!==bb.materials.length) return false;
    for (let j=0;j<aa.materials.length;j++) if (aa.materials[j].id!==bb.materials[j].id || aa.materials[j].title!==bb.materials[j].title) return false;
  }
  return true;
}

function RatingControl({value,onChange,label,disabled}:{value:number|null;onChange:(value:number)=>void;label:string;disabled:boolean}){
  return <div className="space-y-2">
    <span className="text-xs font-semibold text-muted">{label}</span>
    <div className="flex h-11 items-center gap-0.5 rounded-xl bg-surface-muted/70 px-2.5" role="radiogroup" aria-label={`${label}, 1 sampai 5`}>
      {[1,2,3,4,5].map((v)=><button key={v} type="button" role="radio" aria-checked={value===v} aria-label={`${label}: ${v} dari 5`} onClick={()=>onChange(v)} disabled={disabled} className="rounded-lg p-1.5 text-muted transition hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-50"><Star className={`size-5 ${value !== null && v<=value?"fill-primary text-primary":"text-border"}`}/></button>)}
    </div>
  </div>;
}

export function ReportForm({mode,role,initialData,initialPhotos=[],cancelHref}:ReportFormProps){
  const router=useRouter();
  const simulation=useSimulation();
  const { user } = useAuth();
  const { students, teachers, classes, programs, reports, createReport, updateReport } = simulation;
  const reportsPath=cancelHref??(role==="teacher"?"/teacher/reports":"/admin/reports");
  const initialStudent=initialData?.studentId?students.find(s=>s.id===initialData.studentId):undefined;
  const initialTeacher=initialData?.teacherId?teachers.find(t=>t.id===initialData.teacherId):undefined;
  const initialProgram=initialData?.programId?programs.find(p=>p.id===initialData.programId):undefined;
  const initialClass=initialData?.classId?classes.find(c=>c.id===initialData.classId):undefined;

  const initialForm=useMemo<ReportFormState>(()=>({
    studentId:initialStudent?.id??"",studentName:initialStudent?.name??"",
    teacherId:initialTeacher?.id??(role==="teacher"&&user?.entityId!=null?String(user.entityId):""),
    teacher:initialTeacher?.name??(role==="teacher"?user?.name??"":""),
    programId:initialProgram?.id??"",programName:initialProgram?.name??"",
    classId:initialClass?.id??"",className:initialClass?.name??"",subject:initialData?.subject??"",
    date:initialData?.date??getTodayInputValue(),meetingNumber:initialData?.meetingNumber??null,duration:initialData?.duration??60,
    attendance:initialData?.attendance??"Present",summary:initialData?.summary??"",homework:initialData?.homework??"",teacherNote:initialData?.teacherNote??"",recommendation:initialData?.recommendation??"",
    activities:initialData?.activities?.length?structuredClone(initialData.activities):[newActivity()],
  }),[initialStudent,initialTeacher,initialProgram,initialClass,initialData,role,user?.entityId,user?.name]);

  const [form,setForm]=useState(initialForm);
  const [photos,setPhotos]=useState<PhotoItem[]>(initialPhotos.map((item,i)=>typeof item === "string" ? ({id:`initial-${i}`,url:item,name:`Foto ${i+1}`}) : item));
  const [baseline,setBaseline]=useState(()=>({form:initialForm,photos:initialPhotos.map((item)=>typeof item === "string" ? item : item.url)}));
  const [errors,setErrors]=useState<Errors>({});
  const [submitError,setSubmitError]=useState<string | null>(null);
  const [saveFeedback,setSaveFeedback]=useState<SaveFeedback | null>(null);
  const [submitMode,setSubmitMode]=useState<SubmitMode>(null);
  const [leaveOpen,setLeaveOpen]=useState(false);
  const formRef=useRef<HTMLFormElement>(null);
  const alertRef=useRef<HTMLParagraphElement>(null);
  const availableStudents = useMemo(() => students.filter((item) => item.status !== "Inactive"), [students]);
  const availableTeachers = useMemo(() => teachers.filter((item) => item.status === "Active"), [teachers]);
  const availableClasses = classes;
  const autoMeetingNumber = useMemo(() => getMeetingNumber(reports, form.studentId, form.date), [reports, form.studentId, form.date]);
  const meetingNumber = form.meetingNumber ?? autoMeetingNumber;
  const isDirty=!sameForm(form,baseline.form)||!sameStringArray(photos.map((photo)=>photo.url),baseline.photos);
  useUnsavedChanges(isDirty);

  const setField=<K extends keyof ReportFormState>(field:K,value:ReportFormState[K])=>{
    setForm(current=>({...current,[field]:value}));
    setErrors(current=>({...current,[field as keyof Errors]:undefined}));
    setSubmitError(null);
  };
  const setRelation=(field:"student"|"teacher"|"program",id:string)=>{
    if(field==="student"){const item=students.find(s=>s.id===id);setForm(c=>({...c,studentId:id,studentName:item?.name??""}));setErrors(c=>({...c,studentId:undefined}));setSubmitError(null);return;}
    if(field==="teacher"){const item=teachers.find(t=>t.id===id);setForm(c=>({...c,teacherId:id,teacher:item?.name??""}));setErrors(c=>({...c,teacherId:undefined}));setSubmitError(null);return;}
    const item=programs.find(p=>p.id===id);setForm(c=>({...c,programId:id,programName:item?.name??""}));setErrors(c=>({...c,programId:undefined}));setSubmitError(null);
  };
  const updateActivity=<K extends keyof ReportActivity>(activityId:string,field:K,value:ReportActivity[K])=>{ setForm(c=>({...c,activities:c.activities.map(v=>v.id===activityId?{...v,[field]:value}:v)})); setSubmitError(null); if(field==="title" && typeof value==="string" && value.trim()) setErrors(current=>({...current,activities:undefined})); };
  const updateRating=(activityId:string,key:keyof ReportRatings,value:number)=>{setForm(c=>({...c,activities:c.activities.map(v=>v.id===activityId?{...v,ratings:{...v.ratings,[key]:value}}:v)}));setSubmitError(null);};
  const updateMaterial=(activityId:string,materialId:string,value:string)=>{setForm(c=>({...c,activities:c.activities.map(v=>v.id===activityId?{...v,materials:v.materials.map(m=>m.id===materialId?{...m,title:value}:m)}:v)}));setSubmitError(null);};
  const addActivity=()=>{setForm(c=>({...c,activities:[...c.activities,newActivity()]}));setSubmitError(null);};
  const removeActivity=(id:string)=>{setForm(c=>({...c,activities:c.activities.length===1?c.activities:c.activities.filter(v=>v.id!==id)}));setSubmitError(null);};
  const addMaterial=(activityId:string)=>{setForm(c=>({...c,activities:c.activities.map(v=>v.id===activityId?{...v,materials:[...v.materials,newMaterial()]}:v)}));setSubmitError(null);};
  const removeMaterial=(activityId:string,materialId:string)=>{setForm(c=>({...c,activities:c.activities.map(v=>v.id===activityId?{...v,materials:v.materials.filter(m=>m.id!==materialId)}:v)}));setSubmitError(null);};

  function validate(){
    const next:Errors={};
    if(!form.classId)next.classId="Kelas wajib dipilih.";
    if(!form.studentId)next.studentId="Siswa wajib dipilih.";
    if(!form.teacherId)next.teacherId="Tutor wajib dipilih.";
    if(!form.programId)next.programId="Mata les wajib dipilih.";
    if(!form.subject.trim())next.subject="Mata pelajaran wajib diisi.";
    if(!form.date.trim())next.date="Tanggal wajib diisi.";
    if(!Number.isFinite(Number(form.duration))||Number(form.duration)<1)next.duration="Durasi harus lebih dari 0 menit.";
    if(form.meetingNumber!==null && (!Number.isSafeInteger(form.meetingNumber) || form.meetingNumber<1 || form.meetingNumber>10000))next.meetingNumber="Nomor pertemuan harus 1–10000.";
    if(!form.activities.some((activity) => activity.title.trim().length > 0))next.activities="Tambahkan minimal satu aktivitas pembelajaran.";
    setErrors(next);return Object.keys(next).length===0;
  }
  function buildReport():Report{
    return {
      id:initialData?.id??`report-${crypto.randomUUID()}`,studentId:form.studentId,studentName:form.studentName,teacherId:form.teacherId,teacher:form.teacher,
      programId:form.programId,programName:form.programName,classId:form.classId,className:form.className,date:form.date,meetingNumber:form.meetingNumber,
      subject:form.subject.trim(),status:"Published",duration:Number(form.duration),attendance:form.attendance,
      summary:form.summary,homework:form.homework,teacherNote:form.teacherNote,recommendation:form.recommendation,
      activities:form.activities,photos:photos.map(p=>({id:p.id,src:p.url,alt:p.name})),
    };
  }
  async function submit(){
    if(submitMode)return;
    if(!validate()){
      window.setTimeout(()=>formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),0);
      return;
    }
    setSubmitError(null);
    setSaveFeedback(null);
    setSubmitMode("saving");
    try {
      const report=buildReport();
      const persisted = mode==="edit"&&initialData?.id ? await updateReport(initialData.id,report) : await createReport(report);
      const nextReport = persisted ?? report;
      setBaseline({form,photos:photos.map(p=>p.url)});
      setSaveFeedback({
        title: mode === "edit" ? "Sesi diperbarui" : "Sesi berhasil disimpan",
        description: "Perubahan sesi tersimpan.",
        variant: "success",
      });
      window.setTimeout(()=>router.push(mode==="edit"?`/${role}/reports/${nextReport.id}`:reportsPath),350);
    } catch (error) {
      const persistedReport = error && typeof error === "object" && "persistedReport" in error ? (error as { persistedReport?: Report }).persistedReport : undefined;
      if (persistedReport) {
        setBaseline({form,photos:photos.map(p=>p.url)});
        setSaveFeedback({
          title: "Sesi tersimpan",
          description: error instanceof Error ? error.message : "Sesi tersimpan, tetapi beberapa dokumentasi belum tersinkronisasi.",
          variant: "success",
        });
        window.setTimeout(()=>router.push(`/${role}/reports/${persistedReport.id}`),500);
        return;
      }
      setSubmitError(error instanceof Error ? error.message : "Sesi gagal disimpan. Coba lagi.");
      window.setTimeout(()=>alertRef.current?.focus(),0);
    } finally { setSubmitMode(null); }
  }

  return <>
    <form ref={formRef} onSubmit={e=>{e.preventDefault();void submit();}} noValidate className="space-y-6">
      {submitError ? <p ref={alertRef} tabIndex={-1} role="alert" aria-live="assertive" className="rounded-2xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm font-medium text-danger">{submitError}</p> : null}
      <Card className="overflow-hidden p-0">
        <div className="border-b border-border/70 bg-surface-muted/20 px-5 py-3.5 sm:px-6"><div className="flex flex-wrap items-center justify-between gap-2 text-xs"><div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5"><span className="font-bold text-foreground">{meetingNumber ? `Pertemuan ke-${meetingNumber}` : "Pertemuan baru"}</span><span aria-hidden="true" className="text-border">·</span><span className="min-w-0 break-words text-muted">{form.subject || "Pilih mata les"}</span>{form.studentName ? <><span aria-hidden="true" className="text-border">·</span><span className="min-w-0 break-words text-muted">{form.studentName}</span></> : null}</div><span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 font-semibold tabular-nums text-foreground ring-1 ring-border/60"><Clock3 className="size-3.5 text-[var(--lw-gold)]"/>{Number(form.duration)||0} menit</span></div></div>

        <div className="space-y-7 p-5 sm:p-6">
          <ReportFormSection title="Informasi Pertemuan" description="Lengkapi informasi dasar pertemuan.">
            <div className="grid gap-5 tablet-two-col sm:grid-cols-2">
              <label className="space-y-2"><span className="flex items-center gap-2 text-sm font-semibold"><GraduationCap className="size-4 text-primary"/>Kelas *</span><select aria-label="Kelas" value={form.classId} onChange={e=>{const item=classes.find(c=>c.id===e.target.value);setForm(current=>({...current,classId:e.target.value,className:item?.name??""}));setErrors(current=>({...current,classId:undefined}));setSubmitError(null);}} aria-invalid={!!errors.classId} className={inputClass} disabled={submitMode!==null}><option value="">Pilih kelas</option>{availableClasses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>{errors.classId?<p className="text-xs text-danger">{errors.classId}</p>:null}</label>
              <label className="space-y-2"><span className="flex items-center gap-2 text-sm font-semibold"><UserRound className="size-4 text-primary"/>Siswa *</span><select aria-label="Siswa" value={form.studentId} onChange={e=>setRelation("student",e.target.value)} aria-invalid={!!errors.studentId} className={inputClass} disabled={submitMode!==null}><option value="">Pilih siswa</option>{availableStudents.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>{errors.studentId?<p className="text-xs text-danger">{errors.studentId}</p>:null}</label>
              <label className="space-y-2"><span className="text-sm font-semibold">Tutor *</span><select aria-label="Tutor" value={form.teacherId} onChange={e=>setRelation("teacher",e.target.value)} aria-invalid={!!errors.teacherId} className={inputClass} disabled={role==="teacher"||submitMode!==null}><option value="">Pilih tutor</option>{availableTeachers.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>{errors.teacherId?<p className="text-xs text-danger">{errors.teacherId}</p>:null}</label>
              <label className="space-y-2"><span className="text-sm font-semibold">Mata Les *</span><select aria-label="Mata les" value={form.programId} onChange={e=>setRelation("program",e.target.value)} aria-invalid={!!errors.programId} className={inputClass} disabled={submitMode!==null}><option value="">Pilih mata les</option>{programs.filter(p=>p.active).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>{errors.programId?<p className="text-xs text-danger">{errors.programId}</p>:null}</label>
              <label className="space-y-2"><span className="text-sm font-semibold">Mata Pelajaran *</span><input aria-label="Mata pelajaran" value={form.subject} onChange={e=>setField("subject",e.target.value)} aria-invalid={!!errors.subject} className={inputClass} placeholder="Contoh: Matematika" disabled={submitMode!==null}/>{errors.subject?<p className="text-xs text-danger">{errors.subject}</p>:<p className="text-xs text-muted">Materi pelajaran yang dibahas pada sesi ini.</p>}</label>
              <label className="space-y-2"><span className="flex items-center gap-2 text-sm font-semibold"><CalendarDays className="size-4 text-primary"/>Tanggal *</span><input aria-label="Tanggal sesi" type="date" value={form.date} onChange={e=>setField("date",e.target.value)} aria-invalid={!!errors.date} className={inputClass} disabled={submitMode!==null}/>{errors.date?<p className="text-xs text-danger">{errors.date}</p>:null}</label>
              <label className="space-y-2"><span className="flex items-center gap-2 text-sm font-semibold">Nomor Pertemuan</span><input aria-label="Nomor pertemuan manual" type="number" min="1" max="10000" value={form.meetingNumber??""} onChange={e=>setField("meetingNumber",e.target.value===""?null:Number(e.target.value))} aria-invalid={!!errors.meetingNumber} className={inputClass} disabled={submitMode!==null}/>{errors.meetingNumber?<p className="text-xs text-danger">{errors.meetingNumber}</p>:<p className="text-xs text-muted">Kosongkan untuk penomoran otomatis.</p>}</label>
              <label className="space-y-2"><span className="flex items-center gap-2 text-sm font-semibold"><Clock3 className="size-4 text-primary"/>Durasi (menit) *</span><input aria-label="Durasi sesi dalam menit" type="number" min="1" max="1440" value={form.duration} onChange={e=>setField("duration",Number(e.target.value))} aria-invalid={!!errors.duration} className={inputClass} disabled={submitMode!==null}/>{errors.duration?<p className="text-xs text-danger">{errors.duration}</p>:null}</label>
              <label className="space-y-2"><span className="text-sm font-semibold">Kehadiran</span><select aria-label="Kehadiran" value={form.attendance} onChange={e=>setField("attendance",e.target.value as AttendanceStatus)} className={inputClass} disabled={submitMode!==null}>{Object.entries(attendanceLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
            </div>
          </ReportFormSection>

          <ReportFormSection title="Ringkasan Pembelajaran" description="Tulis cerita singkat tentang apa yang terjadi selama pertemuan.">
            <textarea aria-label="Ringkasan pembelajaran" value={form.summary} onChange={e=>setField("summary",e.target.value)} className={`${textareaClass} min-h-36`} placeholder="Contoh: siswa memahami konsep pecahan setelah latihan bertahap..." disabled={submitMode!==null}/>
          </ReportFormSection>

          <ReportFormSection title="Aktivitas Pembelajaran" description="Catat nilai dan empat penilaian untuk setiap aktivitas; satu aktivitas dapat memiliki banyak materi.">
            <div className="space-y-5">
              {errors.activities ? <p className="rounded-xl border border-danger/20 bg-danger-background px-3 py-2.5 text-xs font-medium text-danger">{errors.activities}</p> : null}
              {form.activities.map((item,index)=><div key={item.id} className="rounded-[1.35rem] border border-border/80 bg-white/78 p-4 shadow-sm transition-all hover:border-primary/20 hover:shadow-md sm:p-5">
                <div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary/10 text-xs font-bold text-primary">{index+1}</span><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">Aktivitas {index+1}</p><p className="mt-1 break-words text-sm font-semibold leading-5">{item.title||"Aktivitas baru"}</p></div></div><button type="button" onClick={()=>removeActivity(item.id)} disabled={submitMode!==null||form.activities.length===1} className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-danger-background hover:text-danger disabled:opacity-30" aria-label={`Hapus aktivitas ${index+1}`}><Trash2 className="size-4"/></button></div>
                <label className="mt-4 block space-y-2"><span className="text-xs font-semibold uppercase tracking-wide text-muted">Judul aktivitas *</span><input aria-label={`Judul aktivitas ${index+1}`} aria-invalid={!!errors.activities && !item.title.trim()} value={item.title} onChange={e=>updateActivity(item.id,"title",e.target.value)} className={inputClass} placeholder="Misalnya: latihan menghitung benda" disabled={submitMode!==null}/></label>
                <div className="mt-5 rounded-2xl border border-primary/12 bg-primary/[0.035] p-4"><div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2"><span className="text-xs font-semibold text-muted">Nilai aktivitas</span><div className="flex items-center gap-2"><input aria-label={`Nilai aktivitas ${index+1}`} type="number" min="0" max="100" value={item.score ?? ""} onChange={e=>updateActivity(item.id,"score",e.target.value===""?null:Math.max(0,Math.min(100,Number(e.target.value))))} className={inputClass} disabled={submitMode!==null}/><span className="text-xs font-semibold text-muted">/100</span></div></label>
                  <div><p className="text-xs font-semibold text-muted">4 penilaian</p><div className="mt-3 grid gap-3 sm:grid-cols-2">{ratingLabels.map(([key,label])=><RatingControl key={key} value={item.ratings[key] ?? null} onChange={value=>updateRating(item.id,key,value)} label={label} disabled={submitMode!==null}/>)}</div></div>
                </div></div>

                <div className="mt-5 border-t border-border/70 pt-4"><div className="flex items-center justify-between gap-3"><div><h4 className="text-sm font-bold">Materi</h4><p className="text-xs text-muted">Materi yang dibahas dalam aktivitas ini.</p></div><Button type="button" aria-label={`Tambah materi pada aktivitas ${index+1}`} variant="secondary" onClick={()=>addMaterial(item.id)} disabled={submitMode!==null}><Plus className="mr-2 size-4"/>Tambah materi</Button></div>
                  <div className="mt-3 space-y-2.5">{item.materials.length?item.materials.map((material,materialIndex)=><div key={material.id} className="flex items-center gap-2"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-amber-500/10 text-xs font-bold text-amber-700 dark:text-amber-300">{materialIndex+1}</span><input aria-label={`Materi ${materialIndex+1} pada aktivitas ${index+1}`} value={material.title} onChange={e=>updateMaterial(item.id,material.id,e.target.value)} className={inputClass} placeholder="Misalnya: Bilangan 1–10" disabled={submitMode!==null}/><button type="button" onClick={()=>removeMaterial(item.id,material.id)} disabled={submitMode!==null} className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-danger-background hover:text-danger" aria-label={`Hapus materi ${materialIndex+1} dari aktivitas ${index+1}`}><Trash2 className="size-4"/></button></div>):<div className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-xs text-muted">Belum ada materi pada aktivitas ini.</div>}</div>
                </div>
              </div>)}
              <Button type="button" variant="secondary" onClick={addActivity} disabled={submitMode!==null} className="w-full"><Plus className="mr-2 size-4"/>Tambah aktivitas</Button>
            </div>
          </ReportFormSection>

          <ReportFormSection title="Catatan & Tindak Lanjut" description="Tambahkan konteks untuk pertemuan berikutnya.">
            <div className="grid gap-5 tablet-two-col sm:grid-cols-2"><label className="space-y-2"><span className="text-sm font-semibold">Homework</span><textarea aria-label="Homework" value={form.homework} onChange={e=>setField("homework",e.target.value)} className={textareaClass} placeholder="Tugas setelah sesi..." disabled={submitMode!==null}/></label><label className="space-y-2"><span className="text-sm font-semibold">Rekomendasi</span><textarea aria-label="Rekomendasi" value={form.recommendation} onChange={e=>setField("recommendation",e.target.value)} className={textareaClass} placeholder="Rekomendasi untuk sesi berikutnya..." disabled={submitMode!==null}/></label></div><label className="mt-5 block space-y-2"><span className="text-sm font-semibold">Catatan Tutor</span><textarea aria-label="Catatan Tutor" value={form.teacherNote} onChange={e=>setField("teacherNote",e.target.value)} className={textareaClass} placeholder="Catatan perkembangan siswa..." disabled={submitMode!==null}/></label>
          </ReportFormSection>

          <ReportFormSection title="Dokumentasi" description="Foto kegiatan sesi les, catatan papan tulis, atau hasil kerja siswa."><PhotoUpload photos={photos} onPhotosChange={setPhotos}/></ReportFormSection>
        </div>
      </Card>

      <div className="form-action-bar rounded-[1.35rem] border border-stone-200/80 bg-white/92 p-3 shadow-[0_-8px_28px_-26px_rgba(77,98,88,.4)] backdrop-blur-md sm:p-3.5"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-2"><Button type="button" variant="ghost" onClick={()=>{if(!isDirty)router.push(reportsPath);else setLeaveOpen(true);}} disabled={submitMode!==null}><ArrowLeft className="mr-2 size-4"/>Batal</Button></div><div className="w-full sm:w-auto"><Button type="submit" disabled={submitMode!==null} className="w-full sm:w-auto">{submitMode==="saving"?"Menyimpan...":<><Check className="mr-2 size-4"/>{mode==="edit"?"Simpan perubahan":"Simpan Sesi"}</>}</Button></div></div></div>
    </form>
    <ConfirmDialog open={leaveOpen} title="Tinggalkan halaman?" description="Perubahan yang belum disimpan akan hilang." confirmLabel="Tinggalkan" cancelLabel="Tetap di sini" destructive onConfirm={()=>{setLeaveOpen(false);router.push(reportsPath);}} onCancel={()=>setLeaveOpen(false)}/>
  <Toast open={saveFeedback!==null} title={saveFeedback?.title ?? ""} description={saveFeedback?.description} variant={saveFeedback?.variant ?? "success"} onClose={()=>setSaveFeedback(null)}/>
  </>;
}
