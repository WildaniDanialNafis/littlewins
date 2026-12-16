import { AppShell } from "@/components/layout/app-shell";
import { StudentForm } from "@/components/admin/student-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewStudentPage() {
  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <PageHeader
          title="Tambah Siswa"
          description="Tambahkan siswa baru ke dalam aplikasi."
        />

        <StudentForm mode="create" cancelHref="/admin/students" />
      </div>
    </AppShell>
  );
}
