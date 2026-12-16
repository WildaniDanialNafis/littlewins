import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const config = "wrangler.production.toml";
const database = "littlewins-db";
const expectedDatabaseId = "02825d94-337c-41a0-8091-9a278f4ea3c2";
const commandTimeoutMs = 5 * 60 * 1000;
const queryTimeoutMs = 90_000;
const maxRetries = 5;
const retryBaseMs = 700;
const safetyThresholdBytes = 90_000;
const protectedName = /^(sqlite_|_cf_|d1_)/i;
const reservedTables = new Set(["_cf_KV"]);

function sleep(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function fail(message, cause) { throw new Error(message, cause ? { cause } : undefined); }

function wranglerBinary() {
  const local = resolve(root, "node_modules", ".bin", process.platform === "win32" ? "wrangler.cmd" : "wrangler");
  return fs.existsSync(local) ? local : null;
}
const wrangler = wranglerBinary();
if (!wrangler) fail("Local Wrangler binary not found. Run npm install first.");

function run(args, { capture = false, timeout = commandTimeoutMs } = {}) {
  try {
    const result = execFileSync(wrangler, args, {
      cwd: root,
      encoding: "utf8",
      stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
      maxBuffer: 32 * 1024 * 1024,
      timeout,
    });
    return String(result ?? "");
  } catch (error) {
    const detail = [error?.stdout, error?.stderr].filter(Boolean).join("\n").trim();
    const message = `Command failed: ${wrangler} ${args.join(" ")}${detail ? `\n${detail}` : ""}`;
    const enriched = new Error(message, { cause: error });
    enriched.code = error?.code;
    enriched.stdout = error?.stdout;
    enriched.stderr = error?.stderr;
    throw enriched;
  }
}

function parseJson(output, label) {
  const text = String(output ?? "").trim();
  const candidates = [text];
  const starts = [...text.matchAll(/[{[]/g)].map((m) => m.index).filter((v) => Number.isInteger(v));
  for (const start of starts.slice(0, 6)) candidates.push(text.slice(start));
  for (const candidate of candidates) {
    try { return JSON.parse(candidate); } catch {}
  }
  fail(`${label}: invalid JSON output`);
}

function rowsFromPayload(payload) {
  const items = Array.isArray(payload) ? payload : [payload];
  return items.flatMap((item) => {
    if (Array.isArray(item?.results)) return item.results;
    if (Array.isArray(item?.result?.results)) return item.result.results;
    return [];
  });
}

function isTransientCloudflareError(error) {
  const text = [error?.message, error?.stdout, error?.stderr].filter(Boolean).join(" ");
  return /(?:\b7500\b|internal error|temporarily unavailable|overloaded|timeout|timed out)/i.test(text);
}

function remote(args, { capture = false, timeout = commandTimeoutMs, retries = maxRetries } = {}) {
  const full = ["d1", "execute", database, "--remote", "--yes", "--config", config, ...args];
  let last;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try { return run(full, { capture, timeout }); }
    catch (error) {
      last = error;
      if (attempt >= retries || !isTransientCloudflareError(error)) throw error;
      const delay = retryBaseMs * (2 ** attempt);
      console.warn(`[littlewins] Cloudflare transient error; retry ${attempt + 1}/${retries} in ${delay}ms...`);
      sleep(delay);
    }
  }
  throw last;
}

function remoteJson(sql, label, retries = maxRetries) {
  return parseJson(remote(["--command", sql, "--json"], { capture: true, timeout: queryTimeoutMs, retries }), label);
}

function quoteIdentifier(value) { return `"${String(value).replaceAll('"', '""')}"`; }
function assertTarget() {
  const configPath = resolve(root, config);
  if (!fs.existsSync(configPath)) fail(`Missing production config: ${config}`);
  const text = fs.readFileSync(configPath, "utf8");
  const name = text.match(/database_name\s*=\s*"([^"]+)"/)?.[1];
  const id = text.match(/database_id\s*=\s*"([^"]+)"/)?.[1];
  if (name !== database) fail(`PRODUCTION_DATABASE_NAME_MISMATCH:${name || "missing"}`);
  if (id !== expectedDatabaseId) fail(`PRODUCTION_DATABASE_ID_MISMATCH:${id || "missing"} expected ${expectedDatabaseId}`);
}

