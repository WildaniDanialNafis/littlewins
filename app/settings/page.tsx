"use client";

import { Bell, Check, CalendarDays, Globe2, Monitor, Settings2, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { useAuth } from "@/components/auth/auth-provider";
import { AppShell } from "@/components/layout/app-shell";
import { UnsavedChangesProvider } from "@/components/admin/use-unsaved-changes";
import { Card } from "@/components/ui/card";
import { roleLabels, type UserRole } from "@/lib/navigation";
import { LittleMascot } from "@/components/ui/little-mascot";
import { useSyncExternalStore } from "react";

const settingItemClass = "flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-surface px-4 py-4 shadow-sm shadow-stone-200/30 sm:px-5";

function SettingRow({ icon: Icon, title, description, children, disabled = false }: { icon: typeof Bell; title: string; description: string; children: ReactNode; disabled?: boolean }) {
  return (
    <div className={`${settingItemClass} setting-row-responsive ${disabled ? "opacity-85" : ""}`}>
      <div className="flex min-w-0 items-start gap-3.5">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/[0.08] text-primary ring-1 ring-primary/10"><Icon className="size-4.5" /></div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-foreground">{title}</p>
            {disabled ? <span className="rounded-full bg-surface-muted px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Belum tersedia</span> : null}
          </div>
          <p className="mt-1 max-w-xl text-xs leading-5 text-muted">{description}</p>
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function SettingSwitch({ checked, label }: { checked: boolean; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled aria-disabled="true" className={`relative inline-flex h-7 w-12 shrink-0 cursor-not-allowed items-center rounded-full p-1 ${checked ? "bg-stone-300" : "bg-stone-200"}`}>
      <span className={`size-5 rounded-full bg-white shadow-sm ${checked ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );
}

function SettingsContent() {
  const { user } = useAuth();
  const role: UserRole = user?.role ?? "admin";
  const meetingStartDate = useSyncExternalStore(
    (onStoreChange) => {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === "littlewins.meeting-start-date") onStoreChange();
      };
      const handlePreferenceChange = () => onStoreChange();
      window.addEventListener("storage", handleStorage);
      window.addEventListener("littlewins:meeting-start-date", handlePreferenceChange);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("littlewins:meeting-start-date", handlePreferenceChange);
      };
    },
    () => {
      try {
        return window.localStorage.getItem("littlewins.meeting-start-date") ?? "";
      } catch {
        return "";
      }
    },
    () => "",
  );

  function handleMeetingStartDateChange(value: string) {
    try {
      if (value) window.localStorage.setItem("littlewins.meeting-start-date", value);
      else window.localStorage.removeItem("littlewins.meeting-start-date");
      window.dispatchEvent(new Event("littlewins:meeting-start-date"));
    } catch {
      // Local preference persistence is best-effort only.
    }
  }
  const initials = user?.name?.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase() ?? "LW";
  const roleLabel = roleLabels[role];

  return (
    <AuthGuard role={role}>
      <AppShell role={role}>
        <div className="relative isolate space-y-5 pb-2 sm:space-y-6">
          <div aria-hidden="true" className="pointer-events-none absolute -left-12 -top-10 -z-10 size-44 rounded-full bg-emerald-100/70 blur-3xl sm:-left-16 sm:-top-16 sm:size-60" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 top-20 -z-10 size-48 rounded-full bg-sky-100/50 blur-3xl sm:-right-16 sm:size-64" />

          <section className="page-hero">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.08] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-primary"><Settings2 className="size-3" /> Workspace settings</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-[10px] font-semibold text-muted"><ShieldCheck className="size-3" /> {roleLabel}</span>
                </div>
                <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Pengaturan</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-[15px]">Kelola preferensi tampilan dan perilaku yang memang didukung aplikasi saat ini. Fitur yang belum tersedia sengaja ditandai agar tidak membingungkan.</p>
              </div>

              <div className="settings-identity flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--lw-sage-strong)] bg-[var(--lw-sage)]/60 px-3.5 py-3 sm:px-4">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lw-paper)] p-1 ring-1 ring-[var(--lw-sage-strong)]"><LittleMascot className="size-full" /><span className="sr-only">{initials}</span></div>
                <div className="min-w-0"><p className="truncate text-sm font-semibold">{user?.name ?? "LittleWins user"}</p><p className="mt-0.5 truncate text-xs text-muted">{roleLabel} · sesi aktif</p></div>
                <Check className="ml-1 size-4 shrink-0 text-success" aria-label="Sesi aktif" />
              </div>
            </div>
          </section>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.75fr)] xl:items-start xl:gap-6">
            <div className="space-y-5">
              <Card elevated className="overflow-hidden rounded-3xl border-border/80 sm:rounded-[28px]">
                <div className="border-b border-border/70 bg-surface-muted/35 px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3"><div className="grid size-9 place-items-center rounded-xl bg-stone-100 text-stone-600 ring-1 ring-stone-200"><Bell className="size-4.5" /></div><div><h2 className="text-sm font-bold text-foreground sm:text-[15px]">Notifikasi</h2><p className="mt-0.5 text-xs text-muted">Belum ada backend notification service, jadi kontrol di bawah tidak saya tampilkan sebagai fitur aktif.</p></div></div>
                </div>
                <div className="space-y-2.5 p-4 sm:p-5">
                  <SettingRow icon={Bell} title="Notifikasi aplikasi" description="In-app notification belum tersedia pada kontrak backend saat ini." disabled><SettingSwitch checked={true} label="Notifikasi aplikasi" /></SettingRow>
                  <SettingRow icon={Bell} title="Notifikasi email" description="Pengiriman email otomatis belum tersedia pada backend saat ini." disabled><SettingSwitch checked={true} label="Notifikasi email" /></SettingRow>
                </div>
              </Card>

              <Card elevated className="overflow-hidden rounded-3xl border-border/80 sm:rounded-[28px]">
                <div className="border-b border-border/70 bg-surface-muted/35 px-5 py-4 sm:px-6"><div className="flex items-center gap-3"><div className="grid size-9 place-items-center rounded-xl bg-primary/[0.08] text-primary ring-1 ring-primary/10"><CalendarDays className="size-4.5" /></div><div><h2 className="text-sm font-bold text-foreground sm:text-[15px]">Penomoran Pertemuan</h2><p className="mt-0.5 text-xs text-muted">Atur tanggal mulai agar Pertemuan ke-X mengikuti urutan tanggal sesi.</p></div></div></div>
                <div className="p-4 sm:p-5">
                  <label className="block max-w-xl">
                    <span className="text-xs font-semibold text-muted">Tanggal mulai perhitungan</span>
                    <input
                      type="date"
                      value={meetingStartDate}
                      onChange={(event) => handleMeetingStartDateChange(event.target.value)}
                      className="ui-input mt-2 h-11 w-full text-sm"
                    />
                    <span className="mt-2 block text-xs leading-5 text-muted">Kosongkan untuk memakai tanggal laporan Published pertama sebagai awal. Beberapa laporan pada tanggal yang sama tetap dihitung sebagai satu pertemuan.</span>
                  </label>
                  <div className="mt-4 rounded-xl border border-primary/10 bg-primary/[0.04] p-3.5 text-xs leading-5 text-muted">
                    <strong className="font-semibold text-foreground">Contoh:</strong> 10 Agustus = Pertemuan 1, 17 Agustus = Pertemuan 2. Sementara <strong className="font-semibold text-foreground">Laporan ke-X</strong> tetap mengikuti urutan laporan antara tutor dan siswa.
                  </div>
                </div>
              </Card>

              <Card elevated className="overflow-hidden rounded-3xl border-border/80 sm:rounded-[28px]">
                <div className="border-b border-border/70 bg-surface-muted/35 px-5 py-4 sm:px-6"><div className="flex items-center gap-3"><div className="grid size-9 place-items-center rounded-xl bg-stone-100 text-stone-600 ring-1 ring-stone-200"><Globe2 className="size-4.5" /></div><div><h2 className="text-sm font-bold text-foreground sm:text-[15px]">Bahasa</h2><p className="mt-0.5 text-xs text-muted">Antarmuka saat ini tersedia dalam Bahasa Indonesia.</p></div></div></div>
                <div className="p-4 sm:p-5">
                  <label className="block max-w-xl">
                    <span className="text-xs font-semibold text-muted">Bahasa antarmuka</span>
                    <select value="id" disabled className="mt-2 h-11 w-full cursor-not-allowed rounded-xl border border-border bg-surface-muted px-3.5 text-sm text-muted shadow-sm outline-none">
                      <option value="id">Bahasa Indonesia</option>
                    </select>
                    <span className="mt-2 block text-xs leading-5 text-muted">Pilihan bahasa lain belum tersedia dan sengaja dikunci agar tidak memberi kesan bahwa label UI akan berubah.</span>
                  </label>
                </div>
              </Card>
            </div>

            <div className="space-y-5">
              <Card elevated className="rounded-3xl border-border/80 p-5 sm:rounded-[28px] sm:p-6">
                <div className="flex items-start gap-3.5"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-stone-100 text-stone-600 ring-1 ring-stone-200"><Monitor className="size-4.5" /></div><div className="min-w-0"><span className="inline-flex rounded-full bg-surface-muted px-2 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-muted">Belum tersedia</span><h2 className="mt-2 text-sm font-bold">Tampilan</h2><p className="mt-1 text-xs leading-5 text-muted">Tema dan preferensi visual lanjutan belum terhubung ke backend maupun sistem tema aplikasi.</p></div></div>
              </Card>


            </div>
          </div>
        </div>
      </AppShell>
    </AuthGuard>
  );
}

export default function SettingsPage() {
  return (
    <UnsavedChangesProvider>
      <SettingsContent />
    </UnsavedChangesProvider>
  );
}
