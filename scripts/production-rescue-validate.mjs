import fs from "node:fs";
import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const config = "wrangler.production.toml";
const database = "littlewins-db";
const expectedDatabaseId = "02825d94-337c-41a0-8091-9a278f4ea3c2";

function fail(message) {
  throw new Error(message);
}

const configPath = resolve(root, config);
if (!fs.existsSync(configPath)) fail(`Missing production config: ${config}`);
const configText = fs.readFileSync(configPath, "utf8");
const name = configText.match(/database_name\s*=\s*"([^"]+)"/)?.[1];
const id = configText.match(/database_id\s*=\s*"([^"]+)"/)?.[1];
if (name !== database) fail(`PRODUCTION_DATABASE_NAME_MISMATCH:${name || "missing"}`);
if (id !== expectedDatabaseId) fail(`PRODUCTION_DATABASE_ID_MISMATCH:${id || "missing"} expected ${expectedDatabaseId}`);

for (const file of ["db/schema.sql", "db/seed.sql"]) {
  const path = resolve(root, file);
  if (!fs.existsSync(path) || fs.statSync(path).size === 0) fail(`Missing/empty ${file}`);
}

const photoDir = resolve(root, "db/seed-photos");
if (!fs.existsSync(photoDir) || !fs.statSync(photoDir).isDirectory()) fail("Missing db/seed-photos");
const files = readdirSync(photoDir)
  .filter((name) => /^\d+\.sql$/.test(name))
  .sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10));
if (files.length !== 7) fail(`Expected 7 rescue photo batches, found ${files.length}`);

let maxStatement = 0;
for (const file of files) {
  const path = join(photoDir, file);
  const sql = fs.readFileSync(path, "utf8");
  if (!sql.includes("INSERT INTO report_photos")) fail(`Invalid photo batch: ${file}`);
  for (const statement of sql.split(";").map((x) => x.trim()).filter(Boolean)) {
    const bytes = Buffer.byteLength(statement, "utf8");
    maxStatement = Math.max(maxStatement, bytes);
    if (bytes > 90_000) fail(`SQL statement exceeds 90 KB safety threshold: ${file} (${bytes} bytes)`);
  }
}

console.log(`[littlewins] Rescue validation: PASS`);
console.log(`[littlewins] Target: ${database} (${expectedDatabaseId})`);
console.log(`[littlewins] Photo batches: ${files.length}`);
console.log(`[littlewins] Max photo SQL statement: ${maxStatement} bytes`);
