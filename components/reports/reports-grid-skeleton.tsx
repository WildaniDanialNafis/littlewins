function SkeletonBit({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`loading-skeleton ${className}`} />;
}

function MobileReportSkeleton() {
  return (
    <article className="report-skeleton-card report-skeleton-card--mobile">
      <div className="flex min-w-0 items-start gap-2.5">
        <SkeletonBit className="size-9 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2 pt-1">
          <SkeletonBit className="h-3.5 w-3/5 rounded-full" />
          <SkeletonBit className="h-2.5 w-2/5 rounded-full" />
        </div>
        <SkeletonBit className="size-8 shrink-0 rounded-xl" />
      </div>
      <SkeletonBit className="mt-3.5 h-3 w-2/3 rounded-full" />
      <div className="mt-3.5 flex gap-2">
        <SkeletonBit className="h-6 w-16 rounded-full" />
        <SkeletonBit className="h-6 w-20 rounded-full" />
      </div>
    </article>
  );
}

function TabletReportSkeleton() {
  return (
    <article className="report-skeleton-card report-skeleton-card--tablet">
      <div className="flex min-w-0 items-start gap-3">
        <SkeletonBit className="size-10 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1 space-y-2 pt-1">
          <SkeletonBit className="h-4 w-3/5 rounded-full" />
          <SkeletonBit className="h-2.5 w-2/5 rounded-full" />
        </div>
        <SkeletonBit className="size-9 shrink-0 rounded-xl" />
      </div>
      <div className="mt-4 space-y-2.5">
        <SkeletonBit className="h-3 w-4/5 rounded-full" />
        <SkeletonBit className="h-3 w-2/3 rounded-full" />
      </div>
      <SkeletonBit className="mt-4 h-9 w-full rounded-xl" />
    </article>
  );
}

function DesktopReportSkeleton() {
  return (
    <article className="report-skeleton-card report-skeleton-card--desktop">
      <div className="flex min-w-0 items-start gap-3">
        <SkeletonBit className="size-11 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBit className="h-4 w-2/3 rounded-full" />
          <SkeletonBit className="h-3 w-1/2 rounded-full" />
        </div>
        <SkeletonBit className="size-9 shrink-0 rounded-xl" />
      </div>
      <div className="mt-5 space-y-2.5">
        <SkeletonBit className="h-3 w-2/3 rounded-full" />
        <SkeletonBit className="h-3 w-1/2 rounded-full" />
      </div>
      <div className="mt-4 flex gap-2">
        <SkeletonBit className="h-7 w-20 rounded-full" />
        <SkeletonBit className="h-7 w-24 rounded-full" />
      </div>
    </article>
  );
}

export function ReportsGridSkeleton() {
  return (
    <div className="report-results-loading" role="status" aria-live="polite" aria-label="Memuat sesi les" aria-busy="true">
      <div className="report-results-skeleton-layout report-results-skeleton-layout--mobile" aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => <MobileReportSkeleton key={index} />)}
      </div>
      <div className="report-results-skeleton-layout report-results-skeleton-layout--tablet" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => <TabletReportSkeleton key={index} />)}
      </div>
      <div className="report-results-skeleton-layout report-results-skeleton-layout--desktop" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => <DesktopReportSkeleton key={index} />)}
      </div>
    </div>
  );
}
