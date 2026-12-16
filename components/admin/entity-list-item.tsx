import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { GuardedLink } from "@/components/admin/guarded-link";
import { Button } from "@/components/ui/button";

interface EntityListItemProps { avatar?: ReactNode; title: string; description?: ReactNode; meta?: ReactNode; badge?: ReactNode; actionLabel?: string; actionHref?: string; onAction?: () => void; children?: ReactNode }

export function EntityListItem({ avatar, title, description, meta, badge, actionLabel = "Kelola", actionHref, onAction, children }: EntityListItemProps) {
  return (
    <div className="entity-list-item group relative flex min-w-0 flex-col gap-4 px-4 py-4 transition-colors hover:bg-[var(--lw-sage)]/35 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex min-w-0 items-start gap-3">
        {avatar ? <div className="shrink-0 [&>*]:rounded-2xl [&>*]:ring-1 [&>*]:ring-[var(--lw-sage-strong)]">{avatar}</div> : null}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2"><p className="min-w-0 text-sm font-bold tracking-tight text-foreground">{title}</p>{badge}</div>
          {description ? <div className="mt-1 text-xs leading-5 text-muted">{description}</div> : null}
          {meta ? <div className="mt-1.5 text-xs text-muted">{meta}</div> : null}
        </div>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2 pl-[3.25rem] sm:shrink-0 sm:pl-0">
        {children}
        {actionHref ? <GuardedLink href={actionHref} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--lw-sage-strong)] bg-[var(--lw-paper)] px-3.5 text-sm font-semibold text-[var(--lw-emerald-dark)] shadow-sm transition hover:-translate-y-px hover:bg-[var(--lw-sage)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10">{actionLabel}<ArrowRight className="size-3.5" /></GuardedLink> : onAction ? <Button type="button" variant="secondary" size="sm" onClick={onAction}>{actionLabel}</Button> : null}
      </div>
    </div>
  );
}
