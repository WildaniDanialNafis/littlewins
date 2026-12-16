import { readFileSync } from "node:fs";

const loginHook = readFileSync("features/auth/hooks/use-login.ts", "utf8");
const loginForm = readFileSync("features/auth/components/login-form.tsx", "utf8");
const prepareDev = readFileSync("scripts/prepare-dev.mjs", "utf8");
if (loginHook.includes("typeof window !== \"undefined\"") || loginHook.includes("window.navigator.onLine")) {
  throw new Error("LOGIN_HYDRATION_WINDOW_BRANCH");
}
if (!prepareDev.includes(".next/dev")) throw new Error("DEV_CACHE_CLEANUP_MISSING");
if (!loginForm.includes('type="button"') || !loginForm.includes('aria-label')) throw new Error("LOGIN_PASSWORD_TOGGLE_CONTRACT_MISSING");
console.log("[littlewins] Frontend hydration audit: PASS");
