"use client";

import { ArrowLeft, Eye, EyeOff, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Teacher } from "@/data";
import { useSimulation } from "@/components/simulation/simulation-provider";
import { EntityFormSection } from "@/components/admin/entity-form-section";
import { useUnsavedChanges } from "@/components/admin/use-unsaved-changes";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const inputClass = "ui-input h-11 w-full px-3 text-sm text-foreground outline-none";
const MIN_PASSWORD=4;
const STRICT_PASSWORD = 12;

export function TeacherForm({mode="create",initialData,cancelHref="/admin/teachers"}:{mode?:"create"|"edit";initialData?:Partial<Teacher>;cancelHref?:string}){
  const router=useRouter(); const {createTeacher,updateTeacher}=useSimulation();
  const [name,setName]=useState(initialData?.name??""); const [username,setUsername]=useState(initialData?.username??initialData?.tutorCode??""); const [password,setPassword]=useState(""); const [showPassword,setShowPassword]=useState(false); const [strictPassword,setStrictPassword]=useState(false); const [status,setStatus]=useState<Teacher["status"]>(initialData?.status??"Active");
  const [baseline,setBaseline]=useState(`${name}\u0000${username}\u0000${status}\u0000`); const [saving,setSaving]=useState(false); const [saved,setSaved]=useState(false); const [leaveOpen,setLeaveOpen]=useState(false); const ref=useRef<HTMLInputElement>(null); const dirty=`${name}\u0000${username}\u0000${status}\u0000${password}`!==baseline; useUnsavedChanges(dirty);
  async function submit(e:React.FormEvent){e.preventDefault();if(saving)return;if(!name.trim()||!username.trim()||(mode==="create"&&password.length<(strictPassword?STRICT_PASSWORD:MIN_PASSWORD))){ref.current?.focus();return;}setSaving(true);try{const payload:Teacher={id:initialData?.id??"",name:name.trim(),username:username.trim().toLowerCase(),tutorCode:username.trim(),accountPassword:password||undefined,email:initialData?.email??"",subject:initialData?.subject??"Tutor",classes:0,status};const persisted=mode==="edit"&&initialData?.id?await updateTeacher(initialData.id,payload):await createTeacher(payload);setName(persisted.name);setUsername(persisted.username??persisted.tutorCode??"");setPassword("");setStatus(persisted.status);setBaseline(`${persisted.name}\u0000${persisted.username??persisted.tutorCode??""}\u0000${persisted.status}\u0000`);setSaved(true);window.setTimeout(()=>router.push(cancelHref),350)}finally{setSaving(false)}}
  return <><form onSubmit={submit} className="space-y-6"><Card className="p-5 sm:p-6"><EntityFormSection title="Akun Tutor" description="Akun tutor menyimpan identitas dan akses login. Keanggotaan kelas dikelola dari menu Kelas."><div className="grid gap-4 tablet-two-col sm:grid-cols-2"><label className="space-y-2"><span className="text-sm font-medium">Nama Tutor <span className="text-danger">*</span></span><input ref={ref} value={name} onChange={e=>setName(e.target.value)} className={inputClass} autoComplete="name"/></label><label className="space-y-2"><span className="text-sm font-medium">Username Login <span className="text-danger">*</span></span><input value={username} onChange={e=>setUsername(e.target.value.toLowerCase())} className={inputClass} autoComplete="username" placeholder="contoh: laila.hafidzah"/></label><label className="space-y-2"><span className="text-sm font-medium">{mode==="create"?"Password Login":"Password Baru (opsional)"} {mode==="create"&&<span className="text-danger">*</span>}</span><div className="relative"><input type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} minLength={mode==="create"?(strictPassword?STRICT_PASSWORD:MIN_PASSWORD):undefined} className={`${inputClass} pr-10`} autoComplete="new-password" placeholder={mode==="create"?`Minimal ${strictPassword?STRICT_PASSWORD:MIN_PASSWORD} karakter`:"Kosongkan bila tidak diubah"}/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute inset-y-0 right-0 px-3 text-muted" aria-label={showPassword?"Sembunyikan password":"Tampilkan password"}>{showPassword?<EyeOff className="size-4"/>:<Eye className="size-4"/>}</button></div></label>
        <div className="col-span-full -mt-1 flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-muted px-4 py-3">
          <div>
            <p className="text-sm font-medium">Validasi password ketat</p>
            <p className="mt-0.5 text-xs text-muted">Aktif: minimal {STRICT_PASSWORD} karakter. Nonaktif: password lebih mudah diingat, minimal {MIN_PASSWORD} karakter.</p>
          </div>
          <button type="button" role="switch" aria-checked={strictPassword} aria-label="Validasi password ketat" onClick={() => setStrictPassword((value) => !value)} className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${strictPassword ? "bg-primary" : "bg-surface-strong"}`}><span className={`size-5 rounded-full bg-white shadow-sm transition-transform ${strictPassword ? "translate-x-5" : "translate-x-0"}`} /></button>
        </div>
        <label className="space-y-2"><span className="text-sm font-medium">Status Akun</span><select value={status} onChange={e=>setStatus(e.target.value as Teacher["status"])} className={inputClass}><option value="Active">Aktif & bisa login</option><option value="Inactive">Nonaktif & tidak bisa login</option></select></label></div></EntityFormSection></Card>
    <div className="rounded-lg border border-border bg-surface-muted p-4 text-sm text-muted">Setelah akun dibuat, tutor bisa langsung login menggunakan username/password tersebut. Kelas dipilih pada Form Sesi dan dikelola dari halaman Kelas.</div>
    <div className="form-action-bar flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"><Button type="button" variant="ghost" onClick={()=>dirty?setLeaveOpen(true):router.push(cancelHref)} disabled={saving}><ArrowLeft className="mr-2 size-4"/>Batal</Button><Button type="submit" disabled={saving}><Save className="mr-2 size-4"/>{saving?("Menyimpan..."):(mode==="edit"?"Simpan perubahan":"Buat akun tutor")}</Button></div></form><ConfirmDialog open={leaveOpen} title="Tinggalkan halaman?" description="Perubahan yang belum disimpan akan hilang." confirmLabel="Tinggalkan" cancelLabel="Tetap di sini" destructive onConfirm={()=>router.push(cancelHref)} onCancel={()=>setLeaveOpen(false)}/><Toast open={saved} title={mode==="edit"?"Akun tutor diperbarui":"Akun tutor dibuat"} description="Akun login tersimpan di database. Keanggotaan kelas dikelola dari menu Kelas." variant="success" onClose={()=>setSaved(false)}/></>;
}
