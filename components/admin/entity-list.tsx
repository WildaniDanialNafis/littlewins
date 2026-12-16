"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

interface EntityListProps {
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  children: ReactNode;
  empty: boolean;
  emptyIcon?: ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  pagination?: { page: number; pageCount: number; total: number; onPageChange: (page: number) => void };
}

export function EntityList({ searchPlaceholder, searchValue, onSearchChange, children, empty, emptyIcon, emptyTitle, emptyDescription, pagination }: EntityListProps) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches("input,textarea,select,[contenteditable='true']")) return;
      if (event.key === "/") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const pageNumbers = pagination ? Array.from({ length: pagination.pageCount }, (_, index) => index + 1).filter((page) => {
    if (pagination.pageCount <= 7) return true;
    if (page === 1 || page === pagination.pageCount) return true;
    return Math.abs(page - pagination.page) <= 1;
  }) : [];

  return <Card elevated className="entity-list-card overflow-hidden">
    <div className="entity-list-toolbar border-b border-border/80 bg-[var(--lw-sage)]/30 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary/80">Ruang data</p>
          <p className="mt-1 text-xs leading-5 text-muted">Gunakan pencarian untuk menemukan data dengan cepat.</p>
        </div>
        {pagination ? <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-semibold text-muted ring-1 ring-[var(--lw-sage-strong)]">{pagination.total} data</span> : null}
      </div>
      <div className="relative mt-3 max-w-2xl">
        <Search className="ui-search-icon pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input ref={searchRef} type="search" value={searchValue} onChange={(event) => onSearchChange(event.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} className="ui-input ui-search-input h-12 w-full pr-24 text-sm shadow-sm" />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {searchValue ? <button type="button" onClick={() => onSearchChange("")} aria-label="Hapus pencarian" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-stone-100 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"><X className="size-4" /></button> : null}
          <kbd className="hidden rounded-md border border-stone-200 bg-white px-1.5 py-1 text-[10px] font-bold text-stone-400 shadow-sm sm:inline-flex">/</kbd>
        </div>
      </div>
    </div>
    {empty ? <div className="p-4 sm:p-6"><EmptyState icon={emptyIcon} title={emptyTitle} description={searchValue ? "Tidak ada data yang cocok dengan pencarian saat ini." : emptyDescription} /></div> : <div className="divide-y divide-border">{children}</div>}
    {pagination && pagination.pageCount > 1 ? <div className="entity-list-pagination flex flex-col gap-3 border-t border-border/80 bg-[var(--lw-sage)]/20 px-3 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-foreground">Halaman {pagination.page} <span className="font-normal text-muted">dari {pagination.pageCount}</span></p>
        <p className="mt-0.5 text-[10px] text-muted">{pagination.total} data tersedia</p>
      </div>
      <div className="flex min-w-0 items-center gap-1 self-stretch sm:self-auto">
        <button type="button" onClick={() => pagination.onPageChange(pagination.page - 1)} disabled={pagination.page <= 1} aria-label="Halaman sebelumnya" className="touch-target inline-flex min-h-10 min-w-10 items-center justify-center gap-1 rounded-xl border border-border bg-surface px-2.5 text-xs font-semibold transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft className="size-3.5" /><span className="hidden sm:inline">Sebelumnya</span></button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto px-1 sm:flex-none">
          {pageNumbers.map((page, index) => {
            const previous = pageNumbers[index - 1];
            const gap = previous && page - previous > 1;
            return <span key={page} className="contents">{gap ? <span aria-hidden="true" className="px-1 text-xs text-muted">…</span> : null}<button type="button" aria-label={`Halaman ${page}`} onClick={() => pagination.onPageChange(page)} aria-current={pagination.page === page ? "page" : undefined} className={`grid min-h-10 min-w-10 shrink-0 place-items-center rounded-xl px-2 text-xs font-bold transition ${pagination.page === page ? "bg-primary text-primary-foreground shadow-sm" : "border border-transparent text-muted hover:border-border hover:bg-surface"}`}>{page}</button></span>;
          })}
        </div>
        <button type="button" onClick={() => pagination.onPageChange(pagination.page + 1)} disabled={pagination.page >= pagination.pageCount} aria-label="Halaman berikutnya" className="touch-target inline-flex min-h-10 min-w-10 items-center justify-center gap-1 rounded-xl border border-border bg-surface px-2.5 text-xs font-semibold transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"><span className="hidden sm:inline">Berikutnya</span><ChevronRight className="size-3.5" /></button>
      </div>
    </div> : null}
  </Card>;
}
