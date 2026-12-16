import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

if (process.env.LITTLEWINS_CI_REUSE_BUILD === "1" && existsSync(".next/BUILD_ID")) {
  console.log("[BUILD] Reusing existing production build.");
  process.exit(0);
}
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const result = spawnSync(npm, ["run", "build"], { stdio: "inherit", env: process.env });
process.exit(result.status ?? 1);
