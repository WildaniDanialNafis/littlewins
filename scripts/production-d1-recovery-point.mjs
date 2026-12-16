import fs from "node:fs";
import os from "node:os";
import path from "node:path";

function abort(code, detail = "") {
  const suffix = detail ? `:${String(detail).replace(/[\r\n]+/g, " ").slice(0, 700)}` : "";
  throw new Error(`${code}${suffix}`);
}

function stripAnsiSgrSequences(value) {
  const input = String(value ?? "");
  let plain = "";

  // Strip terminal SGR color/style sequences without a control-character regex,
  // keeping this production helper compatible with the repository's ESLint rules.
  for (let index = 0; index < input.length; index += 1) {
    if (input.charCodeAt(index) === 0x1b && input[index + 1] === "[") {
      let end = index + 2;
      while (end < input.length) {
        const code = input.charCodeAt(end);
        if (code >= 0x40 && code <= 0x7e) break;
        end += 1;
      }
      if (end < input.length && input[end] === "m") {
        index = end;
        continue;
      }
    }
    plain += input[index];
  }

  return plain;
}

function parseCurrentBookmark(output) {
  const plain = stripAnsiSgrSequences(output);
  const match = plain.match(/current\s+bookmark\s+is\s*[:=]?\s*["'`]?([A-Za-z0-9_-]{20,})/i);
  return match?.[1] ?? null;
}

/**
 * Records a Cloudflare-managed D1 Time Travel recovery point before production
 * writes. This is deliberately not described as a portable SQL dump: D1 export
 * refuses databases containing FTS5 virtual tables, while Time Travel works at
 * the database level. The operation fails closed if the bookmark cannot be
 * retrieved and persisted.
 */
export function captureProductionD1RecoveryPoint({
  runWrangler,
  databaseName,
  configFile,
  artifactPrefix,
  backupDir = process.env.LITTLEWINS_PRODUCTION_BACKUP_DIR || path.join(os.homedir(), ".local", "share", "littlewins", "production-backups"),
  label = "production D1",
  now = () => new Date(),
}) {
  if (typeof runWrangler !== "function") abort("PRODUCTION_D1_RECOVERY_POINT_RUNNER_MISSING");
  if (!databaseName || !configFile || !artifactPrefix) abort("PRODUCTION_D1_RECOVERY_POINT_ARGUMENTS_MISSING");

  const output = runWrangler(
    ["d1", "time-travel", "info", databaseName, "--config", configFile],
    `${label} Time Travel recovery point`,
  );
  const bookmark = parseCurrentBookmark(output);
  if (!bookmark) abort("PRODUCTION_D1_TIME_TRAVEL_BOOKMARK_UNVERIFIED", "Cloudflare did not return a recognizable current bookmark; no production writes were attempted");

  const capturedAt = now().toISOString();
  const stamp = capturedAt.replace(/[:.]/g, "-");
  const directory = path.resolve(backupDir);
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  fs.chmodSync(directory, 0o700);
  const artifactPath = path.join(directory, `${artifactPrefix}-${stamp}.recovery-point.json`);
  const restoreCommand = `npx wrangler d1 time-travel restore ${databaseName} --bookmark=${bookmark} --config=${configFile}`;
  const artifact = {
    format: "littlewins-cloudflare-d1-time-travel-recovery-point-v1",
    status: "verified",
    database: databaseName,
    config: configFile,
    capturedAt,
    bookmark,
    restoreCommand,
    warning: "This is a Cloudflare-hosted point-in-time recovery bookmark, not a portable SQL dump. Restore overwrites the current remote database. Pause writes and verify the target before any restore. Time Travel retention is plan-dependent and limited.",
  };

  const originalUmask = process.umask(0o077);
  try {
    fs.writeFileSync(artifactPath, `${JSON.stringify(artifact, null, 2)}\n`, { encoding: "utf8", flag: "wx", mode: 0o600 });
    fs.chmodSync(artifactPath, 0o600);
    const persisted = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    if (persisted.status !== "verified" || persisted.bookmark !== bookmark || persisted.database !== databaseName) {
      abort("PRODUCTION_D1_RECOVERY_POINT_ARTIFACT_INVALID", artifactPath);
    }
  } finally {
    process.umask(originalUmask);
  }

  console.log(`[littlewins] Production D1 recovery point: PASS — Time Travel bookmark recorded at ${artifactPath}.`);
  console.warn("[littlewins] This is a Cloudflare-hosted recovery point, not a portable SQL dump. Restoring is destructive and overwrites the current remote database; do not restore unless executing a reviewed recovery plan.");
  return Object.freeze({ artifactPath, bookmark, capturedAt });
}
