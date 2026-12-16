import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CardProps = HTMLAttributes<HTMLDivElement> & { elevated?: boolean; interactive?: boolean };
export function Card({ className, elevated = false, interactive = false, ...props }: CardProps) {
  return <div className={cn(
    "card-chibi-surface min-w-0 rounded-[1.35rem] border border-border bg-surface",
    elevated && "shadow-[0_16px_38px_-28px_rgba(77,98,88,.3)]",
    interactive && "surface-interactive hover:border-[var(--lw-sage-strong)] hover:shadow-[0_20px_42px_-28px_rgba(46,139,104,.22)]",
    className,
  )} {...props} />;
}