function getDatabaseInfo() {
  const payload = parseJson(run(["d1", "info", database, "--config", config, "--json"], { capture: true, timeout: queryTimeoutMs }), "D1 info");
  const result = payload?.result ?? payload;
  const id = result?.database_id ?? result?.databaseId;
  if (id && id !== expectedDatabaseId) fail(`REMOTE_DATABASE_ID_MISMATCH:${id} expected ${expectedDatabaseId}`);
  return result;
}

function getTimeTravelBookmark() {
  const payload = parseJson(run(["d1", "time-travel", "info", database, "--config", config, "--json"], { capture: true, timeout: queryTimeoutMs }), "Time Travel");
  return payload?.result?.bookmark ?? payload?.bookmark;
}

function assertSeedFiles() {
  for (const file of ["db/schema.sql", "db/seed.sql"]) {
    const path = resolve(root, file);
    if (!fs.existsSync(path) || fs.statSync(path).size === 0) fail(`Missing/empty ${file}`);
  }
  const photoDir = resolve(root, "db/seed-photos");
  if (!fs.existsSync(photoDir) || !fs.statSync(photoDir).isDirectory()) fail("Missing db/seed-photos directory");
  const files = readdirSync(photoDir).filter((name) => /^\d+\.sql$/.test(name)).sort((a, b) => Number.parseInt(a) - Number.parseInt(b));
  if (files.length !== 7) fail(`Unexpected rescue photo batch count: ${files.length}, expected 7`);
  let maxStatement = 0;
  for (const file of files) {
    const sql = fs.readFileSync(join(photoDir, file), "utf8");
    if (!sql.includes("INSERT INTO report_photos")) fail(`Invalid rescue photo batch: ${file}`);
    for (const statement of sql.split(";").map((v) => v.trim()).filter(Boolean)) {
      maxStatement = Math.max(maxStatement, Buffer.byteLength(statement, "utf8"));
    }
  }
  if (maxStatement >= safetyThresholdBytes) fail(`Photo SQL statement exceeds safety threshold: ${maxStatement}`);
  return { files, maxStatement };
}

function discoverObjects() {
  const simple = `SELECT type, name, tbl_name FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name;`;
  let rows;
  try {
    rows = rowsFromPayload(remoteJson(simple, "Production schema discovery"));
  } catch (error) {
    if (!isTransientCloudflareError(error)) throw error;
    const fallback = `SELECT type, name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name;`;
    rows = rowsFromPayload(remoteJson(fallback, "Production schema discovery fallback"));
  }
  return rows.filter((row) => row?.name && !protectedName.test(String(row.name)) && !reservedTables.has(String(row.name)));
}

function discoverVirtualTables(names) {
  if (!names.length) return new Set();
  const escaped = names.map(quoteIdentifier).join(",");
  const sql = `SELECT name, sql FROM sqlite_schema WHERE type='table' AND name IN (${escaped});`;
  try {
    const rows = rowsFromPayload(remoteJson(sql, "Virtual table discovery"));
    return new Set(rows.filter((r) => /^\s*CREATE\s+VIRTUAL\s+TABLE/i.test(String(r.sql ?? ""))).map((r) => String(r.name)));
  } catch (error) {
    // Fallback: known FTS5 shadow-table naming is handled after ordinary drops.
    console.warn(`[littlewins] Virtual-table metadata query failed; continuing with conservative table cleanup: ${error.message.split("\n")[0]}`);
    return new Set();
  }
}

