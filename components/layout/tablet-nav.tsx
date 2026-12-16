"use client";

import { Settings, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";

import { GuardedLink } from "@/components/admin/guarded-link";
import { cn } from "@/lib/utils";
import { roleNavigation, type UserRole } from "@/lib/navigation";

interface TabletNavProps {
  role: UserRole;
}

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function TabletNav({ role }: TabletNavProps) {
  const pathname = usePathname();
  const items = [
    ...roleNavigation[role],
    { label: "Profil", href: `/${role}/profile`, icon: UserRound },
    { label: "Pengaturan", href: `/settings?role=${role}`, icon: Settings },
  ];

  return (
    <nav className="tablet-nav" aria-label="Navigasi tablet">
      <div className="tablet-nav-scroll">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActivePath(pathname, item.href.split("?")[0]);

          return (
            <GuardedLink
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "tablet-nav-item",
                active ? "tablet-nav-item-active" : "",
              )}
            >
              <span aria-hidden="true"><Icon className="size-4 shrink-0" /></span>
              <span>{item.label}</span>
            </GuardedLink>
          );
        })}
      </div>
    </nav>
  );
}
