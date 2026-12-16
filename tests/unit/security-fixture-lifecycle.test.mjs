import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
const plan = readFileSync("scripts/test-plan.mjs", "utf8");
const preparedScript = packageJson.scripts["test:security:prepared"];

test("full-suite security job uses prepared D1 and never resets the shared database", () => {
  assert.match(plan, /job\('security',[\s\S]*?\['npm','run','test:security:prepared'\]/);
  assert.match(preparedScript, /assert-prepared-local-d1\.mjs/);
  assert.doesNotMatch(preparedScript, /test-db-fixture\.mjs\s+--reset|db:local:reset/);
});

test("standalone security script retains its explicit fresh-fixture behavior", () => {
  assert.match(packageJson.scripts["test:security"], /test-db-fixture\.mjs --reset/);
});

test("prepared fixture assertion checks shared-ready flags and canonical local D1 marker", () => {
  const source = readFileSync("scripts/assert-prepared-local-d1.mjs", "utf8");
  assert.match(source, /LITTLEWINS_TEST_DB_READY/);
  assert.match(source, /LITTLEWINS_SHARED_FIXTURE/);
  assert.match(source, /littlewins-test-fixture-ready/);
  assert.match(source, /state\/v3\/d1/);
});
