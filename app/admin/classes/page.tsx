"use client";

import { BookOpen, Plus, School, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { useSimulation } from "@/components/simulation/simulation-provider";
import { AppShell } from "@/components/layout/app-shell";
import { GuardedLink } from "@/components/admin/guarded-link";
import { EntityList } from "@/components/admin/entity-list";
import { EntityListItem } from "@/components/admin/entity-list-item";
import { StatsCard } from "@/components/admin/stats-card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";

export default function ClassesPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const { classes: schoolClasses, hydrated, storageError } = useSimulation();
  const filteredClasses = useMemo(() => { const normalized = query.trim().toLowerCase(); return normalized ? schoolClasses.filter((item) => item.name.toLowerCase().includes(normalized)) : schoolClasses; }, [query, schoolClasses]);
  const pageCount = Math.max(1, Math.ceil(filteredClasses.length / pageSize));
  const displayPage = Math.min(page, pageCount);
  const pagedClasses = useMemo(() => { const start = (displayPage - 1) * pageSize; return filteredClasses.slice(start, start + pageSize); }, [filteredClasses, displayPage]);

  return <AppShell role="admin"><div className="stack-page">
    <PageHeader eyebrow="Master data" title="Kelas" description="Kelola daftar kelas les yang dipakai pada laporan sesi." action={<GuardedLink href="/admin/classes/new" className="block w-full sm:w-auto"><Button className="w-full sm:w-auto"><Plus className="size-4" />Tambah Kelas</Button></GuardedLink>} />
    {!hydrated ? <LoadingState rows={3} /> : storageError ? <ErrorState title="Data kelas belum siap" description="Data kelas tidak dapat dimuat saat ini. Coba lagi untuk memuat ulang halaman." /> : <>
      <section className="grid gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3"><StatsCard label="Total Kelas" value={schoolClasses.length} description="Kelas tersimpan" icon={<School className="size-4.5" />} /><StatsCard label="Sesi Data" value={filteredClasses.length} description="Data sesuai pencarian" icon={<BookOpen className="size-4.5" />} /><StatsCard label="Status" value="Aktif" description="Master digunakan pada sesi" icon={<Users className="size-4.5" />} /></section>
      <EntityList searchPlaceholder="Cari kelas..." searchValue={query} onSearchChange={(value) => { setQuery(value); setPage(1); }} empty={filteredClasses.length === 0} emptyIcon={<School className="size-5" />} emptyTitle="Kelas tidak ditemukan" emptyDescription="Tidak ada kelas yang cocok dengan pencarian." pagination={{ page: displayPage, pageCount, total: filteredClasses.length, onPageChange: setPage }}>
        {pagedClasses.map((schoolClass) => <EntityListItem key={schoolClass.id} title={schoolClass.name} avatar={<div className="flex size-10 items-center justify-center rounded-2xl bg-surface-muted text-muted"><School className="size-5" /></div>} description="Master data yang dapat dipilih saat membuat sesi." actionHref={`/admin/classes/${schoolClass.id}/edit`} />)}
      </EntityList>
    </>}
  </div></AppShell>;
}
