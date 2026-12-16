"use client";

import { useEffect } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LittleMascot } from "@/components/ui/little-mascot";

interface GlobalErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="id">
      <body>
        <main className="flex min-h-svh items-center justify-center bg-background px-4 py-8">
          <div className="w-full max-w-md text-center">
            <div className="mx-auto grid size-20 place-items-center rounded-[1.5rem] bg-[var(--lw-sage)] p-2 ring-1 ring-[var(--lw-sage-strong)] shadow-sm">
              <LittleMascot className="size-full" />
            </div>
            <div className="mx-auto mt-3 grid size-8 place-items-center rounded-xl bg-danger-background text-danger">
              <AlertCircle className="size-4" />
            </div>

            <h1 className="mt-5 text-2xl font-semibold tracking-tight">
              Terjadi kesalahan
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted">
              Aplikasi mengalami masalah yang tidak terduga. Coba muat ulang
              halaman.
            </p>

            <div className="mt-6">
              <Button onClick={reset}>
                <RotateCcw className="mr-2 size-4" />
                Coba lagi
              </Button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
