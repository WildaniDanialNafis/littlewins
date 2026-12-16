import { spawnSync } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const commands = [
  ["run", "test:frontend:integration"],
  ["run", "test:frontend:experience"],
  ["run", "test:frontend:tables"],
  ["run", "test:frontend:hydration"],
];
for (const args of commands) {
  const result = spawnSync(npm, args, { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log("[littlewins] frontend fast audit suite: PASS");
