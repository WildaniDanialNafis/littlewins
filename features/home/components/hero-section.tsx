import Link from "next/link";
import { ArrowRight, ClipboardCheck } from "lucide-react";

import { quickFacts } from "../data/home-data";

import { WorkflowPreview } from "./workflow-preview";
import { HomeSectionLink } from "./home-section-link";

export function HeroSection() {
  return (
    <section
      className="scroll-mt-4 pb-8 pt-24 sm:pb-12 sm:pt-28 md:py-16 lg:py-20 xl:py-24"
    >
      <div className="grid items-center gap-8 md:gap-12 lg:grid-cols-[1fr_0.94fr] lg:gap-14 xl:gap-20">
        <div className="min-w-0">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-100 bg-white/85 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 shadow-sm backdrop-blur sm:text-xs">
            <ClipboardCheck className="size-3.5 shrink-0" />
            <span>Sesi les → laporan untuk orang tua</span>
          </div>

          <h1 className="text-balance mt-5 max-w-3xl text-[clamp(2rem,10.5vw,3rem)] font-bold leading-[1.02] tracking-[-0.045em] text-stone-950 sm:text-5xl md:text-[3.5rem] lg:text-6xl xl:text-[4.2rem]">
            Setiap sesi les,
            <span className="block text-emerald-600">punya cerita yang jelas.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-6 text-stone-500 sm:text-base sm:leading-8">
            LittleWins membantu tutor mencatat sesi, penilaian, materi, aktivitas, dan tindak lanjut dalam satu laporan yang rapi untuk siswa dan orang tua.
          </p>

          <div className="mt-6 grid gap-2.5 sm:flex sm:flex-wrap">
            <Link
              href="/login"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-200 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100 sm:w-auto"
            >
              <span>Masuk ke LittleWins</span>
              <ArrowRight className="size-4" />
            </Link>

            <HomeSectionLink
              targetId="features"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-5 text-sm font-semibold text-stone-700 shadow-sm transition duration-200 hover:bg-stone-50 focus:outline-none focus:ring-4 focus:ring-stone-100 sm:w-auto"
            >
              Lihat fitur
            </HomeSectionLink>
          </div>

          <div className="mt-6 rounded-2xl border border-stone-200/80 bg-white/75 p-3.5 shadow-sm backdrop-blur sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400">Kenapa workflow ini terasa ringan?</p>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-bold text-emerald-700">Satu sumber konteks</span>
            </div>
            <p className="mt-2 max-w-2xl text-xs leading-5 text-stone-500">Data sesi, siswa, tutor, materi, penilaian, dan tindak lanjut berada pada satu alur sehingga user tidak perlu berpindah-pindah konteks.</p>
          </div>

          <div className="mt-4 grid gap-2.5 text-xs text-stone-500 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-3">
            {quickFacts.map((fact) => {
              const Icon = fact.icon;

              return (
                <span key={fact.label} className="inline-flex min-w-0 items-center gap-2">
                  <Icon className="size-4 shrink-0 text-emerald-500" />
                  <span>{fact.label}</span>
                </span>
              );
            })}
          </div>
        </div>

        <WorkflowPreview />
      </div>
    </section>
  );
}
