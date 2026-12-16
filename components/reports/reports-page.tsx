"use client";

import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Search, Star, UserRound, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import type { UserRole } from "@/lib/navigation";
import type { Report } from "@/data/reports";
import { listReportsPage, searchReports } from "@/lib/client-api";
import { GuardedLink } from "@/components/admin/guarded-link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getMeetingNumber } from "@/components/reports/meeting-number";
import { ReportsGridSkeleton } from "@/components/reports/reports-grid-skeleton";
import { useSimulation } from "@/components/simulation/simulation-provider";

interface ReportsPageProps { role: UserRole }
const PAGE_SIZE = 8;
const FETCH_SIZE = 40;

type PageState = { items: Report[]; nextCursor: string | null; loaded: boolean };

const content = {
  admin: { title: "Sesi Les", description: "Kelola pertemuan belajar siswa.", action: true, basePath: "/admin/reports" },
  teacher: { title: "Sesi Les Saya", description: "Catat pertemuan dan penilaian aktivitas.", action: true, basePath: "/teacher/reports" },
  student: { title: "Riwayat Les", description: "Lihat pertemuan, aktivitas, dan materi Anda.", action: false, basePath: "/student/reports" },
} satisfies Record<UserRole, { title: string; description: string; action: boolean; basePath: string }>;

function averageScore(report: Report) {
  if (typeof report.averageScore === "number" && Number.isFinite(report.averageScore)) return Math.round(report.averageScore);
  const values = report.activities.map((item) => item.score).filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;
}

function averageRating(report: Report) {
  if (typeof report.averageRating === "number" && Number.isFinite(report.averageRating)) return Number(report.averageRating.toFixed(1));
  const values = report.activities.flatMap((item) => [item.ratings.understanding, item.ratings.activity, item.ratings.discipline, item.ratings.communication]).filter((value): value is number => Number.isFinite(value));
  return values.length ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1)) : null;
}

