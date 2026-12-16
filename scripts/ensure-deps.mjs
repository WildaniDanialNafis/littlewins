import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

const required = [
  "node_modules/.bin/eslint",
  "node_modules/.bin/tsc",
  "node_modules/.bin/next",
  "node_modules/.bin/wrangler",
  "node_modules/.bin/opennextjs-cloudflare",
];

if (required.every(existsSync)) {
  console.log("[littlewins] Dependencies: PASS");
  process.exit(0);
}

console.log("[littlewins] Dependencies missing; running npm ci...");
const result = spawnSync(process.platform === "win32" ? "npm.cmd" : "npm", ["ci"], { stdio: "inherit" });
if (result.status !== 0) process.exit(result.status ?? 1);
console.log("[littlewins] Dependencies: PASS");
