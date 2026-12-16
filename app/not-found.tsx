import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LittleMascot } from "@/components/ui/little-mascot";

export default function NotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-8 sm:px-6">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto grid size-20 place-items-center rounded-[1.5rem] bg-[var(--lw-sage)] p-2 ring-1 ring-[var(--lw-sage-strong)] shadow-sm">
          <LittleMascot className="size-full" />
        </div>
        <div className="mx-auto mt-3 grid size-8 place-items-center rounded-xl bg-surface-muted text-muted">
          <FileQuestion className="size-4" />
        </div>

        <p className="mt-5 text-sm font-medium text-primary">404</p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Halaman tidak ditemukan
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">
          Halaman yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>

        <div className="mt-6">
          <Link href="/">
            <Button>
              <ArrowLeft className="mr-2 size-4" />
              Kembali ke awal
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
