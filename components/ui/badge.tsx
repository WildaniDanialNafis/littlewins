import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
type BadgeVariant = "default" | "success" | "warning" | "danger";
interface BadgeProps { children: ReactNode; variant?: BadgeVariant; className?: string }
const variants: Record<BadgeVariant, string> = {
  default: "bg-[var(--lw-sage)] text-[var(--lw-emerald-dark)] ring-1 ring-[var(--lw-sage-strong)]",
  success: "bg-primary/[0.08] text-[var(--lw-emerald-dark)] ring-1 ring-primary/15",
  warning: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/15 dark:text-amber-300",
  danger: "bg-danger-background text-danger ring-1 ring-danger/15",
};
export function Badge({ children, variant = "default", className }: BadgeProps) {
  return <span className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none tracking-tight", variants[variant], className)}>{children}</span>;
}
