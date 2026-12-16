import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

interface ReportFormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
}

export function ReportFormSection({ title, description, children, action }: ReportFormSectionProps) {
  return (
    <section className="group rounded-[1.5rem] border border-stone-200/80 bg-[linear-gradient(180deg,rgba(255,253,247,.96),rgba(250,248,240,.72))] p-4 shadow-[0_16px_42px_-34px_rgba(77,98,88,.34)] transition-shadow hover:shadow-[0_20px_46px_-34px_rgba(46,139,104,.2)] sm:p-5">
      <div className="mb-5 flex flex-col gap-3 border-b border-stone-200/70 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/[0.09] text-primary ring-1 ring-primary/[0.12] transition group-hover:scale-[1.03]">
            <Sparkles className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-foreground">{title}</h2>
            {description ? <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{description}</p> : null}
          </div>
        </div>
        {action ? (
          <div className="w-full shrink-0 sm:w-auto [&>*]:w-full [&>a]:w-full sm:[&>*]:w-auto sm:[&>a]:w-auto">
            {action}
          </div>
        ) : null}
      </div>
      {children}
    </section>
  );
}
