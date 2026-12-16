"use client";

import { FileWarning } from "lucide-react";

import { ErrorState } from "@/components/ui/error-state";

interface ErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function Error({ reset }: ErrorProps) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center">
      <div className="w-full">
        <ErrorState
          icon={<FileWarning className="size-5" />}
          title="Sesi Les tidak dapat dimuat"
          description="Terjadi masalah saat memuat daftar laporan."
          onRetry={reset}
        />
      </div>
    </div>
  );
}
