"use client";
import { ArrowLeft, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SchoolClass } from "@/data";
import { useSimulation } from "@/components/simulation/simulation-provider";
import { EntityFormSection } from "@/components/admin/entity-form-section";
import { useUnsavedChanges } from "@/components/admin/use-unsaved-changes";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
const inputClass = "ui-input h-11 w-full px-3 text-sm text-foreground outline-none";
export function ClassForm({mode="create",initialData,cancelHref="/admin/classes"}:{mode?:"create"|"edit";initialData?:Partial<SchoolClass>;cancelHref?:string}){
 const router=useRouter();const {createClass,updateClass}=useSimulation();const [name,setName]=useState(initialData?.name??"");const [baseline,setBaseline]=useState(initialData?.name??"");const [saving,setSaving]=useState(false);const [saved,setSaved]=useState(false);const [leaveOpen,setLeaveOpen]=useState(false);const dirty=name!==baseline;useUnsavedChanges(dirty);
 async function submit(e:React.FormEvent){e.preventDefault();if(saving||!name.trim())return;setSaving(true);try{const payload:SchoolClass={id:initialData?.id??"",name:name.trim(),status:"active"};const persisted=mode==="edit"&&initialData?.id?await updateClass(initialData.id,payload):await createClass(payload);setName(persisted.name);setBaseline(persisted.name);setSaved(true);window.setTimeout(()=>router.push(cancelHref),350)}finally{setSaving(false)}}
 return <><form onSubmit={submit} className="space-y-6"><Card className="p-5 sm:p-6"><EntityFormSection title="Data Kelas" description="Hanya nama kelas disimpan pada tabel classes."><label className="block max-w-xl space-y-2"><span className="text-sm font-medium">Nama Kelas <span className="text-danger">*</span></span><input value={name} onChange={e=>setName(e.target.value)} className={inputClass} placeholder="Contoh: SD 5"/></label></EntityFormSection></Card><div className="form-action-bar flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"><Button type="button" variant="ghost" onClick={()=>dirty?setLeaveOpen(true):router.push(cancelHref)} disabled={saving}><ArrowLeft className="mr-2 size-4"/>Batal</Button><Button type="submit" disabled={saving}><Save className="mr-2 size-4"/>{saving?"Menyimpan...":mode==="edit"?"Simpan perubahan":"Simpan kelas"}</Button></div></form><ConfirmDialog open={leaveOpen} title="Tinggalkan halaman?" description="Perubahan yang belum disimpan akan hilang." confirmLabel="Tinggalkan" cancelLabel="Tetap di sini" destructive onConfirm={()=>router.push(cancelHref)} onCancel={()=>setLeaveOpen(false)}/><Toast open={saved} title={mode==="edit"?"Kelas diperbarui":"Kelas ditambahkan"} description="Perubahan tersimpan di database." variant="success" onClose={()=>setSaved(false)}/></>;
}
