import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  EXPECTED_PRODUCTION_MIGRATIONS,
  classifyProductionMigrationStatus,
  verifyProductionMigrationInventory,
} from "../../scripts/production-migration-gate.mjs";

const completePendingOutput = `\nMigrations to be applied:\n${EXPECTED_PRODUCTION_MIGRATIONS.map((name) => `│ ${name} │`).join("\n")}\n`;

test("production migration gate accepts an empty pending-migration list", () => {
  assert.equal(classifyProductionMigrationStatus("✅ No migrations to apply!").state, "clean");
});

test("production migration gate only recognizes the exact complete legacy baseline as untracked", () => {
  const result = classifyProductionMigrationStatus(completePendingOutput, { historyState: "absent" });
  assert.equal(result.state, "untracked-final-snapshot");
  assert.equal(result.historyState, "absent");
  assert.deepEqual(result.pending, [...EXPECTED_PRODUCTION_MIGRATIONS].sort());
});

test("production migration gate rejects an untracked baseline when the history table is populated or unknown", () => {
  assert.throws(() => classifyProductionMigrationStatus(completePendingOutput, { historyState: "nonempty" }), /PRODUCTION_MIGRATION_HISTORY_NOT_EMPTY_OR_UNKNOWN/);
  assert.throws(() => classifyProductionMigrationStatus(completePendingOutput), /PRODUCTION_MIGRATION_HISTORY_NOT_EMPTY_OR_UNKNOWN/);
});

test("production migration gate fails closed for a partially pending ledger", () => {
  assert.throws(
    () => classifyProductionMigrationStatus(`Migrations to be applied:\n│ ${EXPECTED_PRODUCTION_MIGRATIONS.at(-1)} │`),
    /PRODUCTION_MIGRATION_LEDGER_PARTIAL/,
  );
});

test("production migration gate fails closed for unknown Wrangler output", () => {
  assert.throws(() => classifyProductionMigrationStatus("Error listing migrations"), /PRODUCTION_MIGRATION_STATUS_UNRECOGNIZED/);
});

test("production migration inventory rejects an added or removed migration until reviewed", () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "littlewins-migration-gate-"));
  const dir = path.join(temp, "migrations-production");
  fs.mkdirSync(dir);
  try {
    for (const migration of EXPECTED_PRODUCTION_MIGRATIONS) fs.writeFileSync(path.join(dir, migration), "-- fixture\n");
    assert.equal(verifyProductionMigrationInventory(temp).length, EXPECTED_PRODUCTION_MIGRATIONS.length);
    fs.writeFileSync(path.join(dir, "0014_unreviewed.sql"), "-- fixture\n");
    assert.throws(() => verifyProductionMigrationInventory(temp), /PRODUCTION_MIGRATION_BASELINE_CHANGED_REQUIRES_REVIEW/);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
