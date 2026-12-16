"use client";

import { BookMarked, BookOpen, Plus, Sparkles } from "lucide-react";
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

export default function ProgramsPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const { programs, hydrated, storageError } = useSimulation();
  const filteredPrograms = useMemo(() => { const normalized = query.trim().toLowerCase(); return normalized ? programs.filter((program) => program.name.toLowerCase().includes(normalized)) : programs; }, [programs, query]);
  const pageCount = Math.max(1, Math.ceil(filteredPrograms.length / pageSize));
  const displayPage = Math.min(page, pageCount);
  const pagedItems = useMemo(() => { const start = (displayPage - 1) * pageSize; return filteredPrograms.slice(start, start + pageSize); }, [filteredPrograms, displayPage]);

  return <AppShell role="admin"><div className="stack-page">
    <PageHeader eyebrow="Master data" title="Mata Les" description="Kelola master mata les yang dipakai pada laporan sesi." action={<GuardedLink href="/admin/programs/new" className="block w-full sm:w-auto"><Button className="w-full sm:w-auto"><Plus className="size-4" />Tambah Mata Les</Button></GuardedLink>} />
    {!hydrated ? <LoadingState rows={3} /> : storageError ? <ErrorState title="Data mata les belum siap" description="Data mata les tidak dapat dimuat saat ini. Coba lagi untuk memuat ulang halaman." /> : <>
      <section className="grid gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3"><StatsCard label="Total Mata Les" value={programs.length} description="Master tersimpan" icon={<BookMarked className="size-4.5" />} /><StatsCard label="Hasil Pencarian" value={filteredPrograms.length} description="Data yang terlihat" icon={<BookOpen className="size-4.5" />} /><StatsCard label="Workflow" value="Sesi Les" description="Dipakai sebagai pilihan laporan" icon={<Sparkles className="size-4.5" />} /></section>
      <EntityList searchPlaceholder="Cari mata les..." searchValue={query} onSearchChange={(value) => { setQuery(value); setPage(1); }} empty={filteredPrograms.length === 0} emptyIcon={<BookMarked className="size-5" />} emptyTitle="Mata les tidak ditemukan" emptyDescription="Tidak ada mata les yang cocok dengan pencarian." pagination={{ page: displayPage, pageCount, total: filteredPrograms.length, onPageChange: setPage }}>
        {pagedItems.map((program) => <EntityListItem key={program.id} title={program.name} avatar={<div className="flex size-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><BookMarked className="size-5" /></div>} description="Master data yang tersedia pada form sesi les." actionHref={`/admin/programs/${program.id}/edit`} />)}
      </EntityList>
    </>}
  </div></AppShell>;
}
