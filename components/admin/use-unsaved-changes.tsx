"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface UnsavedChangesContextValue {
  isDirty: boolean;
  setDirty: (dirty: boolean) => void;
  requestNavigation: (href: string, onNavigate?: () => void) => void;
}

const UnsavedChangesContext = createContext<UnsavedChangesContextValue | null>(
  null,
);

interface UnsavedChangesProviderProps {
  children: ReactNode;
}

export function UnsavedChangesProvider({
  children,
}: UnsavedChangesProviderProps) {
  const router = useRouter();

  const [isDirty, setDirty] = useState(false);

  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const [pendingCallback, setPendingCallback] = useState<
    (() => void) | undefined
  >(undefined);

  const requestNavigation = useCallback(
    (href: string, onNavigate?: () => void) => {
      if (!isDirty) {
        onNavigate?.();
        router.push(href);
        return;
      }

      setPendingHref(href);
      setPendingCallback(() => onNavigate);
    },
    [isDirty, router],
  );

  const handleConfirm = useCallback(() => {
    if (!pendingHref) {
      return;
    }

    const href = pendingHref;
    const callback = pendingCallback;

    setPendingHref(null);
    setPendingCallback(undefined);
    setDirty(false);

    callback?.();
    router.push(href);
  }, [pendingHref, pendingCallback, router]);

  const handleCancel = useCallback(() => {
    setPendingHref(null);
    setPendingCallback(undefined);
  }, []);

  useEffect(() => {
    if (!isDirty) {
      return;
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty]);

  const contextValue = useMemo(
    () => ({
      isDirty,
      setDirty,
      requestNavigation,
    }),
    [isDirty, requestNavigation],
  );

  return (
    <UnsavedChangesContext.Provider value={contextValue}>
      {children}

      <ConfirmDialog
        open={pendingHref !== null}
        title="Tinggalkan halaman?"
        description="Perubahan yang belum disimpan akan hilang."
        confirmLabel="Tinggalkan"
        cancelLabel="Tetap di sini"
        destructive
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </UnsavedChangesContext.Provider>
  );
}

export function useUnsavedChanges(isDirty: boolean) {
  const context = useContext(UnsavedChangesContext);

  const setDirty = context?.setDirty;

  useEffect(() => {
    if (!setDirty) {
      return;
    }

    setDirty(isDirty);

    return () => {
      setDirty(false);
    };
  }, [setDirty, isDirty]);

  useEffect(() => {
    if (context) {
      return;
    }

    if (!isDirty) {
      return;
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [context, isDirty]);
}

export function useNavigationGuard() {
  const context = useContext(UnsavedChangesContext);

  if (!context) {
    throw new Error(
      "useNavigationGuard must be used inside UnsavedChangesProvider.",
    );
  }

  return context;
}
