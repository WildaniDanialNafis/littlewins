import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const audit = fs.readFileSync(join(root, "scripts/cloudflare-runtime-compatibility-audit.mjs"), "utf8");
const preview = fs.readFileSync(join(root, "scripts/cloudflare-preview-smoke.mjs"), "utf8");
const plan = fs.readFileSync(join(root, "scripts/test-plan.mjs"), "utf8");
const manifest = JSON.parse(fs.readFileSync(join(root, "package.json"), "utf8"));

test("OpenNext runtime gate pins the patched Next.js and compatible Cloudflare adapter", () => {
  assert.match(audit, /next", "dependencies", "16\.5\.2/);
  assert.match(audit, /@opennextjs\/cloudflare.*1\.21\.1/);
  assert.match(audit, /LOCAL_PREVIEW_DB_MUST_BE_LOCAL_ONLY/);
  assert.match(manifest.scripts.preview, /cloudflare-runtime-compatibility-audit/);
  assert.match(manifest.scripts.deploy, /cloudflare-runtime-compatibility-audit/);
});

test("Cloudflare preview smoke is a release test and probes public, login, and D1 health routes", () => {
  assert.match(manifest.scripts["test:cloudflare-preview"], /cloudflare-preview-smoke/);
  assert.match(plan, /Cloudflare production build \+ preview smoke.*npm','run','test:cloudflare-preview/s);
  assert.match(preview, /\["\/", "\/login", "\/api\/health"\]/);
  assert.match(preview, /PREVIEW_HTTP_5XX/);
  assert.match(preview, /PREVIEW_D1_HEALTH_NOT_OK/);
});

function makeRuntimeFixture(nextVersion) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "littlewins-runtime-compat-"));
  const fixtureManifest = {
    dependencies: { next: nextVersion, "@opennextjs/cloudflare": "1.21.1" },
    devDependencies: { "@next/eslint-plugin-next": "16.5.2", wrangler: "4.174.0" },
  };
  const packages = {
    "": { dependencies: fixtureManifest.dependencies, devDependencies: fixtureManifest.devDependencies },
    "node_modules/next": { version: nextVersion },
    "node_modules/@opennextjs/cloudflare": { version: "1.21.1" },
    "node_modules/@next/eslint-plugin-next": { version: "16.5.2" },
    "node_modules/wrangler": { version: "4.174.0" },
  };
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(fixtureManifest));
  fs.writeFileSync(path.join(dir, "package-lock.json"), JSON.stringify({ lockfileVersion: 3, packages }));
  fs.writeFileSync(path.join(dir, "wrangler.toml"), 'name = "littlewins-preview-test"\n[[d1_databases]]\nbinding = "DB"\ndatabase_name = "littlewins-db"\ndatabase_id = "LOCAL_ONLY"\n');
  for (const [name, version] of [["next", nextVersion], ["@opennextjs/cloudflare", "1.21.1"], ["@next/eslint-plugin-next", "16.5.2"], ["wrangler", "4.174.0"]]) {
    const file = path.join(dir, "node_modules", name, "package.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ name, version }));
  }
  return dir;
}

test("runtime compatibility gate accepts secure adapter-compatible pins", () => {
  const fixture = makeRuntimeFixture("16.5.2");
  try {
    const result = spawnSync(process.execPath, [join(root, "scripts/cloudflare-runtime-compatibility-audit.mjs")], { cwd: fixture, encoding: "utf8" });
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
    assert.match(result.stdout, /Cloudflare runtime compatibility: PASS/);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});

test("runtime compatibility gate rejects an unpatched Next.js version before preview/deploy", () => {
  const fixture = makeRuntimeFixture("16.5.1");
  try {
    const result = spawnSync(process.execPath, [join(root, "scripts/cloudflare-runtime-compatibility-audit.mjs")], { cwd: fixture, encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /CLOUDFLARE RUNTIME COMPATIBILITY: BLOCKED/);
    assert.match(result.stderr, /manifest next=16\\.5\\.1; expected 16\\.5\\.2/);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});
