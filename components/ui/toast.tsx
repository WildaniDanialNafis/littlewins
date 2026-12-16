"use client";

import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { LittleMascot } from "@/components/ui/little-mascot";

type ToastVariant = "success" | "error" | "info";

type ToastPayload = {
  title: string;
  description?: string;
  variant: ToastVariant;
};

interface ToastProps extends ToastPayload {
  open: boolean;
  onClose?: () => void;
}

const STORAGE_KEY = "littlewins-toast";
const EVENT_NAME = "littlewins:toast";

const iconMap: Record<ToastVariant, ReactNode> = {
  success: <CheckCircle2 className="size-4" />,
  error: <XCircle className="size-4" />,
  info: <Info className="size-4" />,
};

const styleMap: Record<ToastVariant, string> = {
  success: "border-success/20 bg-[var(--lw-paper)] text-success",
  error: "border-danger/20 bg-[var(--lw-paper)] text-danger",
  info: "border-primary/20 bg-[var(--lw-paper)] text-primary",
};

const durationMap: Record<ToastVariant, number> = {
  success: 4200,
  error: 6500,
  info: 5200,
};

function readPersistedToastSnapshot(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parsePersistedToast(snapshot: string | null): ToastPayload | null {
  if (!snapshot) return null;
  try {
    const payload = JSON.parse(snapshot) as ToastPayload;
    if (!payload?.title || !payload?.variant) return null;
    return payload;
  } catch {
    return null;
  }
}

function persistToast(payload: ToastPayload) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage may be unavailable in privacy-restricted contexts.
  }
}

function clearPersistedToast() {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
  window.dispatchEvent(new Event("littlewins:toast-clear"));
}

export function Toast({ open, title, description, variant = "success" }: ToastProps) {
  useEffect(() => {
    if (!open) return;
    const payload = { title, description, variant } satisfies ToastPayload;
    persistToast(payload);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: payload }));
  }, [open, title, description, variant]);


  return null;
}

function ToastView({ payload, onClose }: { payload: ToastPayload; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(durationMap[payload.variant]);
  const startedAtRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    remainingRef.current = durationMap[payload.variant];
    startedAtRef.current = null;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, [payload.variant, payload.title, payload.description]);

  useEffect(() => {
    if (paused) return;
    startedAtRef.current = performance.now();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onClose();
    }, remainingRef.current);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (startedAtRef.current !== null) {
        remainingRef.current = Math.max(
          0,
          remainingRef.current - (performance.now() - startedAtRef.current),
        );
        startedAtRef.current = null;
      }
    };
  }, [paused, onClose]);

  const isError = payload.variant === "error";
  const duration = durationMap[payload.variant];

  return createPortal(
    <div
      className="toast-container fixed top-[max(.75rem,var(--safe-top))] z-[9990]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <div
        role={isError ? "alert" : "status"}
        aria-live={isError ? "assertive" : "polite"}
        className={`relative flex items-start gap-3 overflow-hidden rounded-[1.25rem] border p-3.5 shadow-[0_20px_48px_-24px_rgba(31,52,44,.32)] ${styleMap[payload.variant]}`}
      >
        <div aria-hidden="true" className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary/[0.06] ring-1 ring-primary/10 sm:size-11">
          <LittleMascot className="size-full p-0.5" />
        </div>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-start gap-2">
            <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-current/10">
              {iconMap[payload.variant]}
            </span>
            <p className="min-w-0 break-words text-sm font-semibold text-foreground">{payload.title}</p>
          </div>
          {payload.description ? <p className="mt-1 break-words pl-8 text-sm leading-5 text-muted">{payload.description}</p> : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          aria-label="Tutup notifikasi"
        >
          <X className="size-4" />
        </button>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-current/10">
          <div
            className="toast-progress h-full origin-left bg-current/35"
            style={{ animationDuration: `${duration}ms`, animationPlayState: paused ? "paused" : "running" }}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function ToastHost() {
  const snapshot = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener(EVENT_NAME, onStoreChange);
      window.addEventListener("littlewins:toast-clear", onStoreChange);
      window.addEventListener("storage", onStoreChange);
      return () => {
        window.removeEventListener(EVENT_NAME, onStoreChange);
        window.removeEventListener("littlewins:toast-clear", onStoreChange);
        window.removeEventListener("storage", onStoreChange);
      };
    },
    readPersistedToastSnapshot,
    () => null,
  );

  const payload = useMemo(() => parsePersistedToast(snapshot), [snapshot]);

  return payload ? <ToastView payload={payload} onClose={clearPersistedToast} /> : null;
}
