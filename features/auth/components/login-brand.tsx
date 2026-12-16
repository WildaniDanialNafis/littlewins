import Link from "next/link";
import { Sparkles } from "lucide-react";
import { APP_NAME, APP_SUBTITLE } from "../data/login-data";
import { LittleMascot } from "@/components/ui/little-mascot";

export function LoginBrand({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className={["group flex w-fit items-center gap-3", dark ? "text-white" : "text-stone-950"].join(" ")} aria-label={`${APP_NAME} home`}>
      <div className={["relative grid h-11 w-11 shrink-0 place-items-center rounded-[1rem] transition duration-200", dark ? "bg-emerald-500/10 ring-1 ring-emerald-300/15 group-hover:bg-emerald-500/15" : "bg-[var(--lw-sage)] ring-1 ring-[var(--lw-sage-strong)] group-hover:bg-[#dff0e6]"].join(" ")}>
        <LittleMascot className="size-10" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className={["text-sm font-bold tracking-tight", dark ? "text-white" : "text-[var(--lw-emerald-dark)]"].join(" ")}>{APP_NAME}</p>
          <Sparkles className={dark ? "size-3 text-amber-300/80" : "size-3 text-[var(--lw-gold)]"} />
        </div>
        <p className={["mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em]", dark ? "text-stone-500" : "text-stone-400"].join(" ")}>{APP_SUBTITLE}</p>
      </div>
    </Link>
  );
}
