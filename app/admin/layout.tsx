import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SimulationProvider } from "@/components/simulation/simulation-provider";
import { UnsavedChangesProvider } from "@/components/admin/use-unsaved-changes";
import type { AuthRole } from "@/lib/auth";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard role={"admin" as AuthRole}>
      <SimulationProvider>
        <UnsavedChangesProvider>{children}</UnsavedChangesProvider>
      </SimulationProvider>
    </AuthGuard>
  );
}
