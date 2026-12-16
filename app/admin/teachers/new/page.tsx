import { AppShell } from "@/components/layout/app-shell";
import { TeacherForm } from "@/components/admin/teacher-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewTeacherPage() {
  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <PageHeader
          title="Tambah Tutor"
          description="Tambahkan guru baru ke dalam aplikasi."
        />

        <TeacherForm mode="create" cancelHref="/admin/teachers" />
      </div>
    </AppShell>
  );
}
