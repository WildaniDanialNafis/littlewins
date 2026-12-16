import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { LittleMascot } from "./little-mascot";

interface EmptyStateProps { icon?: ReactNode; title: string; description: string; action?: ReactNode }
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return <div className="empty-state-surface relative flex min-h-72 flex-col items-center justify-center overflow-hidden rounded-[1.5rem] border border-dashed border-[var(--lw-sage-strong)] bg-[var(--lw-paper)] px-6 py-12 text-center shadow-[0_16px_40px_-32px_rgba(46,139,104,.35)]" role="status">
    <Sparkles aria-hidden="true" className="absolute right-6 top-5 size-4 text-[var(--lw-gold)]/70" />
    <div className="feedback-state-artwork relative grid size-16 place-items-center rounded-[1.25rem] bg-primary/[0.06] p-1 ring-1 ring-primary/10">
      <LittleMascot className="size-full" />
      {icon ? <span className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-xl border border-white bg-[var(--lw-paper)] text-primary shadow-sm">{icon}</span> : null}
    </div>
    <h2 className="mt-4 text-sm font-bold tracking-tight sm:text-[15px]">{title}</h2>
    <p className="feedback-state-copy mt-1.5 max-w-md text-sm leading-6 text-muted">{description}</p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>;
}
