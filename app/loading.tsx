import { LoadingState } from "@/components/ui/loading-state";

export default function Loading() {
  return (
    <main className="app-loading-page min-h-svh bg-background px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-7xl">
        <LoadingState rows={5} />
      </div>
    </main>
  );
}
