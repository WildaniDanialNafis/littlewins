import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "soft";
type ButtonSize = "sm" | "md" | "lg";
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: ButtonVariant; size?: ButtonSize; ref?: Ref<HTMLButtonElement> }

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 rounded-[0.85rem] px-3 text-xs",
  md: "min-h-11 rounded-[1rem] px-4 text-sm",
  lg: "min-h-12 rounded-[1.05rem] px-5 text-sm",
};

const variants: Record<ButtonVariant, string> = {
  primary: "button-chibi bg-[var(--lw-emerald)] text-white shadow-[0_14px_28px_-14px_rgba(46,139,104,.48)] hover:-translate-y-0.5 hover:bg-[var(--lw-emerald-dark)] hover:shadow-[0_18px_34px_-16px_rgba(46,139,104,.42)]",
  secondary: "border border-[var(--lw-sage-strong)] bg-[var(--lw-paper)] text-[var(--lw-ink-soft)] shadow-sm hover:-translate-y-px hover:border-[var(--lw-emerald)] hover:bg-[var(--lw-sage)] hover:text-[var(--lw-emerald-dark)]",
  ghost: "text-muted hover:bg-[var(--lw-sage)] hover:text-[var(--lw-emerald-dark)]",
  danger: "border border-danger/15 bg-danger-background text-danger hover:bg-danger/10",
  soft: "bg-[var(--lw-sage)] text-[var(--lw-emerald-dark)] ring-1 ring-[var(--lw-sage-strong)] hover:bg-[#dff0e6]",
};

export function Button({ className, variant = "primary", size = "md", type = "button", ref, ...props }: ButtonProps) {
  return <button ref={ref} type={type} className={cn(
    "inline-flex select-none items-center justify-center gap-2 font-semibold",
    sizes[size],
    "touch-manipulation transition-[transform,background-color,border-color,box-shadow,color] duration-200 ease-out",
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(46,139,104,.14)]",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant], className,
  )} {...props} />;
}
