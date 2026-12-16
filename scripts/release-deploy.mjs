import { spawnSync } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";

function run(args, env = process.env) {
  const result = spawnSync(npm, args, {
    cwd: process.cwd(),
    stdio: "inherit",
    shell: false,
    env,
  });
  if (result.error) throw result.error;
  if ((result.status ?? 1) !== 0) process.exit(result.status ?? 1);
}

console.log("[littlewins] RELEASE PIPELINE");
console.log("[littlewins] 1/3 Full 54-job test suite");
run(["run", "release:test"]);

console.log("[littlewins] 2/3 Production preflight + immutable DB verification");
run(["run", "production:preflight"]);

console.log("[littlewins] 3/3 Production deploy + post-deploy smoke");
run(["run", "production:final-deploy"], {
  ...process.env,
  LITTLEWINS_SKIP_PREDEPLOY_PREFLIGHT: "1",
});
