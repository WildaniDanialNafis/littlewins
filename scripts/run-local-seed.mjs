import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const outDir = resolve(root, ".wrangler");
const output = join(outDir, "littlewins-local-fixture.sql");

function seedFiles() {
  return [
    resolve(root, "db/seed.sql"),
    resolve(root, "db/seed-activity-assessments.sql"),
    ...readdirSync(resolve(root, "db/seed-photos"))
      .filter((name) => /^\d+\.sql$/.test(name))
      .sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10))
      .map((name) => join(root, "db/seed-photos", name)),
  ];
}

const files = seedFiles();
const consolidatedSql = `${files.map((file) => readFileSync(file, "utf8").trim()).filter(Boolean).join("\n\n")}\n`;

mkdirSync(outDir, { recursive: true });
writeFileSync(output, consolidatedSql);
console.log(`[DB-TEST] Consolidated fixture SQL written: ${output}`);

const command = process.platform === "win32" ? "npx.cmd" : "npx";
for (const file of files) {
  console.log(`[DB-TEST] Applying bounded seed part: ${file}`);
  execFileSync(command, [
    "wrangler",
    "d1",
    "execute",
    "littlewins-db",
    "--local",
    `--file=${file}`,
  ], { cwd: root, stdio: "inherit" });
}

console.log("[DB-TEST] Local fixture applied to littlewins-db successfully.");
console.log(output);
