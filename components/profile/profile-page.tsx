"use client";

import { CheckCircle2, LockKeyhole, ShieldCheck } from "lucide-react";

import { roleLabels, type UserRole } from "@/lib/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { LittleMascot } from "@/components/ui/little-mascot";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

interface ProfilePageProps {
  role: UserRole;
}

function Field({ label, value, hint, muted = false }: { label: string; value: string; hint?: string; muted?: boolean }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <div className={`min-h-11 w-full rounded-xl border border-border px-3.5 py-2.5 text-sm ${muted ? "bg-surface-muted text-muted" : "bg-surface text-foreground"}`}>
        {value || "Belum tersedia"}
      </div>
      {hint ? <p className="text-xs leading-5 text-muted">{hint}</p> : null}
    </div>
  );
}

export function ProfilePage({ role }: ProfilePageProps) {
  const { user, logout } = useAuth();
  const roleLabel = roleLabels[role];
  const initials = (user?.name || user?.username || "LW").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="space-y-6">
      <PageHeader title="Profil" description="Lihat informasi akun dan status akses yang aktif di LittleWins." />

      <section className="page-hero profile-hero">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[var(--lw-sage)] p-1 ring-1 ring-[var(--lw-sage-strong)] shadow-sm"><LittleMascot className="size-full" /><span className="sr-only">{initials}</span></div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-bold text-foreground">{user?.name ?? "Pengguna LittleWins"}</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-success-background px-2.5 py-1 text-[10px] font-bold text-success ring-1 ring-success/10"><CheckCircle2 className="size-3" /> Sesi aktif</span>
              </div>
              <p className="mt-1 text-sm text-muted">@{user?.username ?? "user"} · {roleLabel}</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-muted">
            <ShieldCheck className="size-4 text-primary" /> Akses berbasis akun
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)] xl:items-start">
        <Card elevated className="p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="text-base font-bold">Informasi akun</h2>
            <p className="mt-1 text-sm text-muted">Data berikut berasal dari sesi autentikasi server dan bersifat read-only karena backend saat ini belum menyediakan endpoint edit profil.</p>
          </div>

          <div className="grid gap-5 tablet-two-col sm:grid-cols-2">
            <Field label="Nama lengkap" value={user?.name ?? ""} hint="Mengikuti nama akun yang tercatat di backend." />
            <Field label="Username" value={user?.username ?? ""} hint="Username digunakan untuk login dan tidak dapat diubah dari halaman ini." />
            <Field label="Peran" value={roleLabel} muted hint="Role ditentukan oleh backend untuk menjaga authorization scope." />
            <Field label="ID entitas" value={String(user?.entityId ?? "—")} muted hint="Digunakan oleh sistem untuk menghubungkan akun dengan data domain." />
          </div>
        </Card>

        <div className="space-y-5">
          <Card elevated className="p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-stone-100 text-stone-600 ring-1 ring-stone-200"><LockKeyhole className="size-4.5" /></div>
              <div>
                <h2 className="text-sm font-bold">Informasi kontak</h2>
                <p className="mt-1 text-xs leading-5 text-muted">Email dan nomor telepon belum disediakan di kontrak backend saat ini, jadi tidak saya buat seolah-olah tersimpan.</p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <Field label="Email" value="Belum tersedia" muted hint="Belum ada field email di akun backend." />
              <Field label="Nomor telepon" value="Belum tersedia" muted hint="Belum ada field telepon di akun backend." />
            </div>
          </Card>

          <Card elevated className="border-primary/15 bg-primary/[0.025] p-5 sm:p-6">
            <h2 className="text-sm font-bold">Perubahan profil</h2>
            <p className="mt-1 text-xs leading-5 text-muted">Editing profil sengaja tidak ditampilkan agar perubahan UI tidak memberi ilusi bahwa data sudah dipersist ke backend.</p>
            <Button type="button" variant="secondary" className="mt-4 w-full" onClick={() => void logout()}>
              Keluar dari akun
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
