"use client";

import { BarChart3, Check, Play } from "lucide-react";

import {
  APP_NAME,
  APP_SUBTITLE,
  stats,
  workflowSteps,
} from "../data/home-data";
import { useWorkflowPreview } from "../hooks/use-workflow-preview";

export function WorkflowPreview() {
  const {
    activeStep,
    setActiveStep,
    setIsPaused,
    currentWorkflow,
    currentWorkflowProgress,
  } = useWorkflowPreview();

  return (
    <div
      className="relative mx-auto w-full max-w-[620px] lg:max-w-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-[28px] bg-linear-to-br from-emerald-100/80 via-white/20 to-violet-100/70 blur-2xl sm:-inset-4 sm:rounded-[36px]"
      />

      <div className="relative overflow-hidden rounded-3xl border border-stone-200/80 bg-white/95 shadow-2xl shadow-stone-200/70 sm:rounded-[28px]">
        <div className="flex items-center justify-between gap-3 border-b border-stone-100 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 sm:size-10">
              <BarChart3 className="size-4.5 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-stone-900">{APP_NAME}</p>
              <p className="mt-0.5 truncate text-[9px] uppercase tracking-[0.13em] text-stone-400 sm:text-[10px]">
                {APP_SUBTITLE}
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
            Simulasi aktif
          </span>
        </div>

        <div className="grid gap-3 p-3 sm:gap-4 sm:p-5 sm:gap-4 sm:p-5">
          <div className="grid gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3 sm:p-4 md:grid-cols-[auto_1fr_auto] md:items-center">
            <div className="grid size-10 place-items-center rounded-xl bg-white text-emerald-600 ring-1 ring-emerald-100">
              <BarChart3 className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-600">
                Learning session
              </p>
              <p className="mt-1 text-sm font-bold text-stone-900">Penilaian siswa</p>
              <p className="mt-1 text-xs leading-5 text-stone-500">
                Nilai, kehadiran, dan catatan terhubung ke sesi.
              </p>
            </div>
            <div className="hidden rounded-xl bg-white px-3 py-2 text-right ring-1 ring-emerald-100 md:block">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-stone-400">Status</p>
              <p className="mt-1 text-xs font-semibold text-emerald-700">Siap dinilai</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="min-w-0 rounded-2xl border border-stone-100 bg-stone-50 p-3 sm:p-4">
                <p className="truncate text-[9px] font-bold uppercase tracking-[0.13em] text-stone-400 sm:text-[10px]">{stat.label}</p>
                <p className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">{stat.value}</p>
                <p className="mt-0.5 text-xs text-stone-400">{stat.description}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-3 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold text-stone-800">Workflow</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                    <Play className="size-2.5 fill-current" />
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-stone-400">Siswa → Sesi → Nilai → Progress</p>
              </div>
              <span className="shrink-0 text-xs font-semibold text-emerald-600">
                {activeStep + 1}/{workflowSteps.length}
              </span>
            </div>

            <div className="mt-3 grid gap-1.5 sm:mt-4 sm:gap-2">
              {workflowSteps.map((step, index) => {
                const Icon = step.icon;
                const active = index === activeStep;
                const complete = index < activeStep;

                return (
                  <button
                    key={step.label}
                    type="button"
                    aria-label={`${step.label}: ${step.description}`}
                    aria-current={active ? "step" : undefined}
                    onClick={() => setActiveStep(index)}
                    className={[
                      "flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition duration-200 sm:gap-3",
                      active
                        ? "border-emerald-100 bg-emerald-50/70"
                        : "border-transparent bg-stone-50 hover:border-stone-200 hover:bg-white",
                    ].join(" ")}
                  >
                    <span className={[
                      "grid size-8 shrink-0 place-items-center rounded-lg",
                      complete
                        ? "bg-emerald-50 text-emerald-600"
                        : active
                          ? "bg-white text-emerald-600 ring-1 ring-emerald-100"
                          : "bg-white text-stone-400 ring-1 ring-stone-200",
                    ].join(" ")}>
                      {complete ? <Check className="size-4" /> : <Icon className="size-4" />}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className={["block truncate text-xs font-semibold", active ? "text-stone-900" : "text-stone-700"].join(" ")}>
                        {step.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-stone-400 sm:text-[11px]">
                        {step.description}
                      </span>
                    </span>

                    {active ? <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" /> : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 overflow-hidden rounded-full bg-stone-100 sm:mt-4">
              <div className="h-1.5 rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${currentWorkflowProgress}%` }} />
            </div>

            <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <p className="truncate text-xs font-semibold text-stone-700">{currentWorkflow.label}</p>
              <p className="truncate text-[10px] text-stone-400 sm:text-right">{currentWorkflow.description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
