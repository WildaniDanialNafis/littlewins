"use client";

import { ReportDetail } from "@/components/reports/report-detail";
import { AppShell } from "@/components/layout/app-shell";
import { useEffect } from "react";
import { useSimulation } from "@/components/simulation/simulation-provider";
import { useAuth } from "@/components/auth/auth-provider";
import type { UserRole } from "@/lib/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Search } from "lucide-react";

export function ReportDetailRoute({ id, role }: { id: string; role: UserRole }) {
  const { reports, dataSource, refreshReport, hydrated } = useSimulation();
  const { user } = useAuth();
  const report = reports.find((item) => item.id === id);
  useEffect(() => {
    if (dataSource === "api" && id) {
      void refreshReport(id);
    }
  }, [dataSource, id, refreshReport]);
  if (!hydrated) return <AppShell role={role}><LoadingState rows={4} /></AppShell>;
  const currentEntityId = user?.entityId == null ? null : String(user.entityId);
  const allowed = role === "admin" || (role === "student" ? report?.studentId === currentEntityId : report?.teacherId === currentEntityId);
  if (!report || !allowed) return <AppShell role={role}><EmptyState icon={<Search className="size-5" />} title="Sesi Les tidak ditemukan" description="Sesi Les ini mungkin sudah dihapus dari simulasi." /></AppShell>;
  return <AppShell role={role}><ReportDetail report={report} role={role} /></AppShell>;
}
