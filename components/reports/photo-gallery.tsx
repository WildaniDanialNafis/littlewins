"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { ReportPhoto } from "@/data";
import { getDisplayImageSrc, getFullImageSrc } from "@/lib/photo-storage";

interface PhotoGalleryProps { photos: ReportPhoto[] }
const focusableSelector = ["button:not([disabled])", "a[href]", "input:not([disabled])", "select:not([disabled])", "textarea:not([disabled])", '[tabindex]:not([tabindex="-1"])'].join(",");

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const dialogId = useId();
  const titleId = `${dialogId}-title`;
  const isOpen = activeIndex !== null;
  const normalizedActiveIndex = activeIndex === null || photos.length === 0 ? null : Math.min(activeIndex, photos.length - 1);
  const activePhoto = normalizedActiveIndex !== null ? (photos[normalizedActiveIndex] ?? null) : null;

  useEffect(() => {
    if (!isOpen) {
      const element = restoreFocusRef.current;
      restoreFocusRef.current = null;
      if (element && document.contains(element)) requestAnimationFrame(() => element.focus());
      return;
    }
    requestAnimationFrame(() => closeButtonRef.current?.focus());
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") { event.preventDefault(); setActiveIndex(null); return; }
      if (event.key === "ArrowRight" && photos.length > 1) { event.preventDefault(); setActiveIndex((current) => current === null ? 0 : (current + 1) % photos.length); return; }
      if (event.key === "ArrowLeft" && photos.length > 1) { event.preventDefault(); setActiveIndex((current) => current === null ? 0 : (current - 1 + photos.length) % photos.length); return; }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusableElements = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector)).filter((element) => !element.hasAttribute("disabled") && element.offsetParent !== null);
      if (!focusableElements.length) { event.preventDefault(); return; }
      const first = focusableElements[0]; const last = focusableElements[focusableElements.length - 1]; const current = document.activeElement;
      if (event.shiftKey && current === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && current === last) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", handleKeyDown); document.body.style.overflow = previousOverflow; };
  }, [isOpen, photos.length]);

  if (!photos.length) return null;

  function openPhoto(index: number) {
    const activeElement = document.activeElement;
    restoreFocusRef.current = activeElement instanceof HTMLElement ? activeElement : null;
    setActiveIndex(index);
  }
  function closePhoto() { setActiveIndex(null); }
  function showPrevious() { setActiveIndex((current) => current === null ? 0 : (current - 1 + photos.length) % photos.length); }
  function showNext() { setActiveIndex((current) => current === null ? 0 : (current + 1) % photos.length); }

  return <>
    <section aria-labelledby={`${dialogId}-gallery-heading`} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10"><ImageIcon className="size-5"/></span>
          <div><h2 id={`${dialogId}-gallery-heading`} className="text-sm font-bold sm:text-base">Dokumentasi sesi</h2><p className="mt-0.5 text-xs text-muted">Foto kegiatan belajar yang tersimpan di sesi ini.</p></div>
        </div>
        <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-muted">{photos.length} foto</span>
      </div>
      <div className="photo-gallery-grid grid gap-3">
        {photos.map((photo, index) => <button key={photo.id} type="button" onClick={() => openPhoto(index)} className="photo-gallery-tile group relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/80 bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2" aria-label={`Buka foto ${index + 1} dari ${photos.length}`}>
          <Image src={getDisplayImageSrc(photo.src)} alt={photo.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-black/0 opacity-70" aria-hidden="true" />
          <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-1 text-[10px] font-bold text-white backdrop-blur">{index + 1}</span>
          <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/85 text-stone-700 opacity-100 shadow-sm backdrop-blur transition sm:opacity-0 sm:group-hover:opacity-100"><ImageIcon className="size-4"/></span>
        </button>)}
      </div>
    </section>

    {isOpen && activePhoto && typeof document !== "undefined" ? createPortal(
      <div ref={dialogRef} className="photo-lightbox fixed inset-0 z-[9990] flex flex-col bg-stone-950/96" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={closePhoto}>
        <h2 id={titleId} className="sr-only">Preview dokumentasi {(normalizedActiveIndex ?? 0) + 1} dari {photos.length}</h2>
        <div className="flex min-h-0 flex-1 flex-col p-3 sm:p-5" onClick={(event) => event.stopPropagation()}>
          <div className="photo-lightbox-header flex shrink-0 items-center justify-between gap-3 px-1 pb-3 text-white sm:px-3">
            <div><p className="text-sm font-bold">Dokumentasi sesi</p><p className="text-xs text-white/60">{(normalizedActiveIndex ?? 0) + 1} dari {photos.length}</p></div>
            <button ref={closeButtonRef} type="button" onClick={closePhoto} className="grid size-10 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80" aria-label="Tutup preview"><X className="size-5"/></button>
          </div>
          <div className="photo-lightbox-stage relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-black/30 ring-1 ring-white/10">
            <Image src={getFullImageSrc(activePhoto.src)} alt={activePhoto.alt} fill sizes="100vw" className="photo-lightbox-image object-contain p-2 sm:p-4" priority />
            {photos.length > 1 ? <><button type="button" onClick={showPrevious} className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white shadow-lg backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:left-4" aria-label="Foto sebelumnya"><ChevronLeft className="size-6"/></button><button type="button" onClick={showNext} className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white shadow-lg backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:right-4" aria-label="Foto berikutnya"><ChevronRight className="size-6"/></button></> : null}
          </div>
          {photos.length > 1 ? <div className="mt-3 shrink-0 overflow-x-auto pb-1"><div className="flex min-w-max justify-center gap-2 px-2">{photos.map((photo, index) => <button key={photo.id} type="button" onClick={() => setActiveIndex(index)} className={`relative size-14 overflow-hidden rounded-lg border transition sm:size-16 ${index === normalizedActiveIndex ? "border-white ring-2 ring-white/50" : "border-white/15 opacity-60 hover:opacity-100"}`} aria-label={`Lihat foto ${index + 1}`} aria-current={index === normalizedActiveIndex ? "true" : undefined}><Image src={getDisplayImageSrc(photo.src)} alt="" fill sizes="64px" className="object-cover" /></button>)}</div></div> : null}
        </div>
      </div>,
      document.body,
    ) : null}
  </>;
}
