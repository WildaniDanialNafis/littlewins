"use client";

import { CheckCircle2, Plus, Users } from "lucide-react";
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

export default function TeachersPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const { teachers, hydrated, storageError } = useSimulation();
  const filteredTeachers = useMemo(() => { const normalizedQuery = query.trim().toLowerCase(); return normalizedQuery ? teachers.filter((teacher) => teacher.name.toLowerCase().includes(normalizedQuery)) : teachers; }, [query, teachers]);
  const pageCount = Math.max(1, Math.ceil(filteredTeachers.length / pageSize));
  const displayPage = Math.min(page, pageCount);
  const pagedItems = useMemo(() => { const start = (displayPage - 1) * pageSize; return filteredTeachers.slice(start, start + pageSize); }, [filteredTeachers, displayPage]);
  const activeCount = teachers.filter((teacher) => teacher.status === "Active").length;

  return <AppShell role="admin"><div className="stack-page">
    <PageHeader eyebrow="Workspace" title="Tutor" description="Kelola data tutor yang menggunakan aplikasi dan menjadi bagian dari sesi les." action={<GuardedLink href="/admin/teachers/new" className="block w-full sm:w-auto"><Button className="w-full sm:w-auto"><Plus className="size-4" />Tambah Tutor</Button></GuardedLink>} />
    {!hydrated ? <LoadingState rows={4} /> : storageError ? <ErrorState title="Data tutor belum siap" description="Data tutor tidak dapat dimuat saat ini. Coba lagi untuk memuat ulang halaman." /> : <>
      <section className="grid gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3"><StatsCard label="Total Tutor" value={teachers.length} description="Tutor terdaftar" icon={<Users className="size-4.5" />} /><StatsCard label="Tutor Aktif" value={activeCount} description="Status akun aktif" icon={<CheckCircle2 className="size-4.5" />} /><StatsCard label="Hasil Pencarian" value={filteredTeachers.length} description="Data yang terlihat" icon={<Users className="size-4.5" />} /></section>
      <EntityList searchPlaceholder="Cari tutor..." searchValue={query} onSearchChange={(value) => { setQuery(value); setPage(1); }} empty={filteredTeachers.length === 0} emptyIcon={<Users className="size-5" />} emptyTitle="Tutor tidak ditemukan" emptyDescription="Tidak ada tutor yang cocok dengan pencarian." pagination={{ page: displayPage, pageCount, total: filteredTeachers.length, onPageChange: setPage }}>
        {pagedItems.map((teacher) => <EntityListItem key={teacher.id} title={teacher.name} avatar={<div className="flex size-10 items-center justify-center rounded-2xl bg-emerald-50 text-sm font-semibold text-primary">{teacher.name.split(" ").map((name) => name[0]).slice(0, 2).join("")}</div>} badge={<Badge variant={teacher.status === "Active" ? "success" : "default"}>{teacher.status}</Badge>} description={<span>{teacher.username ? <>Login: <strong>{teacher.username}</strong></> : "Belum ada username"} · Kelas dikelola dari menu Kelas</span>} actionHref={`/admin/teachers/${teacher.id}/edit`} />)}
      </EntityList>
    </>}
  </div></AppShell>;
}
