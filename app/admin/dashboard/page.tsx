import { AppShell } from "@/components/layout/app-shell";
import { RoleDashboard } from "@/components/role/role-dashboard";

export default function AdminDashboardPage() {
  return (
    <AppShell role="admin">
      <RoleDashboard role="admin" />
    </AppShell>
  );
}
