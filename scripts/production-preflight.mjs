import { spawnSync } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const steps = [
  ["run", "ensure:deps"],
  ["run", "deps:security:verify"],
  ["run", "lint"],
  ["run", "typecheck"],
  ["run", "test:frontend:fast"],
  ["run", "test:dev-auth-contract"],
  ["run", "test:schema"],
  ["run", "test:db:plans"],
  ["run", "test:backend:static"],
  ["run", "auth:crypto-self-test"],
  ["run", "auth:contract-test"],
];
for (const args of steps) {
  const result = spawnSync(npm, args, { stdio: "inherit", env: process.env });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const backend = spawnSync(npm, ["run", "test:backend"], {
  stdio: "inherit",
  env: { ...process.env, LITTLEWINS_SKIP_SMOKE_BUILD: "1" },
});
if (backend.status !== 0) process.exit(backend.status ?? 1);
// Do all local-only release checks before requiring Cloudflare credentials, so
// a missing token never hides lint/type/test failures. Audit development and
// production dependencies; --omit=dev would miss vulnerable build/test tooling.
const audit = spawnSync(npm, ["run", "audit:security"], {
  stdio: "inherit",
  env: process.env,
  shell: false,
});
if (audit.error) throw audit.error;
if (audit.status !== 0) process.exit(audit.status ?? 1);

// Remote reads are deliberately last; absence of auth is a hard failure, never
// an implicit skip and never a reason to run deployment or mutate production.
const remote = spawnSync(npm, ["run", "verify:production"], {
  stdio: "inherit",
  env: process.env,
  shell: false,
});
if (remote.error) throw remote.error;
if (remote.status !== 0) process.exit(remote.status ?? 1);
console.log("[littlewins] production preflight: PASS — local gates and authenticated read-only production verification passed.");
