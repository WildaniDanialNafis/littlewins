import { memo } from "react";
import { LittleMascot } from "./little-mascot";

interface LoadingStateProps {
  rows?: number;
}

const SkeletonLine = memo(function SkeletonLine({
  className = "",
}: {
  className?: string;
}) {
  return <div aria-hidden="true" className={`loading-skeleton ${className}`} />;
});

function DesktopRecordSkeleton() {
  return (
    <article className="loading-record loading-record--desktop">
      <div className="flex items-center gap-3">
        <SkeletonLine className="size-11 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonLine className="h-3.5 w-2/5 rounded-full" />
          <SkeletonLine className="h-2.5 w-3/5 rounded-full" />
        </div>
        <SkeletonLine className="h-9 w-20 rounded-xl" />
      </div>
      <div className="mt-5 space-y-2.5">
        <SkeletonLine className="h-3 w-full rounded-full" />
        <SkeletonLine className="h-3 w-11/12 rounded-full" />
        <SkeletonLine className="h-3 w-2/3 rounded-full" />
      </div>
      <div className="mt-5 flex gap-2">
        <SkeletonLine className="h-7 w-20 rounded-full" />
        <SkeletonLine className="h-7 w-24 rounded-full" />
      </div>
    </article>
  );
}

function TabletRecordSkeleton() {
  return (
    <article className="loading-record loading-record--tablet">
      <div className="flex items-start gap-3">
        <SkeletonLine className="size-10 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2 pt-1">
          <SkeletonLine className="h-3.5 w-3/5 rounded-full" />
          <SkeletonLine className="h-2.5 w-2/5 rounded-full" />
        </div>
        <SkeletonLine className="h-8 w-16 shrink-0 rounded-lg" />
      </div>
      <div className="mt-4 space-y-2.5">
        <SkeletonLine className="h-3 w-full rounded-full" />
        <SkeletonLine className="h-3 w-4/5 rounded-full" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <SkeletonLine className="h-6 w-16 rounded-full" />
        <SkeletonLine className="h-6 w-20 rounded-full" />
      </div>
    </article>
  );
}

function MobileRecordSkeleton() {
  return (
    <article className="loading-record loading-record--mobile">
      <div className="flex items-start gap-2.5">
        <SkeletonLine className="size-9 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2 pt-1">
          <SkeletonLine className="h-3.5 w-3/5 rounded-full" />
          <SkeletonLine className="h-2.5 w-2/5 rounded-full" />
        </div>
        <SkeletonLine className="h-8 w-8 shrink-0 rounded-xl" />
      </div>
      <div className="mt-3.5 space-y-2.5">
        <SkeletonLine className="h-2.5 w-full rounded-full" />
        <SkeletonLine className="h-2.5 w-4/5 rounded-full" />
      </div>
      <div className="mt-3.5 flex gap-2">
        <SkeletonLine className="h-6 w-16 rounded-full" />
        <SkeletonLine className="h-6 w-20 rounded-full" />
      </div>
    </article>
  );
}

function SummarySkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`loading-summary ${className}`}>
      <SkeletonLine className="h-2.5 w-24 rounded-full" />
      <SkeletonLine className="mt-3 h-7 w-16 rounded-xl" />
      <SkeletonLine className="mt-2 h-2.5 w-28 rounded-full" />
    </div>
  );
}

