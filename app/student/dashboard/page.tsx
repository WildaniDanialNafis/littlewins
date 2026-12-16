import { AppShell } from "@/components/layout/app-shell";
import { RoleDashboard } from "@/components/role/role-dashboard";

export default function StudentDashboardPage() {
  return (
    <AppShell role="student">
      <RoleDashboard role="student" />
    </AppShell>
  );
}
