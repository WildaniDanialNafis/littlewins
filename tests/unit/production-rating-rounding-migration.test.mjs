import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("tracked correction migration forces floating-point division before rounding", () => {
  const sql = fs.readFileSync(path.join(root, "migrations-production/0013_correct_activity_average_rating_rounding.sql"), "utf8");
  assert.match(sql, /ROUND\(\s*1\.0\s*\*/i);
  assert.match(sql, /UPDATE\s+report_activities/i);
  assert.match(sql, /rating_understanding\s+IS\s+NOT\s+NULL/i);
  assert.match(sql, /UPDATE\s+report_materials/i);
  assert.match(sql, /a\.id\s*=\s*report_materials\.activity_id/i);
  assert.doesNotMatch(sql, /UPDATE\s+d1_migrations/i);
});

test("integer division demonstrates why the correction migration is needed", () => {
  const sum = 18;
  const count = 4;
  assert.equal(Math.round(sum / count), 5);
  assert.equal(Math.round(Math.trunc(sum / count)), 4);
});
