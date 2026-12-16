"use client";

import { ArrowLeft, Eye, EyeOff, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Student } from "@/data";
import { EntityFormSection } from "@/components/admin/entity-form-section";
import { useUnsavedChanges } from "@/components/admin/use-unsaved-changes";
import { useSimulation } from "@/components/simulation/simulation-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const inputClass = "ui-input h-11 w-full px-3 text-sm text-foreground outline-none";
const MIN_PASSWORD = 4;
const STRICT_PASSWORD = 12;

export function StudentForm({mode="create",initialData,cancelHref="/admin/students"}:{mode?:"create"|"edit";initialData?:Partial<Student>;cancelHref?:string}){
  const router=useRouter();
  const {createStudent,updateStudent}=useSimulation();
  const [name,setName]=useState(initialData?.name??"");
  const [username,setUsername]=useState(initialData?.username??initialData?.studentId??"");
  const [password,setPassword]=useState("");
  const [showPassword,setShowPassword]=useState(false);
  const [strictPassword,setStrictPassword]=useState(false);
  const [status,setStatus]=useState<Student["status"]>(initialData?.status??"Active");
  const [baseline,setBaseline]=useState(`${name}\u0000${username}\u0000${status}\u0000`);
  const [saving,setSaving]=useState(false); const [saved,setSaved]=useState(false); const [leaveOpen,setLeaveOpen]=useState(false);
  const ref=useRef<HTMLInputElement>(null);
  const dirty=`${name}\u0000${username}\u0000${status}\u0000${password}`!==baseline;
  useUnsavedChanges(dirty);

  async function submit(e:React.FormEvent){
    e.preventDefault();
    if(saving)return;
    if(!name.trim()||!username.trim()||(mode==="create"&&password.length<(strictPassword?STRICT_PASSWORD:MIN_PASSWORD))){ref.current?.focus();return;}
    setSaving(true);
    try{
      const payload:Student={id:initialData?.id??"",name:name.trim(),studentId:username.trim(),username:username.trim().toLowerCase(),accountPassword:password||undefined,email:initialData?.email??"",status};
      const persisted=mode==="edit"&&initialData?.id?await updateStudent(initialData.id,payload):await createStudent(payload);
      setName(persisted.name);setUsername(persisted.username??persisted.studentId);setPassword("");setStatus(persisted.status);setBaseline(`${persisted.name}\u0000${persisted.username??persisted.studentId}\u0000${persisted.status}\u0000`);setSaved(true);
      window.setTimeout(()=>router.push(cancelHref),350);
    } finally {setSaving(false);}
  }

  return <><form onSubmit={submit} className="space-y-6">
    <Card className="p-5 sm:p-6"><EntityFormSection title="Data Siswa" description="Akun siswa menyimpan identitas dan akses login. Kelas dipilih pada saat membuat sesi.">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2"><span className="text-sm font-medium">Nama Siswa <span className="text-danger">*</span></span><input ref={ref} value={name} onChange={e=>setName(e.target.value)} className={inputClass} autoComplete="name"/></label>
        <label className="space-y-2"><span className="text-sm font-medium">Username Login <span className="text-danger">*</span></span><input value={username} onChange={e=>setUsername(e.target.value.toLowerCase())} className={inputClass} autoComplete="username" placeholder="contoh: azka.hidayat"/></label>
        <label className="space-y-2"><span className="text-sm font-medium">{mode==="create"?"Password Login":"Password Baru (opsional)"} {mode==="create"&&<span className="text-danger">*</span>}</span><div className="relative"><input type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} minLength={mode==="create"?(strictPassword?STRICT_PASSWORD:MIN_PASSWORD):undefined} className={`${inputClass} pr-10`} autoComplete={mode==="create"?"new-password":"new-password"} placeholder={mode==="create"?`Minimal ${strictPassword?STRICT_PASSWORD:MIN_PASSWORD} karakter`:"Kosongkan bila tidak diubah"}/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute inset-y-0 right-0 px-3 text-muted" aria-label={showPassword?"Sembunyikan password":"Tampilkan password"}>{showPassword?<EyeOff className="size-4"/>:<Eye className="size-4"/>}</button></div></label>
        <div className="col-span-full -mt-1 flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-muted px-4 py-3">
          <div>
            <p className="text-sm font-medium">Validasi password ketat</p>
            <p className="mt-0.5 text-xs text-muted">Aktif: minimal {STRICT_PASSWORD} karakter. Nonaktif: password lebih mudah diingat, minimal {MIN_PASSWORD} karakter.</p>
          </div>
          <button type="button" role="switch" aria-checked={strictPassword} aria-label="Validasi password ketat" onClick={() => setStrictPassword((value) => !value)} className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${strictPassword ? "bg-primary" : "bg-surface-strong"}`}><span className={`size-5 rounded-full bg-white shadow-sm transition-transform ${strictPassword ? "translate-x-5" : "translate-x-0"}`} /></button>
        </div>
        <label className="space-y-2"><span className="text-sm font-medium">Status Akun</span><select value={status} onChange={e=>setStatus(e.target.value as Student["status"])} className={inputClass}><option value="Active">Aktif & bisa login</option><option value="Inactive">Nonaktif & tidak bisa login</option></select></label>
      </div>
    </EntityFormSection></Card>
    <div className="rounded-lg border border-border bg-surface-muted p-4 text-sm text-muted">Username dan password ini adalah kredensial login siswa. Karena akun menggunakan user ID yang sama dengan data relasi, sesi les dan laporan otomatis tetap terhubung ke siswa yang sama.</div>
    <div className="form-action-bar flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"><Button type="button" variant="ghost" onClick={()=>dirty?setLeaveOpen(true):router.push(cancelHref)} disabled={saving}><ArrowLeft className="mr-2 size-4"/>Batal</Button><Button type="submit" disabled={saving}>{saving?<><span>Menyimpan...</span></>:<><Save className="mr-2 size-4"/>{mode==="edit"?"Simpan perubahan":"Buat akun siswa"}</>}</Button></div>
  </form><ConfirmDialog open={leaveOpen} title="Tinggalkan halaman?" description="Perubahan yang belum disimpan akan hilang." confirmLabel="Tinggalkan" cancelLabel="Tetap di sini" destructive onConfirm={()=>router.push(cancelHref)} onCancel={()=>setLeaveOpen(false)}/><Toast open={saved} title={mode==="edit"?"Akun siswa diperbarui":"Akun siswa dibuat"} description="Akun login tersimpan di database. Kelas dipilih pada saat membuat sesi." variant="success" onClose={()=>setSaved(false)}/></>;
}
