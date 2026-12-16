"use client";
import type { ReactNode } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LittleMascot } from "@/components/ui/little-mascot";
interface ErrorStateProps { icon?: ReactNode; title?: string; description?: string; onRetry?: () => void; }
export function ErrorState({ icon = <TriangleAlert className="size-5" />, title = "Terjadi kesalahan", description = "Data tidak dapat dimuat. Coba lagi beberapa saat.", onRetry }: ErrorStateProps) {
  return <div className="error-state-surface relative flex min-h-60 flex-col items-center justify-center overflow-hidden rounded-[1.5rem] border border-dashed border-danger/20 bg-[var(--lw-paper)] px-6 py-10 text-center shadow-[0_16px_40px_-32px_rgba(190,24,93,.25)]" role="alert" aria-live="assertive">
    <div aria-hidden="true" className="absolute -right-10 -top-10 size-28 rounded-full bg-danger/5 blur-2xl" />
    <div className="feedback-state-artwork relative grid size-16 place-items-center rounded-[1.25rem] bg-danger-background p-1 ring-1 ring-danger/10">
      <LittleMascot className="size-full opacity-90" />
      <span className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-xl border border-white bg-danger-background text-danger shadow-sm">{icon}</span>
    </div>
    <h2 className="mt-4 text-sm font-semibold sm:text-[15px]">{title}</h2>
    <p className="feedback-state-copy mt-1 max-w-md text-sm leading-6 text-muted">{description}</p>
    {onRetry ? <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}><RotateCcw className="size-4" />Coba lagi</Button> : null}
  </div>;
}
