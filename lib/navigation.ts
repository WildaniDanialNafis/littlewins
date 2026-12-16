import type { ComponentType } from "react";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  Users,
  BookMarked,
} from "lucide-react";

export type UserRole = "admin" | "teacher" | "student";

export interface NavigationItem {
  label: string;
  href: string;
  icon: ComponentType<{
    className?: string;
  }>;
}

export const roleLabels: Record<UserRole, string> = {
  admin: "Administrator",
  teacher: "Tutor",
  student: "Siswa",
};

export const roleNavigation: Record<UserRole, NavigationItem[]> = {
  admin: [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Sesi Les",
      href: "/admin/reports",
      icon: BookOpen,
    },
    {
      label: "Tutor",
      href: "/admin/teachers",
      icon: Users,
    },
    {
      label: "Siswa",
      href: "/admin/students",
      icon: GraduationCap,
    },
    {
      label: "Kelas",
      href: "/admin/classes",
      icon: CalendarDays,
    },
    {
      label: "Mata Les",
      href: "/admin/programs",
      icon: BookMarked,
    },
  ],

  teacher: [
    {
      label: "Dashboard",
      href: "/teacher/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Sesi Les Saya",
      href: "/teacher/reports",
      icon: BookOpen,
    },
  ],

  student: [
    {
      label: "Dashboard",
      href: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Riwayat Les",
      href: "/student/reports",
      icon: BookOpen,
    },
  ],
};