export function ReportsPage({ role }: ReportsPageProps) {
  const page = content[role];
  const { reports: contextReports } = useSimulation();
  const [query, setQuery] = useState("");
  const [remoteResults, setRemoteResults] = useState<Report[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [remoteQuery, setRemoteQuery] = useState("");
  const [pageState, setPageState] = useState<PageState>({ items: [], nextCursor: null, loaded: false });
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchNonce, setSearchNonce] = useState(0);
  const [pageIndex, setPageIndex] = useState(1);

  const normalizedQuery = query.trim();
  const hasQuery = normalizedQuery.length > 0;
  const hasCurrentRemoteResults = hasQuery && remoteQuery === normalizedQuery && remoteResults !== null;
  const sourceReports = hasCurrentRemoteResults ? remoteResults : pageState.items;
  const loadingPage = !hasCurrentRemoteResults && !hasQuery && !pageState.loaded;
  const visibleSearching = hasQuery && searching;
  const visibleSearchError = hasQuery && searchError;

  useEffect(() => {
    if (pageState.loaded) return;
    let cancelled = false;
    void listReportsPage({ limit: FETCH_SIZE, status: "completed" }).then((result) => {
      if (cancelled) return;
      setPageState({ items: result.items, nextCursor: result.nextCursor, loaded: true });
    });
    return () => { cancelled = true; };
  }, [pageState.loaded]);

  useEffect(() => {
    const normalized = query.trim();
    if (!normalized) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setRemoteResults(null);
      setRemoteQuery(normalized);
      setSearching(true);
      setSearchError(false);
      void searchReports(normalized, controller.signal)
        .then((items) => setRemoteResults(items.filter((item) => item.status === "Published")))
        .catch((error) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setSearchError(true);
        })
        .finally(() => { if (!controller.signal.aborted) setSearching(false); });
    }, 250);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [query, searchNonce]);

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery);
    setPageIndex(1);
    if (!nextQuery.trim()) {
      setRemoteResults(null);
      setRemoteQuery("");
      setSearching(false);
      setSearchError(false);
    }
  }

  const numberingReports = useMemo(() => {
    const merged = new Map<string, Report>();
    for (const report of contextReports) merged.set(report.id, report);
    for (const report of sourceReports) merged.set(report.id, report);
    return [...merged.values()];
  }, [contextReports, sourceReports]);

  const filtered = useMemo(() => sourceReports.filter((report) => report.status === "Published"), [sourceReports]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePageIndex = Math.min(pageIndex, totalPages);
  const pageItems = filtered.slice((safePageIndex - 1) * PAGE_SIZE, safePageIndex * PAGE_SIZE);
  const hasNextServerPage = !hasQuery && !!pageState.nextCursor;
  const canNext = safePageIndex < totalPages || hasNextServerPage;
  const rangeStart = filtered.length ? (safePageIndex - 1) * PAGE_SIZE + 1 : 0;
  const rangeEnd = Math.min(safePageIndex * PAGE_SIZE, filtered.length);

  async function goNext() {
    if (safePageIndex < totalPages) {
      setPageIndex((value) => value + 1);
      return;
    }
    if (!hasNextServerPage || loadingMore || hasQuery) return;
    setLoadingMore(true);
    try {
      const result = await listReportsPage({ limit: FETCH_SIZE, cursor: pageState.nextCursor, status: "completed" });
      setPageState((current) => ({ ...current, items: [...current.items, ...result.items], nextCursor: result.nextCursor }));
      setPageIndex((value) => value + 1);
    } finally {
      setLoadingMore(false);
    }
  }

  return <AppShell role={role}><div className="space-y-5 sm:space-y-6">
    <PageHeader title={page.title} description={page.description} action={page.action ? <GuardedLink href={`${page.basePath}/new`} className="block w-full sm:w-auto"><Button className="w-full sm:w-auto">Buat Sesi Les</Button></GuardedLink> : null} />

    <Card elevated className="overflow-hidden p-0">
      <div className="p-4 sm:p-5"><div className="flex flex-col gap-3 sm:flex-row"><div className="relative min-w-0 flex-1"><label htmlFor="report-search" className="sr-only">Cari sesi</label><Search className="ui-search-icon pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted"/><input id="report-search" type="search" value={query} onChange={(e)=>handleQueryChange(e.target.value)} placeholder="Cari siswa, mata pelajaran, kelas, atau tutor..." className="ui-input ui-search-input h-11 w-full pr-9 text-sm"/>{query ? <button type="button" onClick={()=>handleQueryChange("")} className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-sm text-muted hover:bg-surface-muted" aria-label="Hapus pencarian"><X className="size-4"/></button> : null}</div></div><div className="mt-4 border-t border-border pt-3 text-xs"><span className="font-medium text-muted">{visibleSearching ? "Mencari sesi..." : visibleSearchError ? "Pencarian server gagal, coba lagi." : hasNextServerPage ? <>Menampilkan <span className="text-foreground">{rangeStart}–{rangeEnd}</span> sesi <span aria-hidden="true">·</span> masih ada sesi lainnya</> : <>Menampilkan <span className="text-foreground">{rangeStart}–{rangeEnd}</span> dari <span className="text-foreground">{filtered.length}</span> sesi</>}</span></div></div>

      {loadingPage || (hasQuery && searching && !remoteResults) ? (
        <div className="border-t border-border/70 p-4 sm:p-5 lg:p-6"><ReportsGridSkeleton /></div>
      ) : visibleSearchError ? (
        <div className="border-t border-border/70 p-5"><EmptyState icon={<Search className="size-5"/>} title="Pencarian gagal" description="Koneksi atau server sedang bermasalah. Coba lagi." action={<Button variant="secondary" onClick={()=>setSearchNonce((value)=>value+1)}>Coba lagi</Button>}/></div>
      ) : pageItems.length ? (
        <div className="border-t border-border/70 p-4 sm:p-5"><div className="grid gap-4 xl:grid-cols-2">{pageItems.map((report) => {
          const meetingNumber = getMeetingNumber(numberingReports, report.studentId, report.date);
          const score = averageScore(report);
          const rating = averageRating(report);
          return <GuardedLink key={report.id} href={`${page.basePath}/${report.id}`} className="group block min-w-0">
            <Card interactive className="h-full overflow-hidden p-0">
              <div className="p-4 sm:p-5">
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/[0.08] text-primary ring-1 ring-primary/[0.10] transition group-hover:scale-[1.03]"><CalendarDays className="size-5"/></div>
                  <div className="min-w-0 flex-1"><h2 className="min-w-0 break-words text-base font-bold leading-5 tracking-tight sm:text-[17px]">{meetingNumber ? `Pertemuan ke-${meetingNumber}` : "Pertemuan"}</h2><div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted"><span>{report.date}</span><span aria-hidden="true">·</span><span>{report.className}</span><span className="inline-flex items-center gap-1.5"><UserRound className="size-3.5"/>{role === "student" ? report.teacher : report.studentName}</span></div></div>
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-muted transition group-hover:bg-primary/10 group-hover:text-primary"><ArrowRight className="size-4"/></span>
                </div>
                <div className="mt-4 flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between"><span className="min-w-0 break-words text-sm font-semibold leading-5 text-foreground sm:flex-1">{report.subject || report.programName}</span><div className="flex shrink-0 items-center gap-3 text-xs"><span aria-label={rating === null ? "Rata-rata rating belum tersedia" : `Rata-rata rating ${rating} dari 5`} className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1.5 font-semibold tabular-nums text-foreground"><Star className="size-3.5 fill-current text-[var(--lw-gold)]"/>{rating === null ? "—" : `${rating}/5`}</span><span aria-label={score === null ? "Rata-rata nilai belum tersedia" : `Rata-rata nilai ${score}`} className="rounded-full bg-surface-muted px-2.5 py-1.5 font-semibold tabular-nums text-foreground">Nilai {score === null ? "—" : score}</span></div></div>
              </div>
            </Card>
          </GuardedLink>;
        })}</div></div>
      ) : (
        <div className="border-t border-border/70 p-5"><EmptyState icon={<Search className="size-5"/>} title={query ? "Tidak ada sesi ditemukan" : "Belum ada sesi les"} description={query ? "Coba ubah kata pencarian." : "Sesi les yang tersedia akan muncul di sini."} action={query ? <Button variant="secondary" onClick={()=>handleQueryChange("")}>Reset pencarian</Button> : null}/></div>
      )}

      {!loadingPage && !visibleSearching && !visibleSearchError && filtered.length > 0 && (totalPages > 1 || hasNextServerPage) ? (
        <div className="border-t border-border/70 bg-surface-muted/20 px-4 py-3 sm:px-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs font-medium text-muted">Halaman <span className="text-foreground">{safePageIndex}</span> dari <span className="text-foreground">{totalPages}</span>{hasNextServerPage ? "+" : ""}</p><div className="flex items-center justify-between gap-2 sm:justify-end"><Button variant="secondary" size="sm" onClick={()=>setPageIndex((value)=>Math.max(1, value-1))} disabled={safePageIndex <= 1 || loadingMore}><ChevronLeft className="size-4"/>Sebelumnya</Button><div className="hidden items-center gap-1 sm:flex" aria-label="Navigasi halaman"><span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-xs font-bold text-primary">{safePageIndex}</span></div><Button variant="secondary" size="sm" onClick={()=>void goNext()} disabled={!canNext || loadingMore}>{loadingMore ? "Memuat..." : "Berikutnya"}<ChevronRight className="size-4"/></Button></div></div></div>
      ) : null}
    </Card>
  </div></AppShell>;
}
