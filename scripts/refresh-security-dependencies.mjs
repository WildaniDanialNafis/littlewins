import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const packagePath = path.join(root, "package.json");
const lockPath = path.join(root, "package-lock.json");
const MIN_NODE_MAJOR = 24;
const BRACES_GUARD_ALIAS = "npm:@dieub/braces-depth-guard@3.0.3-pn.3";
const TERSER_SECURITY_PIN = "5.51.4";
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const wranglerTarget = "wrangler@4.174.0";
// OpenNext Cloudflare 1.21.1 requires Next.js 16.5.2 or newer and
// Wrangler 4.160.1 or newer. Keep the adapter, framework, CLI, and lint plugin
// pinned as one reviewed compatibility set; do not work around peer checks.
const runtimeTargets = Object.freeze([
  "next@16.5.2",
  "@opennextjs/cloudflare@1.21.1",
]);
const nextLintPluginTarget = "@next/eslint-plugin-next@16.5.2";
const lintToolTargets = Object.freeze([
  "eslint@10.17.0",
  "@eslint/js@10.0.1",
  "typescript-eslint@8.76.0",
]);

const nodeMajor = Number(process.versions.node.split(".")[0]);
if (!Number.isInteger(nodeMajor) || nodeMajor < MIN_NODE_MAJOR) {
  console.error(`[littlewins] SECURITY REFRESH BLOCKED — Node.js >= ${MIN_NODE_MAJOR} is required; found ${process.version}.`);
  process.exit(2);
}
if (!fs.existsSync(packagePath) || !fs.existsSync(lockPath)) {
  console.error("[littlewins] SECURITY REFRESH BLOCKED — package.json and package-lock.json must both exist.");
  process.exit(2);
}
const npmVersionResult = spawnSync(npm, ["--version"], { cwd: root, encoding: "utf8", env: process.env, windowsHide: true });
const actualNpmVersion = npmVersionResult.status === 0 ? npmVersionResult.stdout.trim() : "unavailable";
const packageManagerVersion = (() => {
  try { return JSON.parse(fs.readFileSync(packagePath, "utf8")).packageManager?.replace(/^npm@/, "") ?? ""; }
  catch { return ""; }
})();
if (!packageManagerVersion || actualNpmVersion !== packageManagerVersion) {
  console.error(`[littlewins] SECURITY REFRESH BLOCKED — npm@${packageManagerVersion || "<missing>"} is required; found npm@${actualNpmVersion}.`);
  process.exit(2);
}

const originalPackage = fs.readFileSync(packagePath);
const originalLock = fs.readFileSync(lockPath);
function run(args, label, { allowNonZero = false } = {}) {
  console.log(`\n[littlewins] ${label}: npm ${args.join(" ")}`);
  const result = spawnSync(npm, args, {
    cwd: root,
    env: process.env,
    stdio: "inherit",
    shell: false,
    windowsHide: true,
  });
  if (result.error) throw new Error(`${label}_SPAWN_FAILED:${result.error.message}`);
  const code = result.status ?? 1;
  if (code !== 0 && !allowNonZero) throw new Error(`${label}_FAILED:exit=${code}`);
  return code;
}

let dependencyInstallCompleted = false;
try {
  // The upstream braces package has no patched release for GHSA-vfj7-8cjw-p6xm.
  // Pin the downstream depth-guard derivative only for this transitive dependency,
  // then let npm generate the lockfile and integrity metadata. Do not hand-edit
  // package-lock.json and never use --force.
  const manifest = JSON.parse(fs.readFileSync(packagePath, "utf8"));
  manifest.overrides = { ...(manifest.overrides ?? {}), braces: BRACES_GUARD_ALIAS, terser: TERSER_SECURITY_PIN };
  // npm 11 only permits lifecycle scripts for explicitly reviewed package versions.
  // Keep this allowlist exact and aligned with the resolved Wrangler toolchain.
  manifest.allowScripts = { "esbuild@0.25.4": true, "esbuild@0.28.2": true, "workerd@1.20261210.1": true };
  fs.writeFileSync(packagePath, `${JSON.stringify(manifest, null, 2)}\n`);
  // The selected OpenNext release requires Wrangler >=4.160.1. Upgrade
  // Wrangler first so npm resolves the adapter against a compatible CLI.
  run(["install", "--save-dev", "--save-exact", wranglerTarget], "WRANGLER_PEER_PREREQUISITE_UPDATE");
  run(["install", "--save-exact", ...runtimeTargets], "SECURE_RUNTIME_DEPENDENCY_UPDATE");
  run(["install", "--save-dev", "--save-exact", nextLintPluginTarget], "SECURE_NEXT_LINT_PLUGIN_UPDATE");
  run(["install", "--save-dev", "--save-exact", ...lintToolTargets], "SECURE_LINT_TOOLCHAIN_UPDATE");
  dependencyInstallCompleted = true;
  // npm audit fix can exit non-zero when an upstream advisory has no safe fix.
  // Continue to the final audit so the operator gets a complete report while
  // preserving npm's generated manifest/lock pair; the final gate remains strict.
  run(["audit", "fix"], "NON_BREAKING_TRANSITIVE_REMEDIATION", { allowNonZero: true });
  run(["run", "test:security:braces-guard"], "BRACES_DEPTH_GUARD_REGRESSION_TEST");
  run(["run", "deps:security:verify"], "DEPENDENCY_LOCK_CONTRACT");
  run(["audit", "--audit-level=low"], "FULL_DEPENDENCY_SECURITY_GATE");
  console.log("\n[littlewins] SECURITY DEPENDENCY REFRESH: PASS — the manifest/lockfile pair is npm-generated, the braces nesting guard passed, and the full audit found no advisories at low severity or above.");
} catch (error) {
  // If npm failed during direct dependency resolution, restore the original pair
  // so a partially-written manifest/lockfile mismatch is not left behind. If the
  // install completed and only a later audit failed, preserve npm's valid lockfile
  // for diagnosis and manual remediation instead of rolling back security fixes.
  const packageNow = fs.existsSync(packagePath) ? fs.readFileSync(packagePath) : Buffer.alloc(0);
  const lockNow = fs.existsSync(lockPath) ? fs.readFileSync(lockPath) : Buffer.alloc(0);
  if (!dependencyInstallCompleted && (!lockNow.equals(originalLock) || !packageNow.equals(originalPackage))) {
    fs.writeFileSync(packagePath, originalPackage);
    fs.writeFileSync(lockPath, originalLock);
    console.error("[littlewins] Restored the previous manifest/lockfile pair because npm did not finish dependency resolution.");
  }
  console.error(`[littlewins] SECURITY DEPENDENCY REFRESH: BLOCKED — ${error instanceof Error ? error.message : String(error)}`);
  console.error("[littlewins] No --force upgrade was attempted. Review `npm audit` paths; release must remain blocked while any advisories remain.");
  process.exit(1);
}
