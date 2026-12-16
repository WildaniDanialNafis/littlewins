import { AppShell } from "@/components/layout/app-shell";
import { RoleDashboard } from "@/components/role/role-dashboard";

export default function TeacherDashboardPage() {
  return (
    <AppShell role="teacher">
      <RoleDashboard role="teacher" />
    </AppShell>
  );
}
