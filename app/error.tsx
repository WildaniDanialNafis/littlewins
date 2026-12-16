"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";

import { ErrorState } from "@/components/ui/error-state";

interface ErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-svh bg-background px-4 py-6 sm:px-6">
      <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center">
        <div className="w-full">
          <ErrorState
            icon={<AlertCircle className="size-5" />}
            title="Halaman gagal dimuat"
            description="Terjadi masalah saat memuat halaman ini. Coba lagi."
            onRetry={reset}
          />
        </div>
      </div>
    </main>
  );
}
