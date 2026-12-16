import { AppShell } from "@/components/layout/app-shell";
import { ReportForm } from "@/components/reports/report-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewTeacherReportPage() {
  return (
    <AppShell role="teacher">
      <div className="space-y-6">
        <PageHeader
          title="Buat Sesi Les"
          description="Buat sesi les pembelajaran untuk sesi les hari ini."
        />

        <ReportForm
          mode="create"
          role="teacher"
          cancelHref="/teacher/reports"
        />
      </div>
    </AppShell>
  );
}
