import { AppShell } from "@/components/layout/app-shell";
import { ProgramForm } from "@/components/admin/program-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewProgramPage() {
  return <AppShell role="admin"><div className="space-y-6"><PageHeader title="Tambah Mata Les" description="Tambahkan mata les yang akan tersedia pada laporan sesi." /><ProgramForm mode="create" cancelHref="/admin/programs" /></div></AppShell>;
}
