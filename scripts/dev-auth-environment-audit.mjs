import fs from "node:fs";
import { DEV_PASSWORD_PEPPER, DEV_PASSWORD_HASH } from "./dev-auth-config.mjs";

const root = process.cwd();
const seed = fs.readFileSync(`${root}/db/seed.sql`, "utf8");
if (!seed.includes(DEV_PASSWORD_HASH)) throw new Error("SEED_HASH_MISMATCH");
const scripts = ["scripts/smoke-backend.mjs", "scripts/backend-e2e-test.mjs"];
for (const file of scripts) {
  const source = fs.readFileSync(`${root}/${file}`, "utf8");
  if (!source.includes("DEV_PASSWORD_PEPPER")) throw new Error(`AUTH_ENV_NOT_SHARED:${file}`);
  if (source.includes("littlewins-local-smoke-password-pepper") || source.includes("littlewins-e2e-pepper")) throw new Error(`AUTH_ENV_OVERRIDE_LEGACY:${file}`);
}
if (DEV_PASSWORD_PEPPER !== "littlewins-local-password-pepper-change-before-production") throw new Error("DEV_PEPPER_UNEXPECTED");
console.log("[littlewins] Dev auth environment consistency audit: PASS");
