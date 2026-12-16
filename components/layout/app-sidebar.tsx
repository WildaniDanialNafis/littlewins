"use client";

import { usePathname } from "next/navigation";
import { roleLabels, roleNavigation, type UserRole } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { GuardedLink } from "@/components/admin/guarded-link";
import { useAuth } from "@/components/auth/auth-provider";
import { Settings, UserRound, Sparkles } from "lucide-react";
import { LittleMascot } from "@/components/ui/little-mascot";

interface AppSidebarProps {
  role: UserRole;
}

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar({ role }: AppSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const displayName = user?.name || roleLabels[role];
  const navigation = roleNavigation[role];

  return (
    <aside
      aria-label="Navigasi utama"
      className="app-sidebar app-sidebar--desktop fixed inset-y-0 left-0 z-40 w-[var(--app-sidebar-width)] shrink-0"
    >
      <div className="flex h-full min-h-0 flex-col">
        <div className="shrink-0 px-4 pb-3 pt-5">
          <GuardedLink
            href={`/${role}/dashboard`}
            className="group flex items-center gap-3 rounded-2xl p-2.5 transition-colors duration-150 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10"
          >
            <div className="relative grid size-12 shrink-0 place-items-center rounded-[1.1rem] bg-[var(--lw-sage)] ring-1 ring-[var(--lw-sage-strong)] shadow-[0_12px_24px_-16px_rgba(46,139,104,.3)] transition-transform duration-150 group-hover:-translate-y-0.5">
              <LittleMascot className="size-11" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-[var(--lw-emerald-dark)]">LittleWins</p>
              <div className="mt-0.5 flex items-center gap-1.5"><Sparkles className="size-3 text-[var(--lw-gold)]" /><p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {roleLabels[role]}
              </p></div>
            </div>
          </GuardedLink>
        </div>

        <div className="px-5">
          <div className="h-px bg-stone-200/70" />
        </div>

        <div className="shrink-0 px-5 pt-5">
          <p className="px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Ruang belajar
          </p>
        </div>

        <nav className="app-sidebar-nav min-h-0 flex-1 overflow-y-auto px-4 py-3" aria-label="Navigasi workspace">
          <div className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item.href);

              return (
                <GuardedLink
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex min-h-12 items-center gap-3 rounded-[1.1rem] px-3 text-sm font-semibold transition-all duration-150",
                    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10",
                    active
                      ? "bg-[var(--lw-sage)] text-[var(--lw-emerald-dark)] ring-1 ring-[var(--lw-sage-strong)] shadow-[0_10px_22px_-16px_rgba(46,139,104,.3)]"
                      : "text-stone-500 hover:bg-stone-50 hover:text-stone-900",
                  )}
                >
                  {active ? (
                    <span aria-hidden="true" className="absolute inset-y-2.5 left-1 w-1 rounded-full bg-emerald-600" />
                  ) : null}
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-xl transition-colors",
                      active
                        ? "bg-[var(--lw-paper)] text-[var(--lw-emerald)] shadow-sm ring-1 ring-[var(--lw-sage-strong)]"
                        : "text-stone-400 group-hover:bg-white group-hover:text-stone-700",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 truncate">{item.label}</span>
                </GuardedLink>
              );
            })}
          </div>

          <div className="my-4 border-t border-stone-100" />

          <div className="space-y-1">
            <GuardedLink
              href={`/${role}/profile`}
              aria-current={isActivePath(pathname, `/${role}/profile`) ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10",
                isActivePath(pathname, `/${role}/profile`)
                  ? "bg-stone-100 text-stone-900 ring-1 ring-stone-200/80"
                  : "text-stone-500 hover:bg-stone-50 hover:text-stone-900",
              )}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-xl text-stone-400">
                <UserRound className="size-4" />
              </span>
              <span className="truncate">Profil</span>
            </GuardedLink>

            <GuardedLink
              href={`/settings?role=${role}`}
              aria-current={pathname === "/settings" ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10",
                pathname === "/settings"
                  ? "bg-stone-100 text-stone-900 ring-1 ring-stone-200/80"
                  : "text-stone-500 hover:bg-stone-50 hover:text-stone-900",
              )}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-xl text-stone-400">
                <Settings className="size-4" />
              </span>
              <span className="truncate">Pengaturan</span>
            </GuardedLink>
          </div>
        </nav>

        <div className="shrink-0 border-t border-stone-200/70 p-4 pt-3">
          <div className="rounded-[1.35rem] border border-[var(--lw-sage-strong)] bg-gradient-to-br from-[var(--lw-sage)] via-[var(--lw-paper)] to-white p-3.5 shadow-[0_14px_30px_-26px_rgba(46,139,104,.3)]">
            <div className="flex items-center gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lw-paper)] text-xs font-bold text-[var(--lw-emerald)] shadow-sm ring-1 ring-[var(--lw-sage-strong)]">
                {displayName
                  .split(" ")
                  .map((name) => name[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{displayName}</p>
                <p className="truncate text-xs text-muted">{roleLabels[role]}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
