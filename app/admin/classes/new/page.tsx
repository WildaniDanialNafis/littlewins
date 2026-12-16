import { AppShell } from "@/components/layout/app-shell";
import { ClassForm } from "@/components/admin/class-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewClassPage() {
  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <PageHeader
          title="Tambah Kelas"
          description="Tambahkan kelas baru ke dalam aplikasi."
        />

        <ClassForm mode="create" cancelHref="/admin/classes" />
      </div>
    </AppShell>
  );
}
