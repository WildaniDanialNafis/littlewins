import fs from "node:fs";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const seed = fs.readFileSync(`${root}/db/seed.sql`, "utf8");

if (!seed.includes("ON CONFLICT(username) DO UPDATE")) throw new Error("DEMO_USER_SEED_NOT_UPSERT");
if (!seed.includes("INSERT OR IGNORE INTO classes")) throw new Error("CLASS_SEED_NOT_IDEMPOTENT");
if (!seed.includes("INSERT OR IGNORE INTO programs")) throw new Error("PROGRAM_SEED_NOT_IDEMPOTENT");
if (!seed.includes("WHERE NOT EXISTS (")) throw new Error("DEMO_REPORT_SEED_NOT_IDEMPOTENT");

execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", [
  "wrangler", "d1", "execute", "littlewins-db", "--local", "--file=db/seed.sql"
], { cwd: root, stdio: "ignore" });

const output = execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", [
  "wrangler", "d1", "execute", "littlewins-db", "--local",
  "--command=SELECT COUNT(*) AS c FROM users WHERE username IN ('wildani','laila','azka'); SELECT COUNT(*) AS c FROM classes; SELECT COUNT(*) AS c FROM programs;"
], { cwd: root, encoding: "utf8" });

if (!output.includes("3") || !output.includes("13") || !output.includes("21")) {
  throw new Error("LOCAL_SEED_IDEMPOTENCY_COUNTS_FAILED");
}

console.log("[littlewins] Local seed idempotency audit: PASS");
