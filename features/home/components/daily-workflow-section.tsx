import { Check, CheckCircle2, ClipboardCheck } from "lucide-react";

import { workflowPreview } from "../data/home-data";

export function DailyWorkflowSection() {
  return (
    <section className="mt-5 overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm sm:rounded-[28px]">
      <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="bg-stone-950 p-5 text-white sm:p-7 lg:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-300">
            <ClipboardCheck className="size-3.5" />
            Parent-ready report
          </div>

          <h2 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
            Satu sesi, satu cerita belajar yang lengkap.
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-stone-400">
            LittleWins menyatukan identitas sesi, hasil belajar, dokumentasi, dan tindak lanjut agar laporan mudah dipahami setelah les selesai.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1.5 text-[10px] font-semibold text-stone-300 ring-1 ring-white/10">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              Student scoped
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1.5 text-[10px] font-semibold text-stone-300 ring-1 ring-white/10">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              Tutor scoped
            </span>
          </div>
        </div>

        <div className="bg-stone-50 p-4 sm:p-6">
          <div className="rounded-2xl border border-stone-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-stone-100 px-4 py-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-500">
                  Example
                </p>
                <p className="mt-1 text-sm font-bold text-stone-900">
                  Laporan Sesi Les
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                Siap dibaca
              </span>
            </div>

            <div className="divide-y divide-stone-100">
              {workflowPreview.map((item) => (
                <div key={`${item.student}-${item.subject}`} className="flex items-center gap-3 px-4 py-3">
                  <span className="w-24 shrink-0 truncate text-xs font-semibold text-stone-500">
                    {item.student}
                  </span>
                  <span className="h-7 w-1 shrink-0 rounded-full bg-emerald-500" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-stone-800">
                      {item.subject}
                    </p>
                    <span
                      className={[
                        "mt-1 inline-flex items-center rounded-full px-2 py-1 text-[9px] font-semibold",
                        item.tone,
                      ].join(" ")}
                    >
                      {item.status}
                    </span>
                  </div>
                  {item.score > 0 ? (
                    <span className="text-sm font-bold text-stone-900">{item.score}</span>
                  ) : (
                    <span className="grid size-8 place-items-center rounded-full border border-emerald-500 bg-emerald-500 text-white">
                      <Check className="size-4" />
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-stone-100 bg-stone-50/60 px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-stone-400">Laporan membawa konteks lengkap sesi</span>
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-stone-200">
                  <div className="h-full w-full rounded-full bg-emerald-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