function discoverDependencies(tableNames) {
  if (!tableNames.length) return null;
  const escaped = tableNames.map(quoteIdentifier).join(",");
  const sql = `SELECT m.name AS child, fk."table" AS parent FROM sqlite_schema AS m, pragma_foreign_key_list(m.name) AS fk WHERE m.type='table' AND m.name IN (${escaped}) AND fk."table" IS NOT NULL;`;
  try { return rowsFromPayload(remoteJson(sql, "Foreign-key discovery")); }
  catch (error) {
    console.warn(`[littlewins] Foreign-key metadata unavailable; switching to adaptive DROP ordering: ${error.message.split("\n")[0]}`);
    return null;
  }
}

function adaptiveDropTables(tableNames) {
  let remaining = [...tableNames];
  const maxPasses = Math.max(3, remaining.length + 2);
  for (let pass = 1; pass <= maxPasses && remaining.length; pass += 1) {
    let progress = 0;
    const deferred = [];
    for (const name of remaining) {
      try {
        remote(["--command", `DROP TABLE IF EXISTS ${quoteIdentifier(name)};`]);
        progress += 1;
      } catch (error) {
        const text = [error?.message, error?.stdout, error?.stderr].filter(Boolean).join(" ");
        if (/FOREIGN KEY constraint failed|SQLITE_CONSTRAINT/i.test(text)) deferred.push(name);
        else throw error;
      }
    }
    remaining = deferred;
    if (remaining.length && progress === 0) fail(`PRODUCTION_RESET_TABLE_DROP_STALLED:${remaining.join(",")}`);
    if (remaining.length) console.log(`[littlewins] Adaptive DROP pass ${pass}: dropped ${progress}, deferred ${remaining.length}.`);
  }
  if (remaining.length) fail(`PRODUCTION_RESET_TABLE_DROP_INCOMPLETE:${remaining.join(",")}`);
}

function buildChildFirstOrder(tableNames, dependencies) {
  const set = new Set(tableNames);
  const parentByChild = new Map(tableNames.map((name) => [name, []]));
  const remainingChildren = new Map(tableNames.map((name) => [name, 0]));
  for (const dep of dependencies) {
    const child = String(dep.child || "");
    const parent = String(dep.parent || "");
    if (!set.has(child) || !set.has(parent) || child === parent) continue;
    parentByChild.get(child).push(parent);
    remainingChildren.set(parent, (remainingChildren.get(parent) ?? 0) + 1);
  }
  const queue = tableNames.filter((name) => (remainingChildren.get(name) ?? 0) === 0);
  const ordered = [];
  while (queue.length) {
    const child = queue.shift();
    ordered.push(child);
    for (const parent of parentByChild.get(child) ?? []) {
      const next = (remainingChildren.get(parent) ?? 0) - 1;
      remainingChildren.set(parent, next);
      if (next === 0) queue.push(parent);
    }
  }
  // If the graph has cycles, table drop cannot be made safely from metadata alone.
  // Break remaining cycles only when they are empty, otherwise abort before mutation.
  if (ordered.length !== tableNames.length) {
    fail(`PRODUCTION_RESET_FK_CYCLE:${tableNames.filter((n) => !ordered.includes(n)).join(",")}`);
  }
  return ordered;
}

function statementBatches(statements) {
  const batches = [];
  let current = [];
  let bytes = 0;
  for (const statement of statements) {
    const add = Buffer.byteLength(statement, "utf8") + (current.length ? 1 : 0);
    if (current.length && bytes + add >= safetyThresholdBytes) {
      batches.push(current.join("\n")); current = []; bytes = 0;
    }
    current.push(statement); bytes += Buffer.byteLength(statement, "utf8") + (current.length > 1 ? 1 : 0);
  }
  if (current.length) batches.push(current.join("\n"));
  return batches;
}

function executeStatements(statements, kind) {
  for (const batch of statementBatches(statements)) {
    const size = Buffer.byteLength(batch, "utf8");
    if (size >= safetyThresholdBytes) fail(`RESET_${kind.toUpperCase()}_SQL_TOO_LARGE:${size}`);
    remote(["--command", batch], { timeout: commandTimeoutMs });
  }
}

