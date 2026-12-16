import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { shouldReusePreparedFixture } from "./test-runner-contracts.mjs";

const root = process.cwd();
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const dbState = resolve(root, ".wrangler/state/v3/d1");
const fixtureDir = resolve(root, ".wrangler/littlewins-fixture-parts");
const marker = resolve(root, ".wrangler/littlewins-test-fixture-ready");

function run(args) {
  return execFileSync(npx, args, { cwd: root, stdio: "inherit", windowsHide: true });
}

function executeFile(file) {
  run(["wrangler", "d1", "execute", "littlewins-db", "--local", `--file=${file}`]);
}

function requireText(file) {
  try {
    return readFileSync(file, "utf8");
  } catch {
    throw new Error(`FIXTURE_SOURCE_READ_FAILED:${file}`);
  }
}

function buildPart(name, sql) {
  const file = resolve(fixtureDir, name);
  writeFileSync(file, `${sql.trim()}\n`);
  return file;
}

export function isDbReady() {
  return existsSync(dbState);
}

export function prepareDb({ reset = false } = {}) {
  if (shouldReusePreparedFixture({
    reset,
    readyFlag: process.env.LITTLEWINS_TEST_DB_READY,
    databaseExists: isDbReady(),
    markerExists: existsSync(marker),
  })) {
    console.log("[DB-TEST] Shared local D1 fixture already prepared; skipping reset/seed.");
    return;
  }

  if (reset) {
    if (process.env.LITTLEWINS_SHARED_FIXTURE === '1') {
      throw new Error('FIXTURE_RESET_REQUIRES_EXCLUSIVE_PREPARE_PHASE');
    }
    rmSync(resolve(root, ".wrangler"), { recursive: true, force: true });
  }
  if (!reset && isDbReady() && existsSync(marker)) {
    console.log("[DB-TEST] Reusing prepared local D1 fixture.");
    return;
  }

  mkdirSync(fixtureDir, { recursive: true });

  // Consolidated fixture SQL sources are executed as bounded parts, keeping each D1 execution comfortably below SQLite/D1 request-size limits.
  // The photo fixtures are already authored as multiple <100 KB statements,
  // but combining all of them into one file exceeds the CLI statement limit.
  executeFile(resolve(root, "db/schema.sql"));
  executeFile(buildPart("01-seed.sql", requireText(resolve(root, "db/seed.sql"))));

  const photoDir = resolve(root, "db/seed-photos");
  const photoFiles = [];
  const photoNames = existsSync(photoDir)
    ? readdirSync(photoDir).filter((n) => /^\d+\.sql$/.test(n)).sort((a, b) => Number(a.split(".")[0]) - Number(b.split(".")[0]))
    : [];
  for (const name of photoNames) {
    photoFiles.push(buildPart(`photo-${name}`, requireText(resolve(photoDir, name))));
  }

  for (const file of photoFiles) executeFile(file);

  writeFileSync(marker, new Date().toISOString());
}

if (import.meta.url === `file://${process.argv[1]}`) {
  prepareDb({ reset: process.argv.includes("--reset") });
}
