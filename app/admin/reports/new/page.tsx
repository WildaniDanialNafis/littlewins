import { AppShell } from "@/components/layout/app-shell";
import { ReportForm } from "@/components/reports/report-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewAdminReportPage() {
  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <PageHeader
          title="Buat Sesi Les"
          description="Catat kegiatan, penilaian, dan materi."
        />

        <ReportForm mode="create" role="admin" cancelHref="/admin/reports" />
      </div>
    </AppShell>
  );
}
