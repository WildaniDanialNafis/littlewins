"use client";

import { Bell, Check, ChevronDown, LogOut, Settings, Sparkles, UserRound } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { roleLabels, type UserRole } from "@/lib/navigation";
import { GuardedLink } from "@/components/admin/guarded-link";
import { useAuth } from "@/components/auth/auth-provider";
import { LittleMascot } from "@/components/ui/little-mascot";

interface AppHeaderProps {
  role: UserRole;
}

const MENU_ITEM_SELECTOR = "a[role='menuitem'],button[role='menuitem']";

export function AppHeader({ role }: AppHeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { logout, user } = useAuth();
  const displayName = user?.name || roleLabels[role];
  const profileWrapRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const notificationWrapRef = useRef<HTMLDivElement>(null);
  const notificationTriggerRef = useRef<HTMLButtonElement>(null);
  const profileMenuId = useId();
  const notificationId = useId();

  useEffect(() => {
    if (!profileOpen && !notificationsOpen) return;

    const onPointer = (event: MouseEvent) => {
      if (!(event.target instanceof Node)) return;
      if (profileOpen && !profileWrapRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
      if (notificationsOpen && !notificationWrapRef.current?.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (profileOpen) {
          setProfileOpen(false);
          requestAnimationFrame(() => profileTriggerRef.current?.focus());
        }
        if (notificationsOpen) {
          setNotificationsOpen(false);
          requestAnimationFrame(() => notificationTriggerRef.current?.focus());
        }
      }
    };

    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [profileOpen, notificationsOpen]);

  useEffect(() => {
    if (!profileOpen) return;
    const menu = document.getElementById(profileMenuId);
    if (!menu) return;
    const items = Array.from(menu.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR));
    requestAnimationFrame(() => items[0]?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (!items.length) return;
      const current = document.activeElement as HTMLElement | null;
      const index = Math.max(0, items.indexOf(current as HTMLElement));
      if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    menu.addEventListener("keydown", onKeyDown);
    return () => menu.removeEventListener("keydown", onKeyDown);
  }, [profileOpen, profileMenuId]);

  const closeProfile = () => {
    setProfileOpen(false);
    requestAnimationFrame(() => profileTriggerRef.current?.focus());
  };

  return (
    <header className="app-header sticky top-0 z-30 shrink-0 border-b border-stone-200/70 bg-white/78 backdrop-blur-2xl">
      <div className="mx-auto flex min-h-[var(--app-header-height)] w-full max-w-[84rem] min-w-0 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-5 lg:px-7">
        <div className="app-header-compact-brand flex min-w-0 items-center gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--lw-sage)] text-[var(--lw-emerald)] ring-1 ring-[var(--lw-sage-strong)] shadow-sm"><LittleMascot className="size-8" /></div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">LittleWins</p>
            <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-muted">{roleLabels[role]}</p>
          </div>
        </div>

        <div className="app-header-desktop-workspace hidden min-w-0 items-center gap-3">
          <div className="grid size-9 place-items-center rounded-xl bg-[var(--lw-sage)] text-[var(--lw-emerald)] ring-1 ring-[var(--lw-sage-strong)]">
            <Sparkles className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{role === "admin" ? "Workspace Admin" : role === "teacher" ? "Workspace Tutor" : "Workspace Siswa"}</p>
            <p className="truncate text-xs text-muted">Ruang kerja terstruktur untuk aktivitas belajar harian.</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div ref={notificationWrapRef} className="relative">
            <button
              ref={notificationTriggerRef}
              type="button"
              onClick={() => {
                setNotificationsOpen((value) => !value);
                setProfileOpen(false);
              }}
              className="relative grid size-10 shrink-0 place-items-center rounded-xl text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10"
              aria-label="Notifikasi"
              aria-expanded={notificationsOpen}
              aria-haspopup="dialog"
              aria-controls={notificationId}
            >
              <Bell className="size-4" />
            </button>
            {notificationsOpen ? (
              <section id={notificationId} role="dialog" aria-label="Notifikasi" className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl shadow-stone-300/30">
                <div className="flex items-start justify-between gap-3 border-b border-stone-100 px-4 py-3">
                  <div>
                    <h2 className="text-sm font-bold">Notifikasi</h2>
                    <p className="mt-0.5 text-xs text-muted">Pembaruan penting untuk akunmu.</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-100"><Check className="size-3" />Up to date</span>
                </div>
                <div className="px-4 py-6 text-center">
                  <div className="mx-auto grid size-11 place-items-center rounded-2xl bg-stone-50 text-stone-400 ring-1 ring-stone-100"><Bell className="size-4" /></div>
                  <p className="mt-3 text-sm font-semibold">Belum ada notifikasi baru</p>
                  <p className="mt-1 text-xs leading-5 text-muted">Semua pembaruan akan muncul di sini ketika tersedia.</p>
                </div>
              </section>
            ) : null}
          </div>

          <div ref={profileWrapRef} className="relative">
            <button
              ref={profileTriggerRef}
              type="button"
              onClick={() => {
                setProfileOpen((value) => !value);
                setNotificationsOpen(false);
              }}
              className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl p-1 transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10"
              aria-label={`Menu profil ${displayName}`}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              aria-controls={profileMenuId}
            >
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">{displayName}</p>
                <p className="text-[11px] text-muted">{roleLabels[role]}</p>
              </div>
              <div className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-xs font-bold text-emerald-700 ring-1 ring-emerald-100">
                {displayName.split(" ").map((name) => name[0]).slice(0, 2).join("")}
              </div>
              <ChevronDown className={`hidden size-4 text-muted transition-transform sm:block ${profileOpen ? "rotate-180" : ""}`} />
            </button>

            {profileOpen ? (
              <div id={profileMenuId} role="menu" className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-64 overflow-hidden rounded-2xl border border-stone-200 bg-white p-1.5 shadow-2xl shadow-stone-300/30">
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-semibold">{displayName}</p>
                  <p className="text-xs text-muted">{roleLabels[role]}</p>
                </div>
                <div className="my-1 border-t border-stone-100" />
                <GuardedLink href={`/${role}/profile`} role="menuitem" onClick={closeProfile} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-stone-600 hover:bg-stone-50 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"><UserRound className="size-4 text-stone-400" />Profil</GuardedLink>
                <GuardedLink href={`/settings?role=${role}`} role="menuitem" onClick={closeProfile} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-stone-600 hover:bg-stone-50 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"><Settings className="size-4 text-stone-400" />Pengaturan</GuardedLink>
                <div className="my-1.5 border-t border-stone-100" />
                <button type="button" role="menuitem" className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200" onClick={() => { closeProfile(); void logout(); }}><LogOut className="size-4" />Keluar</button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