function DesktopLoadingLayout({ rows }: { rows: number }) {
  return (
    <div className="loading-layout loading-layout--desktop" aria-hidden="true">
      <div className="loading-desktop-welcome">
        <div className="loading-desktop-brand">
          <LittleMascot className="size-12" />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonLine className="h-2.5 w-40 rounded-full" />
          <SkeletonLine className="h-5 w-64 max-w-full rounded-full" />
          <SkeletonLine className="h-3 w-80 max-w-full rounded-full" />
        </div>
        <SkeletonLine className="h-10 w-28 shrink-0 rounded-xl" />
      </div>

      <div className="loading-summary-grid loading-summary-grid--desktop">
        {Array.from({ length: 3 }, (_, index) => <SummarySkeleton key={index} />)}
      </div>

      <div className="loading-desktop-content">
        <div className="loading-desktop-section">
          <div className="loading-section-heading">
            <div className="space-y-2">
              <SkeletonLine className="h-4 w-44 rounded-full" />
              <SkeletonLine className="h-3 w-64 max-w-full rounded-full" />
            </div>
            <SkeletonLine className="h-9 w-24 rounded-xl" />
          </div>
          <div className="loading-record-list">
            {Array.from({ length: rows }, (_, index) => <DesktopRecordSkeleton key={index} />)}
          </div>
        </div>
        <aside className="loading-desktop-rail">
          <div className="space-y-2"><SkeletonLine className="h-3.5 w-2/3 rounded-full" /><SkeletonLine className="h-2.5 w-full rounded-full" /></div>
          <div className="mt-5 space-y-3"><SkeletonLine className="h-16 w-full rounded-2xl" /><SkeletonLine className="h-16 w-full rounded-2xl" /><SkeletonLine className="h-16 w-full rounded-2xl" /></div>
        </aside>
      </div>
    </div>
  );
}

function TabletLoadingLayout({ rows }: { rows: number }) {
  return (
    <div className="loading-layout loading-layout--tablet" aria-hidden="true">
      <div className="loading-tablet-heading">
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonLine className="h-2.5 w-32 rounded-full" />
          <SkeletonLine className="h-5 w-56 max-w-full rounded-full" />
        </div>
        <SkeletonLine className="h-10 w-28 shrink-0 rounded-xl" />
      </div>
      <div className="loading-summary-grid loading-summary-grid--tablet">
        {Array.from({ length: 2 }, (_, index) => <SummarySkeleton key={index} />)}
      </div>
      <div className="loading-tablet-toolbar">
        <SkeletonLine className="h-10 min-w-0 flex-1 rounded-xl" />
        <SkeletonLine className="h-10 w-28 shrink-0 rounded-xl" />
      </div>
      <div className="loading-record-grid loading-record-grid--tablet">
        {Array.from({ length: Math.min(rows, 4) }, (_, index) => <TabletRecordSkeleton key={index} />)}
      </div>
    </div>
  );
}

function MobileLoadingLayout({ rows }: { rows: number }) {
  return (
    <div className="loading-layout loading-layout--mobile" aria-hidden="true">
      <div className="loading-mobile-heading">
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonLine className="h-2.5 w-28 rounded-full" />
          <SkeletonLine className="h-5 w-48 max-w-full rounded-full" />
          <SkeletonLine className="h-2.5 w-36 max-w-full rounded-full" />
        </div>
        <SkeletonLine className="size-10 shrink-0 rounded-xl" />
      </div>
      <div className="loading-mobile-summary">
        <div className="min-w-0 flex-1"><SkeletonLine className="h-2.5 w-20 rounded-full" /><SkeletonLine className="mt-2 h-5 w-12 rounded-lg" /></div>
        <div className="loading-mobile-summary-divider" />
        <div className="min-w-0 flex-1"><SkeletonLine className="h-2.5 w-20 rounded-full" /><SkeletonLine className="mt-2 h-5 w-12 rounded-lg" /></div>
      </div>
      <div className="loading-mobile-toolbar">
        <SkeletonLine className="h-10 min-w-0 flex-1 rounded-xl" />
        <SkeletonLine className="size-10 shrink-0 rounded-xl" />
      </div>
      <div className="loading-record-grid loading-record-grid--mobile">
        {Array.from({ length: Math.min(rows, 3) }, (_, index) => <MobileRecordSkeleton key={index} />)}
      </div>
    </div>
  );
}

export function LoadingState({ rows = 3 }: LoadingStateProps) {
  const safeRows = Math.max(1, Math.min(rows, 8));

  return (
    <section
      className="loading-state"
      role="status"
      aria-live="polite"
      aria-label="Memuat konten"
      aria-busy="true"
    >
      <DesktopLoadingLayout rows={safeRows} />
      <TabletLoadingLayout rows={safeRows} />
      <MobileLoadingLayout rows={safeRows} />
    </section>
  );
}
