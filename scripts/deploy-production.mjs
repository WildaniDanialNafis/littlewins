import { spawnSync } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const result = spawnSync(npm, ["run", "production:final-deploy"], { stdio: "inherit", shell: false });
process.exit(result.status ?? 1);