assertTarget();
const { files: photoFiles, maxStatement } = assertSeedFiles();
const databaseInfo = getDatabaseInfo();
console.log(`[littlewins] PRODUCTION RESCUE RESET target: ${database}`);
console.log(`[littlewins] Target database ID: ${expectedDatabaseId}`);
console.log(`[littlewins] Validated rescue photo batches: ${photoFiles.length}; max statement: ${maxStatement} bytes`);

const bookmark = getTimeTravelBookmark();
if (!bookmark) fail("TIME_TRAVEL_BOOKMARK_UNAVAILABLE: aborting destructive reset.");
const manifestPath = resolve(root, `production-rescue-recovery-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(manifestPath, `${JSON.stringify({ database, database_id: expectedDatabaseId, captured_at: new Date().toISOString(), time_travel_bookmark: bookmark, database_info: databaseInfo }, null, 2)}\n`);
console.log(`[littlewins] Recovery bookmark: ${bookmark}`);
console.log(`[littlewins] Recovery manifest: ${manifestPath}`);

let objects = discoverObjects();
console.log(`[littlewins] Discovered objects: ${objects.length}`);

// Phase 1: remove triggers and views first. They can reference any table.
executeStatements(objects.filter((o) => o.type === "trigger").map((o) => `DROP TRIGGER IF EXISTS ${quoteIdentifier(o.name)};`), "triggers");
executeStatements(objects.filter((o) => o.type === "view").map((o) => `DROP VIEW IF EXISTS ${quoteIdentifier(o.name)};`), "views");

// Phase 2: remove virtual tables before their FTS5 shadow tables.
objects = discoverObjects();
const candidateTables = objects.filter((o) => o.type === "table").map((o) => String(o.name));
const virtualTables = discoverVirtualTables(candidateTables);
executeStatements([...virtualTables].map((name) => `DROP TABLE IF EXISTS ${quoteIdentifier(name)};`), "virtual");

// Phase 3: remove explicit indexes after their tables/triggers are detached.
objects = discoverObjects();
executeStatements(objects.filter((o) => o.type === "index" && o.name && !/^sqlite_autoindex_/i.test(String(o.name))).map((o) => `DROP INDEX IF EXISTS ${quoteIdentifier(o.name)};`), "indexes");

// Phase 4: ordinary tables, in child-first FK order.
objects = discoverObjects();
const tables = objects.filter((o) => o.type === "table").map((o) => String(o.name));
const dependencies = discoverDependencies(tables);
if (dependencies) {
  const childFirst = buildChildFirstOrder(tables, dependencies);
  console.log(`[littlewins] Dependency-safe table drop order resolved: ${childFirst.length} tables.`);
  try {
    executeStatements(childFirst.map((name) => `DROP TABLE IF EXISTS ${quoteIdentifier(name)};`), "tables");
  } catch (error) {
    console.warn(`[littlewins] Planned table drop encountered a constraint; switching to adaptive DROP: ${error.message.split("\n")[0]}`);
    adaptiveDropTables(tables);
  }
} else {
  adaptiveDropTables(tables);
}

// Final cleanup pass for FTS5 shadow tables or any DDL residue.
const residual = discoverObjects();
const residualTables = residual.filter((o) => o.type === "table").map((o) => String(o.name));
if (residualTables.length) {
  console.log(`[littlewins] Cleaning ${residualTables.length} residual table object(s)...`);
  adaptiveDropTables(residualTables);
}

console.log("[littlewins] Applying canonical v65 schema...");
remote(["--file=db/schema.sql"], { timeout: commandTimeoutMs });
console.log("[littlewins] Applying rescue seed...");
remote(["--file=db/seed.sql"], { timeout: commandTimeoutMs });
for (const file of photoFiles) {
  console.log(`[littlewins] Applying rescue photo batch ${file}...`);
  remote(["--file", join("db/seed-photos", file)], { timeout: commandTimeoutMs });
}

const verificationSql = `SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM classes) AS classes, (SELECT COUNT(*) FROM programs) AS programs, (SELECT COUNT(*) FROM reports) AS reports, (SELECT COUNT(*) FROM report_materials) AS materials, (SELECT COUNT(*) FROM report_activities) AS activities, (SELECT COUNT(*) FROM report_photos) AS photos;`;
let verified = false;
let row;
for (let attempt = 0; attempt < 4 && !verified; attempt += 1) {
  try {
    row = rowsFromPayload(remoteJson(verificationSql, "Production verification", 2))[0];
    if (row) verified = true;
  } catch (error) {
    if (attempt === 3) throw error;
    sleep(700 * (attempt + 1));
  }
}
if (!row) fail(`PRODUCTION_RESCUE_VERIFY_UNREADABLE: no result row. Restore bookmark ${bookmark}`);
const expected = { users: 3, classes: 13, programs: 21, reports: 7, materials: 14, activities: 17, photos: 7 };
const actual = Object.fromEntries(Object.keys(expected).map((key) => [key, Number(row[key])]));
for (const [key, value] of Object.entries(expected)) if (!Number.isFinite(actual[key]) || actual[key] !== value) fail(`PRODUCTION_RESCUE_VERIFY_MISMATCH:${key}=${actual[key]} expected ${value}. Restore bookmark ${bookmark}`);
console.log(`[littlewins] Verified counts: ${JSON.stringify(actual)}`);

const schemaSql = `SELECT type, name, tbl_name FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' AND name NOT LIKE 'd1_%' AND name NOT LIKE '_cf_%' ORDER BY type, name;`;
const schemaRows = rowsFromPayload(remoteJson(schemaSql, "Final schema verification"));
const expectedTables = new Set(["users", "classes", "programs", "reports", "report_materials", "report_activities", "report_photos", "auth_rate_limits"]);
const tableNames = schemaRows.filter((r) => r.type === "table").map((r) => String(r.name));
const virtualCandidates = discoverVirtualTables(tableNames);
const allowedIndexes = 15;
const indexRows = schemaRows.filter((r) => r.type === "index");
const triggerRows = schemaRows.filter((r) => r.type === "trigger");
const unexpectedTables = tableNames.filter((n) => !expectedTables.has(n));
if (unexpectedTables.length || virtualCandidates.size || indexRows.length < allowedIndexes || triggerRows.length !== 4) fail(`PRODUCTION_RESCUE_SCHEMA_MISMATCH:unexpectedTables=${unexpectedTables.join(",")};virtual=${[...virtualCandidates].join(",")};indexes=${indexRows.length};triggers=${triggerRows.length}. Restore bookmark ${bookmark}`);

