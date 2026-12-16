import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, LockKeyhole } from "lucide-react";

import { APP_NAME, APP_SUBTITLE } from "../data/home-data";

export function HomeHeader() {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8 lg:pt-5">
      <div className="pointer-events-auto mx-auto flex min-h-14 w-full min-w-0 max-w-[1380px] items-center justify-between gap-2 rounded-2xl border border-white/75 bg-white/72 px-2.5 py-2 shadow-[0_18px_50px_-34px_rgba(15,23,42,.45)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 sm:min-h-16 sm:rounded-3xl sm:px-4">
        <Link
          href="/"
          className="group flex min-w-0 flex-1 items-center gap-2 sm:gap-3"
          aria-label={`${APP_NAME} home`}
        >
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-emerald-600 shadow-sm ring-1 ring-emerald-100 transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md sm:size-10 sm:rounded-2xl">
            <GraduationCap className="size-5" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-bold tracking-tight text-stone-950 sm:text-[15px]">
              {APP_NAME}
            </p>
            <p className="hidden truncate text-[9px] font-medium uppercase tracking-[0.12em] text-stone-400 min-[380px]:block sm:text-[10px]">
              {APP_SUBTITLE}
            </p>
          </div>
        </Link>

        <nav aria-label="Navigasi landing page" className="hidden items-center gap-1 lg:flex">
          <a href="#features" className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-xs font-semibold text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100">
            <BookOpen className="size-3.5" />
            Fitur
          </a>
          <a href="#workflow" className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-xs font-semibold text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100">
            <GraduationCap className="size-3.5" />
            Alur
          </a>
        </nav>

        <Link
          href="/login"
          className="relative z-10 inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-stone-950 px-3 text-[11px] font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-stone-800 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100 sm:gap-2 sm:px-4 sm:text-sm"
        >
          <LockKeyhole className="size-3.5 text-emerald-200 sm:size-4" />
          <span>Masuk</span>
          <ArrowRight className="size-3.5 text-stone-300 sm:size-4" />
        </Link>
      </div>
    </header>
  );
}
