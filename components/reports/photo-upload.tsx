"use client";

import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import type { DragEvent } from "react";

import { MAX_PHOTO_FILE_SIZE, MAX_PHOTOS_PER_REPORT, compressImageToBase64, isAcceptedImageType } from "@/lib/photo-storage";
import { LittleMascot } from "@/components/ui/little-mascot";

export interface PhotoItem { id: string; url: string; name: string }
interface PhotoUploadProps { photos: PhotoItem[]; onPhotosChange: (photos: PhotoItem[]) => void }
const ACCEPT_ATTRIBUTE = "image/jpeg,image/png,image/webp";

function createId() { return `${Date.now()}-${crypto.randomUUID()}`; }
function formatSizeLimit() { return `${Math.round(MAX_PHOTO_FILE_SIZE / (1024 * 1024))} MB`; }

export function PhotoUpload({ photos, onPhotosChange }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  async function handleFiles(files: FileList | File[] | null) {
    if (!files?.length || isProcessing) return;
    setError(null);
    const remainingSlots = MAX_PHOTOS_PER_REPORT - photos.length;
    if (remainingSlots <= 0) { setError(`Maksimal ${MAX_PHOTOS_PER_REPORT} foto per sesi les.`); return; }
    const selectedFiles = Array.from(files).slice(0, remainingSlots);
    const rejectedCount = Math.max(0, Array.from(files).length - selectedFiles.length);
    const messages: string[] = rejectedCount > 0 ? [`${rejectedCount} file tidak diproses karena batas foto tercapai.`] : [];
    setIsProcessing(true);
    try {
      const nextPhotos = [...photos];
      const existingNames = new Set(photos.map((photo) => photo.name.toLowerCase()));
      for (const file of selectedFiles) {
        if (!isAcceptedImageType(file.type)) { messages.push(`${file.name}: format tidak didukung.`); continue; }
        if (file.size > MAX_PHOTO_FILE_SIZE) { messages.push(`${file.name}: ukuran melebihi ${formatSizeLimit()}.`); continue; }
        if (existingNames.has(file.name.toLowerCase())) { messages.push(`${file.name}: foto sudah ditambahkan.`); continue; }
        try {
          const dataUrl = await compressImageToBase64(file);
          nextPhotos.push({ id: createId(), url: dataUrl, name: file.name });
          existingNames.add(file.name.toLowerCase());
        } catch (processingError) {
          messages.push(processingError instanceof Error ? `${file.name}: ${processingError.message}` : `${file.name}: foto gagal diproses.`);
        }
      }
      if (nextPhotos.length > photos.length) onPhotosChange(nextPhotos);
      if (messages.length) setError(messages.join(" "));
    } finally { setIsProcessing(false); }
  }

  function onDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDragging(false);
    void handleFiles(event.dataTransfer.files);
  }

  function removePhoto(id: string) { setError(null); onPhotosChange(photos.filter((photo) => photo.id !== id)); }
  const canAddMore = photos.length < MAX_PHOTOS_PER_REPORT;

  return <div className="space-y-4">
    <input ref={inputRef} id="report-photo-upload" type="file" aria-label="Pilih foto dokumentasi sesi" accept={ACCEPT_ATTRIBUTE} multiple disabled={isProcessing} className="sr-only" onChange={(event) => { void handleFiles(event.target.files); event.target.value = ""; }} />
    {photos.length > 0 ? <div className="space-y-3"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">Foto terpilih</p><p className="text-xs text-muted">Pilih foto terbaik untuk dokumentasi sesi.</p></div><span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">{photos.length}/{MAX_PHOTOS_PER_REPORT}</span></div><div className="photo-upload-grid grid gap-3">{photos.map((photo, index) => <div key={photo.id} className="group relative aspect-4/3 overflow-hidden rounded-2xl border border-border bg-surface-muted"><Image src={photo.url} alt={photo.name} fill unoptimized sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-cover transition duration-300 group-hover:scale-[1.03]"/><span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-1 text-[10px] font-bold text-white backdrop-blur">{index + 1}</span><button type="button" onClick={() => removePhoto(photo.id)} disabled={isProcessing} className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/65 text-white opacity-100 shadow-lg backdrop-blur transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 disabled:pointer-events-none disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100" aria-label={`Hapus ${photo.name}`}><X className="size-4" /></button></div>)}</div></div> : null}
    {canAddMore ? <button type="button" aria-label="Tambahkan foto sesi les" onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={onDrop} disabled={isProcessing} className={`flex min-h-36 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition ${isDragging ? "border-primary bg-primary/10 ring-4 ring-primary/10" : "border-border bg-surface-muted/40 hover:border-primary/35 hover:bg-surface-muted/70"} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-wait disabled:opacity-70`}>
      <div className={`grid size-14 place-items-center rounded-2xl p-1 transition ${isDragging ? "bg-primary/10 ring-1 ring-primary/20" : "bg-surface text-muted ring-1 ring-border"}`}>{isProcessing ? <LittleMascot className="size-full animate-pulse" /> : <ImagePlus className="size-5" />}</div>
      <span className="mt-3 text-sm font-semibold">{isProcessing ? "Chibi sedang menyiapkan foto..." : isDragging ? "Lepaskan foto di sini" : "Tambahkan foto sesi les"}</span>
      <span className="mt-1 max-w-md text-xs leading-5 text-muted">JPG, PNG, atau WebP · Maks. {formatSizeLimit()} per foto · Maks. {MAX_PHOTOS_PER_REPORT} foto. Kamu juga bisa drag & drop.</span>
    </button> : <div className="rounded-2xl border border-dashed border-border bg-surface-muted/40 px-6 py-5 text-center"><p className="text-sm font-semibold">Batas foto tercapai</p><p className="mt-1 text-xs text-muted">Hapus salah satu foto untuk menambahkan foto baru.</p></div>}
    {error ? <p role="alert" aria-live="assertive" className="rounded-xl bg-danger/5 px-3 py-2 text-xs leading-5 text-danger ring-1 ring-danger/10">{error}</p> : null}
    <div className="flex items-center justify-between gap-3 text-xs"><p className="text-muted" aria-live="polite">{photos.length} dari {MAX_PHOTOS_PER_REPORT} foto digunakan.</p>{photos.length > 0 ? <p className="font-medium text-muted">Foto akan dikompres otomatis</p> : null}</div>
  </div>;
}
