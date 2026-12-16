"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { AuthRole } from "@/lib/auth";
import { LoadingState } from "@/components/ui/loading-state";
import { useAuth } from "./auth-provider";

const fallbackByRole: Record<AuthRole, string> = {
  admin: "/admin/dashboard",
  teacher: "/teacher/dashboard",
  student: "/student/dashboard",
};

export function AuthGuard({ role, children }: { role: AuthRole; children: ReactNode }) {
  const { user, hydrated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role !== role) router.replace(fallbackByRole[user.role]);
  }, [hydrated, pathname, role, router, user]);

  if (!hydrated || !user || user.role !== role) {
    return <main className="min-h-svh bg-background px-4 py-6 sm:px-6"><div className="mx-auto flex min-h-[calc(100svh-3rem)] w-full max-w-3xl items-center justify-center"><LoadingState rows={2} /></div></main>;
  }

  return <>{children}</>;
}
