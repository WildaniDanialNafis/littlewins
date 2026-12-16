import { AppShell } from "@/components/layout/app-shell";
import { ProfilePage } from "@/components/profile/profile-page";

export default function TeacherProfilePage() {
  return (
    <AppShell role="teacher">
      <ProfilePage role="teacher" />
    </AppShell>
  );
}
