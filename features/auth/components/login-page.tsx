"use client";

import Link from "next/link";
import { ArrowLeft, LockKeyhole, ShieldCheck, Wifi, WifiOff, Sparkles } from "lucide-react";
import { LittleMascot } from "@/components/ui/little-mascot";

import { useLogin } from "../hooks/use-login";
import { loginFeatures, APP_NAME, APP_SUBTITLE } from "../data/login-data";
import { LoginBrand } from "./login-brand";
import { LoginFeedback } from "./login-feedback";
import { LoginForm } from "./login-form";

export function LoginPage() {
  const login = useLogin();
  if (login.user) return null;

  return (
    <main className="login-shell min-h-svh overflow-x-clip bg-[var(--lw-cream)] text-stone-950">
      <a href="#login-content" className="skip-link">Lewati ke form login</a>
      <div className="min-h-svh lg:grid lg:grid-cols-[minmax(0,.92fr)_minmax(0,1.08fr)]">
        <aside className="relative hidden overflow-hidden bg-[#234238] lg:block">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-emerald-300/10 blur-3xl" />
            <div className="absolute -bottom-40 -right-40 h-120 w-120 rounded-full bg-amber-200/10 blur-3xl" />
            <div className="absolute left-1/3 top-1/3 h-60 w-60 rounded-full bg-emerald-200/7 blur-3xl" />
          </div>
          <div className="relative flex min-h-svh flex-col justify-between p-8 xl:p-12">
            <LoginBrand dark />

            <div className="relative max-w-xl">
              <div className="mb-6 flex items-center gap-4">
                <div className="grid size-24 shrink-0 place-items-center rounded-[1.8rem] bg-white/8 ring-1 ring-white/10">
                  <LittleMascot className="size-20" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-100/85"><Sparkles className="size-3" />Belajar dengan hangat</span>
                  <p className="mt-2 text-xs text-stone-400">Sederhana, rapi, dan ramah anak.</p>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-3 py-1.5 text-xs font-semibold text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />Akses sesuai role dan workspace
              </div>
              <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.05] tracking-tight text-white xl:text-5xl">Mari lanjutkan perjalanan belajarmu.</h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-stone-400 xl:text-base">Satu ruang kecil untuk menemani siswa, tutor, kelas, dan laporan belajar tetap tertata.</p>

              <div className="mt-8 grid max-w-md gap-2.5">
                {loginFeatures.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div key={feature.title} className="flex items-start gap-3 rounded-2xl border border-white/7 bg-white/3 p-3.5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/5 text-emerald-200 ring-1 ring-white/6"><Icon className="size-4" /></span>
                      <div className="min-w-0"><p className="text-sm font-semibold text-white">{feature.title}</p><p className="mt-1 text-xs leading-5 text-stone-400">{feature.description}</p></div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2">
                <div className="rounded-2xl border border-white/7 bg-white/3 p-3"><p className="text-[10px] uppercase tracking-[0.14em] text-stone-500">Role</p><p className="mt-1 text-sm font-bold text-white">3 jenis</p></div>
                <div className="rounded-2xl border border-white/7 bg-white/3 p-3"><p className="text-[10px] uppercase tracking-[0.14em] text-stone-500">Workflow</p><p className="mt-1 text-sm font-bold text-white">1 alur</p></div>
                <div className="rounded-2xl border border-white/7 bg-white/3 p-3"><p className="text-[10px] uppercase tracking-[0.14em] text-stone-500">Akses</p><p className="mt-1 text-sm font-bold text-white">Terproteksi</p></div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-stone-600">© {new Date().getFullYear()} {APP_NAME}</p>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-stone-600"><Wifi className="h-3 w-3" />Secure workspace</span>
            </div>
          </div>
        </aside>

        <section id="login-content" className="flex min-h-svh w-full items-center justify-center px-3 py-[max(.75rem,env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-8 lg:px-10 xl:px-14">
          <div className="mx-auto w-full min-w-0 max-w-[34rem]">
            <div className="mb-4 flex items-center justify-between gap-2 lg:hidden">
              <LoginBrand />
              <span className={['inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold', login.isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'].join(' ')}>
                <span className={['h-1.5 w-1.5 rounded-full', login.isOnline ? 'bg-emerald-500' : 'bg-amber-500'].join(' ')} />
                {login.isOnline ? 'Online' : 'Offline'}
              </span>
            </div>

            {login.requestedPath ? (
              <div className="mb-4 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/80 px-4 py-3.5">
                <ArrowLeft className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-emerald-900">Lanjut ke workspace yang kamu pilih</p>
                  <p className="mt-1 text-xs leading-5 text-emerald-800/80">Setelah login, kamu akan diarahkan kembali ke <span className="font-semibold">{login.returnLabel}</span>.</p>
                </div>
              </div>
            ) : null}

            {!login.isOnline ? (
              <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5" role="status" aria-live="polite">
                <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div className="min-w-0"><p className="text-sm font-semibold text-amber-900">Koneksi sedang offline</p><p className="mt-1 text-xs leading-5 text-amber-800/80">Periksa koneksi internet sebelum melakukan login.</p></div>
              </div>
            ) : null}

            <div className="login-card w-full min-w-0 overflow-hidden rounded-[1.6rem] border border-[var(--lw-sage-strong)] bg-[var(--lw-paper)] shadow-[0_28px_60px_-38px_rgba(46,83,66,.34)] sm:rounded-[2rem]">
              <div className="p-4 sm:p-7 md:p-8">
                <div aria-hidden="true" className="mb-5 flex items-center gap-2 text-[10px] font-semibold text-[var(--lw-emerald-dark)]"><span className="h-px flex-1 bg-[var(--lw-sage-strong)]" /><span>☾ ✦ LittleWins</span><span className="h-px flex-1 bg-[var(--lw-sage-strong)]" /></div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="grid h-12 w-12 place-items-center rounded-[1.1rem] bg-[var(--lw-sage)] text-[var(--lw-emerald)] ring-1 ring-[var(--lw-sage-strong)]"><LockKeyhole className="h-5 w-5" /></div>
                    <div className="mt-6 flex flex-wrap items-center gap-2">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-500">Assalamu’alaikum, selamat datang</p>
                    </div>
                    <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-stone-950 sm:text-[1.8rem]">Masuk</h2>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">{APP_SUBTITLE}</p>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-stone-500">Masuk ke ruang belajar {APP_NAME} untuk melanjutkan aktivitas hari ini.</p>
                  </div>
                </div>

                <LoginFeedback error={login.error} info={login.info} />
                <LoginForm username={login.username} password={login.password} remember={login.remember} showPassword={login.showPassword} busy={login.busy} submitting={login.submitting} error={login.error} onUsernameChange={login.updateUsername} onPasswordChange={login.updatePassword} onRememberChange={login.toggleRemember} onTogglePassword={login.togglePassword} onSubmit={login.submit} />
              </div>

              <div className="border-t border-[var(--lw-sage-strong)] bg-[var(--lw-sage)]/45 px-5 py-4 sm:px-7">
                <div className="flex flex-col gap-2.5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
                  <Link href="/" className="inline-flex min-h-9 items-center justify-center gap-1.5 text-xs font-semibold text-stone-400 transition hover:text-stone-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-stone-100 sm:justify-start"><ArrowLeft className="size-3.5" />Kembali ke beranda</Link>
                  <div className="flex items-center justify-center gap-2 sm:justify-end"><span className={['h-1.5 w-1.5 rounded-full', login.isOnline ? 'bg-emerald-500' : 'bg-amber-500'].join(' ')} /><span className="text-[10px] text-stone-400">{login.isOnline ? 'Connection available' : 'Connection offline'}</span></div>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-2 text-center sm:mt-5 sm:grid-cols-3 sm:text-left">
              <p className="text-[10px] text-stone-400">Akses sesuai akun</p>
              <p className="text-[10px] text-stone-400">Session terkontrol</p>
              <p className="text-[10px] text-stone-400">© {new Date().getFullYear()} {APP_NAME}</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
