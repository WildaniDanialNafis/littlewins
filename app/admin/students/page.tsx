"use client";

import { GraduationCap, Plus, Users, CheckCircle2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useSimulation } from "@/components/simulation/simulation-provider";
import { AppShell } from "@/components/layout/app-shell";
import { GuardedLink } from "@/components/admin/guarded-link";
import { EntityList } from "@/components/admin/entity-list";
import { EntityListItem } from "@/components/admin/entity-list-item";
import { StatsCard } from "@/components/admin/stats-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";

export default function StudentsPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const { students, hydrated, storageError } = useSimulation();
  const filteredStudents = useMemo(() => { const normalizedQuery = query.trim().toLowerCase(); return normalizedQuery ? students.filter((student) => student.name.toLowerCase().includes(normalizedQuery)) : students; }, [query, students]);
  const pageCount = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const displayPage = Math.min(page, pageCount);
  const pagedItems = useMemo(() => { const start = (displayPage - 1) * pageSize; return filteredStudents.slice(start, start + pageSize); }, [filteredStudents, displayPage]);
  const activeCount = students.filter((student) => student.status === "Active").length;

  return <AppShell role="admin"><div className="stack-page">
    <PageHeader eyebrow="Workspace" title="Siswa" description="Kelola data siswa dan akses yang terkait dengan riwayat sesi les." action={<GuardedLink href="/admin/students/new" className="block w-full sm:w-auto"><Button className="w-full sm:w-auto"><Plus className="size-4" />Tambah Siswa</Button></GuardedLink>} />
    {!hydrated ? <LoadingState rows={4} /> : storageError ? <ErrorState title="Data siswa belum siap" description="Data siswa tidak dapat dimuat saat ini. Coba lagi untuk memuat ulang halaman." /> : <>
      <section className="grid gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3"><StatsCard label="Total Siswa" value={students.length} description="Siswa terdaftar" icon={<GraduationCap className="size-4.5" />} /><StatsCard label="Siswa Aktif" value={activeCount} description="Status akun aktif" icon={<CheckCircle2 className="size-4.5" />} /><StatsCard label="Hasil Pencarian" value={filteredStudents.length} description="Data yang terlihat" icon={<Users className="size-4.5" />} /></section>
      <EntityList searchPlaceholder="Cari siswa..." searchValue={query} onSearchChange={(value) => { setQuery(value); setPage(1); }} empty={filteredStudents.length === 0} emptyIcon={<GraduationCap className="size-5" />} emptyTitle="Siswa tidak ditemukan" emptyDescription="Tidak ada siswa yang cocok dengan pencarian." pagination={{ page: displayPage, pageCount, total: filteredStudents.length, onPageChange: setPage }}>
        {pagedItems.map((student) => <EntityListItem key={student.id} title={student.name} avatar={<div className="flex size-10 items-center justify-center rounded-2xl bg-surface-muted text-muted"><GraduationCap className="size-5" /></div>} badge={<Badge variant={student.status === "Active" ? "success" : "default"}>{student.status}</Badge>} description={<span>{student.username ? <>Login: <strong>{student.username}</strong></> : "Belum ada username"} · Kelas dikelola dari menu Kelas</span>} actionHref={`/admin/students/${student.id}/edit`} />)}
      </EntityList>
    </>}
  </div></AppShell>;
}
