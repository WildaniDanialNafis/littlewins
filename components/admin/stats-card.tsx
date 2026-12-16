import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LittleMascot } from "@/components/ui/little-mascot";

interface StatsCardProps {
  label: string;
  value: string | number;
  description: string;
  icon?: ReactNode;
}

export function StatsCard({ label, value, description, icon }: StatsCardProps) {
  return (
    <Card elevated className="stats-card surface-interactive relative overflow-hidden p-4 sm:p-5">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 size-32 rounded-full bg-primary/[0.06] blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 left-1/2 size-24 -translate-x-1/2 rounded-full bg-[var(--lw-gold)]/[0.07] blur-2xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-[-0.03em] tabular-nums sm:text-3xl">{value}</p>
          <p className="mt-1 text-xs leading-5 text-muted">{description}</p>
        </div>
        <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[var(--lw-sage)] p-1 ring-1 ring-[var(--lw-sage-strong)]">
          {icon ?? <LittleMascot className="size-full" />}
        </div>
      </div>
      <div className="relative mt-4 flex items-center gap-1.5 text-[10px] font-semibold text-primary/75">
        <Sparkles className="size-3" aria-hidden="true" />
        Ringkasan singkat
      </div>
    </Card>
  );
}
