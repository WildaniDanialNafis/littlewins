export function getRoleHome(role: "admin" | "teacher" | "student") {
  if (role === "admin") return "/admin/dashboard";
  if (role === "teacher") return "/teacher/dashboard";
  return "/student/dashboard";
}

export function getSafeRedirect(
  value: string | null,
  role: "admin" | "teacher" | "student",
) {
  const fallback = getRoleHome(role);

  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  const allowedPrefix = role === "teacher" ? "/teacher/" : `/${role}/`;
  return value === allowedPrefix.slice(0, -1) || value.startsWith(allowedPrefix)
    ? value
    : fallback;
}

export function validateLoginForm({
  username,
  password,
}: {
  username: string;
  password: string;
}) {
  const normalizedUsername = username.trim().toLowerCase();

  if (!normalizedUsername) {
    return { username: null, error: "Masukkan username terlebih dahulu." };
  }

  if (!password) {
    return { username: null, error: "Masukkan password terlebih dahulu." };
  }

  return { username: normalizedUsername, error: null };
}
