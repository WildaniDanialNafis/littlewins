import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { LittleMascot } from "@/components/ui/little-mascot";

interface EntityFormSectionProps { title: string; description?: string; children: ReactNode }

export function EntityFormSection({ title, description, children }: EntityFormSectionProps) {
  return (
    <section className="form-section-themed rounded-[1.4rem] border border-[var(--lw-sage-strong)]/70 bg-[var(--lw-paper)] p-4 shadow-[0_16px_36px_-30px_rgba(46,139,104,.28)] sm:p-5">
      <div className="mb-5 flex min-w-0 items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lw-sage)] p-1 ring-1 ring-[var(--lw-sage-strong)]">
          <LittleMascot className="size-full" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold tracking-tight">{title}</h2>
            <Sparkles aria-hidden="true" className="size-3.5 text-[var(--lw-gold)]" />
          </div>
          {description ? <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{description}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}
