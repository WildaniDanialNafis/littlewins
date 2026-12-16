"use client";

import { useEffect, useState } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { useSimulation } from "@/components/simulation/simulation-provider";
import { getReportDetail } from "@/lib/client-api";
import { useAuth } from "@/components/auth/auth-provider";
import { ReportForm } from "@/components/reports/report-form";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Search } from "lucide-react";
import type { UserRole } from "@/lib/navigation";

export function ReportEditRoute({ id, role }: { id: string; role: UserRole }) {
  const { reports, dataSource, hydrated } = useSimulation();
  const { user } = useAuth();
  const seed = reports.find((item) => item.id === id);
  const [report, setReport] = useState(seed);
  const [loadErrorId, setLoadErrorId] = useState<string | null>(null);
  const currentTeacherId = user?.entityId == null ? null : String(user.entityId);

  useEffect(() => {
    if (!hydrated || dataSource !== "api" || !id) return;
    let cancelled = false;
    void getReportDetail(id).then((detail) => {
      if (cancelled) return;
      setReport(detail);
      setLoadErrorId(null);
    }).catch(() => {
      if (cancelled) return;
      setLoadErrorId(id);
    });
    return () => { cancelled = true; };
  }, [dataSource, hydrated, id]);

  const loadingDetail = dataSource === "api" && hydrated && !report && loadErrorId !== id;
  if (!hydrated || loadingDetail) return <AppShell role={role}><LoadingState rows={4} /></AppShell>;
  const allowed = role === "admin" || report?.teacherId === currentTeacherId;
  if (loadErrorId === id || !report || !allowed) return <AppShell role={role}><EmptyState icon={<Search className="size-5" />} title="Sesi Les tidak ditemukan" description="Sesi Les ini mungkin sudah dihapus dari simulasi." /></AppShell>;
  return <AppShell role={role}><div className="space-y-6"><PageHeader backHref={`/${role}/reports/${report.id}`} title="Edit Sesi Les" description={`Perbarui sesi les ${report.subject} untuk ${report.className}.`} /><ReportForm mode="edit" role={role} initialData={report} initialPhotos={report.photos.map((photo) => ({ id: photo.id, url: photo.src, name: photo.alt }))} cancelHref={`/${role}/reports/${report.id}`} /></div></AppShell>;
}
