import { AppShell } from "@/components/layout/app-shell";
import { ProfilePage } from "@/components/profile/profile-page";

export default function AdminProfilePage() {
  return (
    <AppShell role="admin">
      <ProfilePage role="admin" />
    </AppShell>
  );
}
