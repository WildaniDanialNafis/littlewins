import { execFileSync } from "node:child_process";

const args = [
  "wrangler", "d1", "execute", "littlewins-db", "--local",
  "--command=SELECT username, password_hash, role, is_active FROM users WHERE username IN ('wildani','laila','azka') ORDER BY username;"
];

const output = execFileSync("npx", args, { encoding: "utf8" });
for (const username of ["wildani", "laila", "azka"]) {
  if (!output.includes(username)) throw new Error(`LOCAL_AUTH_USER_MISSING:${username}`);
}
if (!output.includes("wildani") || !output.includes("laila") || !output.includes("azka")) {
  throw new Error("LOCAL_AUTH_SEED_BROKEN");
}
console.log("[littlewins] local auth seed contract: PASS");
