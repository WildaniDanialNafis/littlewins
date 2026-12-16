"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { clearClientSession, type AuthUser } from "@/lib/auth";
import { invalidateClientReadCache } from "@/lib/client-api";

interface AuthContextValue {
  user: AuthUser | null;
  hydrated: boolean;
  login: (username: string, password: string, remember?: boolean) => Promise<AuthUser>;
  logout: () => Promise<void>;
  hasRole: (role: AuthUser["role"]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    clearClientSession();

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });
        const payload = (await response.json()) as { data?: AuthUser | null };
        if (!cancelled) setUser(payload.data ?? null);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setHydrated(true);
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const login = useCallback(async (username: string, password: string, remember = false) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.trim(), password, remember }),
    });
    const payload = (await response.json()) as { data?: AuthUser; error?: { message?: string } };
    if (!response.ok || !payload.data) throw new Error(payload.error?.message ?? "Login gagal");
    invalidateClientReadCache();
    setUser(payload.data);
    return payload.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
    } finally {
      clearClientSession();
      invalidateClientReadCache();
      setUser(null);
      router.replace("/login");
      router.refresh();
    }
  }, [router]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    hydrated,
    login,
    logout,
    hasRole: (role) => user?.role === role,
  }), [hydrated, login, logout, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