const integritySql = `SELECT (SELECT COUNT(*) FROM pragma_foreign_key_check) AS foreign_key_violations, (SELECT COUNT(*) FROM reports r JOIN users s ON s.id=r.student_id WHERE s.role <> 'student') AS invalid_student_roles, (SELECT COUNT(*) FROM reports r JOIN users t ON t.id=r.teacher_id WHERE t.role <> 'teacher') AS invalid_teacher_roles, (SELECT COALESCE(MAX(length(photo)),0) FROM report_photos) AS max_photo_chars;`;
const integrityRow = rowsFromPayload(remoteJson(integritySql, "Final integrity verification"))[0];
if (!integrityRow || Number(integrityRow.foreign_key_violations) !== 0 || Number(integrityRow.invalid_student_roles) !== 0 || Number(integrityRow.invalid_teacher_roles) !== 0) fail(`PRODUCTION_RESCUE_INTEGRITY_MISMATCH:${JSON.stringify(integrityRow)}. Restore bookmark ${bookmark}`);
console.log(`[littlewins] Schema/integrity verification: PASS (${schemaRows.length} application objects)`);
console.log(`[littlewins] PRODUCTION RESCUE RESET: PASS`);
console.log(`[littlewins] Recovery bookmark: ${bookmark}`);
console.log(`[littlewins] Recovery manifest: ${manifestPath}`);
