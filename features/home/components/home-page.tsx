import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { APP_NAME, APP_SUBTITLE, infoCards, modules } from "../data/home-data";

import { DailyWorkflowSection } from "./daily-workflow-section";
import { HeroSection } from "./hero-section";
import { HomeCta } from "./home-cta";
import { HomeHeader } from "./home-header";
import { HomeSectionLink } from "./home-section-link";
import { InfoCard } from "./info-card";
import { ModuleCard } from "./module-card";

export function HomePage() {
  return (
    <main className="home-shell min-h-svh overflow-x-clip bg-stone-50 text-stone-950">
      <div className="relative isolate">
        <HomeHeader />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-28 -top-20 size-56 rounded-full bg-emerald-100/80 blur-3xl sm:-left-36 sm:-top-28 sm:size-80 lg:size-96" />
          <div className="absolute -right-28 top-24 size-60 rounded-full bg-violet-100/70 blur-3xl sm:-right-36 sm:top-16 sm:size-80 lg:size-96" />
          <div className="absolute left-1/2 top-[42rem] size-64 -translate-x-1/2 rounded-full bg-sky-100/50 blur-3xl sm:top-[48rem] sm:size-80" />
        </div>

        <div className="relative home-content pb-[env(safe-area-inset-bottom)] pt-3 sm:pt-5 lg:pt-7">
          <HeroSection />

          <div className="-mt-2 mb-6 grid gap-2.5 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><ShieldCheck className="size-4" /></div>
              <div className="min-w-0"><p className="text-xs font-bold text-stone-900">Akses berbasis akun</p><p className="mt-0.5 text-[11px] text-stone-500">Setiap role melihat workspace-nya.</p></div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><ArrowRight className="size-4" /></div>
              <div className="min-w-0"><p className="text-xs font-bold text-stone-900">Workflow sederhana</p><p className="mt-0.5 text-[11px] text-stone-500">Siswa → sesi → laporan → hasil.</p></div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-violet-100 bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600"><ShieldCheck className="size-4" /></div>
              <div className="min-w-0"><p className="text-xs font-bold text-stone-900">Siap dipakai harian</p><p className="mt-0.5 text-[11px] text-stone-500">Dibuat untuk workflow berulang.</p></div>
            </div>
          </div>

          <section id="features" className="home-section scroll-mt-4 py-2 sm:py-4">
            <div className="mb-5 grid gap-3 md:grid-cols-[1fr_auto] md:items-end md:gap-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-500">Core features</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">Semua yang dibutuhkan untuk sesi les</h2>
              </div>
              <p className="max-w-2xl text-sm leading-6 text-stone-500">Sesi les adalah pusatnya. Siswa, tutor, kelas, dan mata les hanya menyediakan konteks untuk laporan yang dihasilkan setelah pertemuan.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {modules.map((module) => <ModuleCard key={module.title} module={module} />)}
            </div>
          </section>

          <section className="mt-5 grid gap-3 lg:grid-cols-3">
            {infoCards.map((card) => <InfoCard key={card.title} {...card} />)}
          </section>

          <section id="workflow" className="home-section">
            <DailyWorkflowSection />
          </section>
          <HomeCta />

          <footer className="mt-8 flex flex-col gap-4 border-t border-stone-200/80 py-6 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between">
            <div>© {new Date().getFullYear()} {APP_NAME} · {APP_SUBTITLE}</div>
            <div className="flex items-center gap-4">
              <HomeSectionLink targetId="features" className="font-semibold text-stone-400 transition hover:text-stone-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100">Fitur</HomeSectionLink>
              <HomeSectionLink targetId="workflow" className="font-semibold text-stone-400 transition hover:text-stone-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100">Alur</HomeSectionLink>
              <Link href="/login" className="inline-flex items-center gap-1 font-semibold text-emerald-600 transition hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100">Masuk <ArrowRight className="size-3.5" /></Link>
            </div>
          </footer>
        </div>
      </div>
    </main>
  );
}
