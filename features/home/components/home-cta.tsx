import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

import { APP_NAME } from "../data/home-data";

export function HomeCta() {
  return (
    <section className="mt-5 overflow-hidden rounded-3xl bg-stone-950 p-5 text-white shadow-xl sm:rounded-[28px] sm:p-7 lg:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-300">
            <ShieldCheck className="size-3.5" />
            Private access
          </div>

          <h2 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
            Mulai gunakan {APP_NAME} untuk mengelola sesi les.
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-400">
            Simpan catatan pembelajaran, pantau nilai, dan lihat perkembangan siswa dalam satu workspace.
          </p>

          <div className="mt-5 grid gap-2 text-xs text-stone-400 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-2">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              Student-based
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              Session-based
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              Progress tracking
            </span>
          </div>
        </div>

        <Link
          href="/login"
          className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-stone-900 transition duration-200 hover:bg-stone-100 focus:outline-none focus:ring-4 focus:ring-white/10 sm:w-auto"
        >
          <span>Masuk ke LittleWins</span>
          <ArrowRight className="size-4 text-stone-700" />
        </Link>
      </div>
    </section>
  );
}
