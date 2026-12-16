export const DEV_PASSWORD = "password";
export const DEV_DEMO_PASSWORD = DEV_PASSWORD;
export const DEV_PASSWORD_PEPPER = "littlewins-local-password-pepper-change-before-production";
export const DEV_PASSWORD_HASH = "pbkdf2-sha256-v1$100000$00112233445566778899aabbccddeeff$8dba2f07a325ceedd0e3916c1e1d3f68d9e60e52509d649dd927beaeede44cb3";

// Canonical development fixture contract. Keep username->role for seed/audit callers
// and expose role->username separately so role-based tests cannot accidentally send
// an undefined username to /api/auth/login.
export const DEV_DEMO_USERS = Object.freeze({
  wildani: "admin",
  laila: "teacher",
  azka: "student",
});

export const DEV_DEMO_USERS_BY_ROLE = Object.freeze({
  admin: "wildani",
  teacher: "laila",
  student: "azka",
});

export const getDevUsername = (role) => {
  const username = DEV_DEMO_USERS_BY_ROLE[role];
  if (!username) throw new Error(`DEV_DEMO_ROLE_INVALID:${String(role)}`);
  return username;
};

export const DEV_DEMO_ROLES = Object.freeze(Object.keys(DEV_DEMO_USERS_BY_ROLE));

for (const [username, role] of Object.entries(DEV_DEMO_USERS)) {
  if (DEV_DEMO_USERS_BY_ROLE[role] !== username) {
    throw new Error(`DEV_DEMO_AUTH_CONFIG_MISMATCH:${role}:${username}`);
  }
}
if (!Number.isInteger(DEV_DEMO_ROLES.length) || DEV_DEMO_ROLES.length !== 3) {
  throw new Error("DEV_DEMO_AUTH_CONFIG_INCOMPLETE");
}
