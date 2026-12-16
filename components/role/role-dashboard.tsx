"use client";

import { BookOpen, CalendarDays, ChevronRight, ClipboardList, GraduationCap, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { UserRole } from "@/lib/navigation";
import { useSimulation } from "@/components/simulation/simulation-provider";
import { GuardedLink } from "@/components/admin/guarded-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { LittleMascot } from "@/components/ui/little-mascot";

interface RoleDashboardProps { role: UserRole }

const roleCopy: Record<UserRole, { title: string; description: string; action: string; actionHref: string }> = {
  admin: { title: "Dashboard", description: "Kelola sesi les, penilaian siswa, dan perkembangan belajar.", action: "Buat Sesi Les", actionHref: "/admin/reports/new" },
  teacher: { title: "Dashboard Guru", description: "Buat sesi les dan pantau perkembangan siswa Anda.", action: "Buat Sesi Les", actionHref: "/teacher/reports/new" },
  student: { title: "Dashboard Siswa", description: "Pantau riwayat sesi les dan perkembangan nilai Anda.", action: "Lihat Sesi Les", actionHref: "/student/reports" },
};

function StatsGrid({ stats }: { stats: { label: string; value: string | number; description: string; icon: ReactNode }[] }) {
  return <section className="grid gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <Card key={stat.label} elevated className="stats-card surface-interactive relative overflow-hidden p-4 sm:p-5"><div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 size-28 rounded-full bg-primary/[0.06] blur-2xl" /><div className="relative flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">{stat.label}</p><p className="mt-2 text-2xl font-bold tracking-[-0.03em] tabular-nums sm:text-3xl">{stat.value}</p><p className="mt-1 text-xs leading-5 text-muted">{stat.description}</p></div><div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[var(--lw-sage)] text-primary ring-1 ring-[var(--lw-sage-strong)]">{stat.icon}</div></div></Card>)}</section>;
}

export function RoleDashboard({ role }: RoleDashboardProps) {
  const { reports, students, teachers, classes, dashboard, hydrated, storageError } = useSimulation();
  const copy = roleCopy[role];

  if (!hydrated) return <LoadingState rows={4} />;
  if (storageError) return <ErrorState title="Dashboard belum siap" description="Data dashboard belum dapat dimuat. Coba lagi untuk mengambil data terbaru." />;

  const publishedCount = dashboard?.completed_reports ?? reports.filter((report) => report.status === "Published").length;
  const activityScores = reports.flatMap((report) => report.activities.map((activity) => activity.score)).filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  const average = activityScores.length ? Math.round(activityScores.reduce((sum, score) => sum + score, 0) / activityScores.length) : 0;
  const stats = role === "admin"
    ? [
        { label: "Total Sesi Les", value: dashboard?.reports ?? reports.length, description: "Semua sesi les", icon: <ClipboardList className="size-4.5" /> },
        { label: "Sesi Bulan Ini", value: dashboard?.current_month_reports ?? 0, description: "Bulan berjalan", icon: <CalendarDays className="size-4.5" /> },
        { label: "Tutor Aktif", value: dashboard?.teachers ?? teachers.filter((teacher) => teacher.status === "Active").length, description: "Tutor aktif", icon: <Users className="size-4.5" /> },
        { label: "Siswa", value: dashboard?.students ?? students.filter((student) => student.status === "Active").length, description: "Siswa aktif", icon: <GraduationCap className="size-4.5" /> },
      ]
    : role === "teacher"
      ? [
          { label: "Sesi Bulan Ini", value: dashboard?.current_month_reports ?? 0, description: "Sesi bulan berjalan", icon: <CalendarDays className="size-4.5" /> },
          { label: "Sesi Draft", value: Math.max(0, (dashboard?.reports ?? 0) - (dashboard?.completed_reports ?? 0)), description: "Belum diterbitkan", icon: <ClipboardList className="size-4.5" /> },
          { label: "Siswa Dinilai", value: dashboard?.unique_students ?? 0, description: "Siswa unik", icon: <GraduationCap className="size-4.5" /> },
          { label: "Kelas", value: dashboard?.unique_classes ?? 0, description: "Kelas unik", icon: <BookOpen className="size-4.5" /> },
        ]
      : [
          { label: "Sesi Tersedia", value: dashboard?.completed_reports ?? reports.length, description: "Sesi published", icon: <ClipboardList className="size-4.5" /> },
          { label: "Nilai Aktivitas Rata-rata", value: dashboard?.average_score ?? average, description: "Dari nilai aktivitas tersimpan", icon: <span className="text-sm font-bold">★</span> },
          { label: "Sesi Bulan Ini", value: dashboard?.current_month_reports ?? 0, description: "Bulan berjalan", icon: <CalendarDays className="size-4.5" /> },
        ];

  const reportsHref = role === "admin" ? "/admin/reports" : role === "teacher" ? "/teacher/reports" : "/student/reports";

  return <div className="stack-page">
    <PageHeader title={copy.title} description={copy.description} action={<GuardedLink href={copy.actionHref} className="block w-full sm:w-auto"><Button className="w-full sm:w-auto">{copy.action}</Button></GuardedLink>} />
    <StatsGrid stats={stats} />

    <section className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(18rem,.8fr)] xl:items-start">
      <Card elevated className="overflow-hidden">
        <div className="flex items-start justify-between gap-4 border-b border-border/80 bg-[var(--lw-sage)]/25 px-5 py-4 sm:px-6">
          <div className="min-w-0"><div className="flex items-center gap-2"><span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-primary ring-1 ring-[var(--lw-sage-strong)]"><BookOpen className="size-4" /></span><div><h2 className="font-semibold">Sesi Les Terbaru</h2><p className="mt-1 text-xs leading-5 text-muted">Aktivitas sesi terbaru yang sudah tersedia.</p></div></div></div>
          <GuardedLink href={reportsHref} className="hidden shrink-0 items-center gap-1 rounded-xl px-2 py-2 text-xs font-bold text-primary transition hover:bg-white sm:inline-flex">Lihat semua<ChevronRight className="size-4" /></GuardedLink>
        </div>
        {reports.length ? <div className="divide-y divide-border">{reports.slice(0, 5).map((report) => <GuardedLink key={report.id} href={`${reportsHref}/${report.id}`} className="group flex min-w-0 items-center justify-between gap-4 px-5 py-4 transition hover:bg-[var(--lw-sage)]/25 sm:px-6"><div className="flex min-w-0 items-center gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100"><BookOpen className="size-4" /></div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-semibold">{report.subject}</p><Badge variant={report.status === "Published" ? "success" : "warning"}>{report.status}</Badge></div><p className="mt-1 text-xs text-muted">{report.className} · {report.teacher}</p><p className="mt-1 truncate text-xs text-muted">Siswa: {report.studentName} · {report.date}</p></div></div><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-muted transition group-hover:bg-primary/10 group-hover:text-primary"><ChevronRight className="size-4" /></span></GuardedLink>)}</div> : <div className="p-8 text-center"><LittleMascot className="mx-auto size-14" /><p className="mt-3 text-sm font-semibold">Belum ada sesi les</p><p className="mt-1 text-xs text-muted">Sesi yang tersedia akan muncul di sini.</p></div>}
      </Card>

      <Card elevated className="overflow-hidden">
        <div className="border-b border-border/80 bg-surface-muted/35 px-5 py-4 sm:px-6"><h2 className="font-semibold">Ringkasan</h2><p className="mt-1 text-xs leading-5 text-muted">Ringkasan dari data yang tersedia.</p></div>
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100"><ClipboardList className="size-4.5" /></span><div className="min-w-0"><p className="text-sm font-semibold">{publishedCount} sesi diterbitkan</p><p className="text-xs text-muted">Tersedia untuk pengguna</p></div></div>
          <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface-muted text-muted"><Users className="size-4.5" /></span><div className="min-w-0"><p className="text-sm font-semibold">{dashboard?.teachers ?? teachers.filter((teacher) => teacher.status === "Active").length} tutor aktif</p><p className="text-xs text-muted">Data yang tersedia</p></div></div>
          <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface-muted text-muted"><GraduationCap className="size-4.5" /></span><div className="min-w-0"><p className="text-sm font-semibold">{students.length} siswa terdaftar</p><p className="text-xs text-muted">{classes.length} kelas tersedia</p></div></div>
        </div>
        {role === "student" ? <div className="border-t border-border/70 bg-[var(--lw-sage)]/20 px-5 py-4 sm:px-6"><div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-primary ring-1 ring-[var(--lw-sage-strong)]"><CalendarDays className="size-4" /></span><div><p className="text-xs font-bold">Perkembangan Saya</p><p className="mt-1 text-xs leading-5 text-muted">Setiap laporan menjadi bagian dari riwayat belajar Anda.</p></div></div></div> : null}
      </Card>
    </section>
  </div>;
}
