import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { LittleMascot } from "./little-mascot";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  eyebrow?: string;
  meta?: ReactNode;
  backHref?: string;
  backLabel?: string;
}

export function PageHeader({ title, description, action, eyebrow, meta, backHref, backLabel = "Kembali" }: PageHeaderProps) {
  return (
    <header className="page-hero relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 size-72 rounded-full bg-primary/[0.07] blur-3xl" />
      <div aria-hidden="true" className="absolute right-4 top-4 hidden items-center gap-2 sm:flex">
        <Sparkles className="size-3.5 text-[var(--lw-gold)]" />
        <LittleMascot className="size-14" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/3 size-52 rounded-full bg-violet-400/[0.05] blur-3xl" />

      <div className="relative flex min-w-0 flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div className="min-w-0 flex-1">
          {backHref ? (
            <Link
              href={backHref}
              className="mb-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-muted transition hover:bg-[var(--lw-sage)] hover:text-[var(--lw-emerald-dark)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10"
            >
              <ArrowLeft className="size-3.5 shrink-0" />
              {backLabel}
            </Link>
          ) : null}

          {eyebrow ? (
            <p className="mb-2.5 inline-flex max-w-full rounded-full bg-primary/[0.08] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
              <span className="min-w-0 break-words">{eyebrow}</span>
            </p>
          ) : null}

          <div className="flex min-w-0 flex-wrap items-start gap-x-3 gap-y-2">
            <h1 className="min-w-0 flex-1 text-[1.8rem] font-bold tracking-[-0.035em] text-foreground sm:text-[2rem]">
              {title}
            </h1>
            {meta ? <div className="max-w-full shrink-0 self-center">{meta}</div> : null}
          </div>

          {description ? (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-[15px]">
              {description}
            </p>
          ) : null}
        </div>

        {action ? (
          <div data-page-action className="w-full shrink-0 lg:w-auto">
            {action}
          </div>
        ) : null}
      </div>
    </header>
  );
}
