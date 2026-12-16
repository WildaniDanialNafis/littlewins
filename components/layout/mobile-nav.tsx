"use client";

import { Menu, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { roleNavigation, type UserRole, type NavigationItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { GuardedLink } from "@/components/admin/guarded-link";
import { MobileMenu } from "./mobile-menu";

interface MobileNavProps { role: UserRole }

function isActivePath(pathname: string, href: string) { return pathname === href || pathname.startsWith(`${href}/`); }

function getPrimaryNavigation(role: UserRole): NavigationItem[] {
  const source = roleNavigation[role];
  if (role === "admin") return [source[0], source[1], source[3]].filter(Boolean);
  return [source[0], source[1]].filter(Boolean);
}

export function MobileNav({ role }: MobileNavProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const primaryNavigation = useMemo(() => getPrimaryNavigation(role), [role]);
  const canUseProfileSlot = role !== "admin";
  const items = primaryNavigation.length < 3 && canUseProfileSlot
    ? [...primaryNavigation, { label: "Profil", href: `/${role}/profile`, icon: UserRound }]
    : primaryNavigation;

  return (
    <>
      <nav aria-label="Navigasi mobile" className="mobile-bottom-nav mobile-bottom-nav--mobile">
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-1 px-2 py-1.5 sm:gap-1.5 sm:px-3">
          {items.slice(0, 3).map((item) => {
            const Icon = item.icon;
            const active = isActivePath(pathname, item.href);
            return <GuardedLink key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-[1.05rem] text-[10px] sm:text-[11px] font-bold transition", active ? "bg-[var(--lw-sage)] text-[var(--lw-emerald-dark)] ring-1 ring-[var(--lw-sage-strong)]" : "text-stone-400 hover:bg-stone-50 hover:text-stone-700")}><span className={cn("grid size-7 place-items-center rounded-xl", active ? "bg-[var(--lw-paper)] text-[var(--lw-emerald)] shadow-sm ring-1 ring-[var(--lw-sage-strong)]" : "text-stone-400")}><Icon className="size-[17px]" /></span><span className="max-w-[4.5rem] truncate">{item.label}</span></GuardedLink>;
          })}
          <button ref={menuTriggerRef} type="button" aria-label="Buka menu lainnya" onClick={() => setMenuOpen(true)} className={cn("flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-[1.05rem] text-[10px] sm:text-[11px] font-bold transition", menuOpen ? "bg-[var(--lw-sage)] text-[var(--lw-emerald-dark)] ring-1 ring-[var(--lw-sage-strong)]" : "text-stone-400 hover:bg-stone-50 hover:text-stone-700")} aria-expanded={menuOpen} aria-haspopup="dialog" aria-controls="mobile-navigation-menu"><span className={cn("grid size-7 place-items-center rounded-xl", menuOpen ? "bg-[var(--lw-paper)] text-[var(--lw-emerald)] shadow-sm ring-1 ring-[var(--lw-sage-strong)]" : "text-stone-400")}><Menu className="size-[18px]" /></span><span>Lainnya</span></button>
        </div>
      </nav>
      <MobileMenu role={role} open={menuOpen} onClose={() => setMenuOpen(false)} triggerRef={menuTriggerRef} />
    </>
  );
}
