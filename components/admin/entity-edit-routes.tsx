"use client";

import { Search } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

import { useSimulation } from "@/components/simulation/simulation-provider";
import { StudentForm } from "@/components/admin/student-form";
import { TeacherForm } from "@/components/admin/teacher-form";
import { ClassForm } from "@/components/admin/class-form";
import { ProgramForm } from "@/components/admin/program-form";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { PageHeader } from "@/components/ui/page-header";

export function StudentEditRoute({ id }: { id: string }) {
  const { students, hydrated } = useSimulation();
  const student = students.find((item) => item.id === id);
  if (!hydrated) return <AppShell role="admin"><LoadingState rows={4} /></AppShell>;
  if (!student) return <AppShell role="admin"><EmptyState icon={<Search className="size-5" />} title="Siswa tidak ditemukan" description="Data siswa mungkin sudah diubah atau dihapus." /></AppShell>;
  return <AppShell role="admin"><div className="space-y-6"><PageHeader backHref="/admin/students" title="Edit Siswa" description={`Perbarui informasi ${student.name}.`} /><StudentForm mode="edit" initialData={student} cancelHref="/admin/students" /></div></AppShell>;
}

export function TeacherEditRoute({ id }: { id: string }) {
  const { teachers, hydrated } = useSimulation();
  const teacher = teachers.find((item) => item.id === id);
  if (!hydrated) return <AppShell role="admin"><LoadingState rows={4} /></AppShell>;
  if (!teacher) return <AppShell role="admin"><EmptyState icon={<Search className="size-5" />} title="Tutor tidak ditemukan" description="Data guru mungkin sudah diubah atau dihapus." /></AppShell>;
  return <AppShell role="admin"><div className="space-y-6"><PageHeader backHref="/admin/teachers" title="Edit Tutor" description={`Perbarui informasi ${teacher.name}.`} /><TeacherForm mode="edit" initialData={teacher} cancelHref="/admin/teachers" /></div></AppShell>;
}

export function ClassEditRoute({ id }: { id: string }) {
  const { classes, hydrated } = useSimulation();
  const schoolClass = classes.find((item) => item.id === id);
  if (!hydrated) return <AppShell role="admin"><LoadingState rows={4} /></AppShell>;
  if (!schoolClass) return <AppShell role="admin"><EmptyState icon={<Search className="size-5" />} title="Kelas tidak ditemukan" description="Data kelas mungkin sudah diubah atau dihapus." /></AppShell>;
  return <AppShell role="admin"><div className="space-y-6"><PageHeader backHref="/admin/classes" title="Edit Kelas" description={`Perbarui informasi ${schoolClass.name}.`} /><ClassForm mode="edit" initialData={schoolClass} cancelHref="/admin/classes" /></div></AppShell>;
}


export function ProgramEditRoute({ id }: { id: string }) {
  const { programs, hydrated } = useSimulation();
  const program = programs.find((item) => item.id === id);
  if (!hydrated) return <AppShell role="admin"><LoadingState rows={4} /></AppShell>;
  if (!program) return <AppShell role="admin"><EmptyState icon={<Search className="size-5" />} title="Mata les tidak ditemukan" description="Data mata les mungkin sudah diubah atau dihapus." /></AppShell>;
  return <AppShell role="admin"><div className="space-y-6"><PageHeader backHref="/admin/programs" title="Edit Mata Les" description={`Perbarui ${program.name}.`} /><ProgramForm mode="edit" initialData={program} cancelHref="/admin/programs" /></div></AppShell>;
}
