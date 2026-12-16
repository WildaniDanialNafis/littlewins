export type AuthRole = "admin" | "teacher" | "student";

export interface AuthUser {
  id: number;
  username: string;
  name: string;
  role: AuthRole;
  entityId: number;
}

// Kept as a migration-safe compatibility surface. Identity is never persisted
// client-side anymore; the HttpOnly server session is the only authority.
export function getClientSession(): AuthUser | null {
  return null;
}

export function setClientSession(_user: AuthUser): void {
  void _user;
  if (typeof window !== "undefined") window.localStorage.removeItem("littlewins-auth");
}

export function clearClientSession(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem("littlewins-auth");
}

export const authAccounts = {
  admin: { username: "wildani", label: "Wildani Danial Nafis", route: "/admin/dashboard" },
  teacher: { username: "laila", label: "Laila Hafidzah", route: "/teacher/dashboard" },
  student: { username: "azka", label: "Azka Ghifari Hidayat", route: "/student/dashboard" },
} as const;
