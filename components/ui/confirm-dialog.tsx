"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LittleMascot } from "@/components/ui/little-mascot";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const focusableSelector = [
  "button:not([disabled])",
  "a[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  destructive = false,
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const onConfirmRef = useRef(onConfirm);
  const onCancelRef = useRef(onCancel);
  const dialogId = useId();
  const titleId = `${dialogId}-title`;
  const descriptionId = `${dialogId}-description`;

  useEffect(() => { onConfirmRef.current = onConfirm; }, [onConfirm]);
  useEffect(() => { onCancelRef.current = onCancel; }, [onCancel]);

  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    requestAnimationFrame(() => cancelButtonRef.current?.focus());

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (isLoading) return;
        event.preventDefault();
        onCancelRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const elements = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector)).filter(
        (element) => !element.hasAttribute("disabled") && element.getAttribute("aria-hidden") !== "true" && element.offsetParent !== null,
      );
      if (!elements.length) {
        event.preventDefault();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, isLoading]);

  useEffect(() => {
    if (open) return;
    const element = restoreFocusRef.current;
    restoreFocusRef.current = null;
    if (!element || !document.contains(element)) return;
    requestAnimationFrame(() => element.focus());
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  const tone = destructive
    ? {
        icon: "bg-danger-background text-danger ring-1 ring-danger/10",
        accent: "bg-danger/10",
        confirm: "danger" as const,
        eyebrow: "Aksi perlu konfirmasi",
      }
    : {
        icon: "bg-primary/[0.08] text-primary ring-1 ring-primary/10",
        accent: "bg-primary/[0.06]",
        confirm: "primary" as const,
        eyebrow: "Sebentar ya",
      };

  return createPortal(
    <div
      className="confirm-dialog-shell fixed inset-0 z-[9990] flex items-center justify-center p-3 sm:p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Tutup dialog"
        onClick={() => !isLoading && onCancelRef.current()}
        className="absolute inset-0 bg-stone-950/30 backdrop-blur-[3px]"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="confirm-dialog-panel relative w-full max-w-md overflow-hidden rounded-[1.6rem] border border-[var(--lw-sage-strong)] bg-[var(--lw-paper)] shadow-[0_30px_80px_-34px_rgba(31,52,44,.42)]"
      >
        <div className={`relative overflow-hidden px-5 pb-5 pt-4 sm:px-6 sm:pb-6 ${tone.accent}`}>
          <div aria-hidden="true" className="absolute -right-10 -top-16 size-40 rounded-full bg-white/50 blur-2xl" />
          <div aria-hidden="true" className="absolute -bottom-16 left-1/3 size-32 rounded-full bg-[var(--lw-gold)]/10 blur-2xl" />

          <button
            type="button"
            onClick={() => !isLoading && onCancelRef.current()}
            className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-xl text-muted transition hover:bg-white/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10 disabled:pointer-events-none disabled:opacity-50"
            aria-label="Tutup dialog"
            disabled={isLoading}
          >
            <X className="size-4" />
          </button>

          <div className="relative flex items-start gap-3.5 pr-9 sm:gap-4">
            <div className={`grid size-14 shrink-0 place-items-center rounded-2xl bg-white/80 p-1.5 shadow-sm ${tone.icon}`}>
              <LittleMascot className="size-full" />
            </div>
            <div className="min-w-0 pt-0.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">{tone.eyebrow}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className={`grid size-7 place-items-center rounded-lg ${tone.icon}`} aria-hidden="true">
                  <AlertTriangle className="size-3.5" />
                </span>
                <h2 id={titleId} className="text-base font-bold tracking-tight text-foreground sm:text-lg">{title}</h2>
              </div>
              <p id={descriptionId} className="mt-2 text-sm leading-6 text-muted">{description}</p>
            </div>
          </div>
        </div>

        <div className="confirm-dialog-actions flex flex-col-reverse gap-2.5 border-t border-border/70 bg-surface px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <Button ref={cancelButtonRef} type="button" variant="secondary" size="sm" onClick={() => onCancelRef.current()} disabled={isLoading} className="w-full sm:w-auto">{cancelLabel}</Button>
          <Button type="button" variant={tone.confirm} size="sm" onClick={() => onConfirmRef.current()} disabled={isLoading} className="w-full sm:w-auto">
            {isLoading ? <><span aria-hidden="true" className="size-3.5 animate-spin rounded-full border-2 border-current/25 border-t-current" />Memproses...</> : confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
