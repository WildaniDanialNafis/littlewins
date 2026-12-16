import type { ReactNode } from "react";
import { AppHeader } from "./app-header";
import { AppSidebar } from "./app-sidebar";
import { MobileNav } from "./mobile-nav";
import { TabletNav } from "./tablet-nav";
import type { UserRole } from "@/lib/navigation";

interface AppShellProps {
  children: ReactNode;
  role: UserRole;
}

export function AppShell({ children, role }: AppShellProps) {
  return (
    <div className="app-shell min-h-svh">
      <a className="skip-link" href="#main-content">Lewati ke konten utama</a>
      <AppSidebar role={role} />
      <div className="app-content min-w-0">
        <AppHeader role={role} />
        <TabletNav role={role} />
        <main
          id="main-content"
          tabIndex={-1}
          className="app-main app-main--device page-enter min-w-0"
        >
          <div className="mx-auto w-full max-w-[84rem] min-w-0">{children}</div>
        </main>
      </div>
      <MobileNav role={role} />
    </div>
  );
}
