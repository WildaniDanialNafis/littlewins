import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SimulationProvider } from "@/components/simulation/simulation-provider";
import { UnsavedChangesProvider } from "@/components/admin/use-unsaved-changes";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard role="student">
      <SimulationProvider>
        <UnsavedChangesProvider>{children}</UnsavedChangesProvider>
      </SimulationProvider>
    </AuthGuard>
  );
}
