import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { assertTrackedDeprecatedDependenciesAbsent, findTrackedDeprecatedDependencies } from '../lib/testing/deprecated-dependency-contract.mjs';

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const lockPath = 'package-lock.json';
if (!existsSync(lockPath)) throw new Error('PACKAGE_LOCK_MISSING:run npm install to generate the release lockfile');
const lock = readJson(lockPath);
const packageHits = findTrackedDeprecatedDependencies(lock.packages ?? {});
const installedLockPath = 'node_modules/.package-lock.json';
const installedLockHits = existsSync(installedLockPath)
  ? findTrackedDeprecatedDependencies(readJson(installedLockPath).packages ?? {})
  : null;
const verify = process.argv.includes('--verify');

if (verify) {
  assertTrackedDeprecatedDependenciesAbsent(lock.packages ?? {}, lockPath);
  if (installedLockHits?.length) {
    const detail = installedLockHits.map((entry) => `${entry.label} at ${entry.location}`).join('; ');
    throw new Error(`TRACKED_DEPRECATED_DEPENDENCIES_PRESENT:${installedLockPath}:${detail}`);
  }
  console.log('[littlewins] Dependency tree verification: PASS — node-domexception@1.0.0 and glob@9.3.5 are absent from the resolved lockfile and installed npm tree.');
  process.exit(0);
}

for (const name of ['node-domexception', 'glob@9.3.5']) {
  const hit = packageHits.find((entry) => entry.label === name || entry.label === `${name}@1.0.0`);
  if (!hit) {
    console.log(`\n=== ${name} ===\nNot present in package-lock.json; npm explain is not applicable.`);
    continue;
  }
  console.log(`\n=== npm explain ${name} (${hit.location}) ===`);
  const output = execFileSync('npm', ['explain', name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  console.log(output.trim());
}
console.log(`[littlewins] Tracked deprecated dependency inventory: ${packageHits.length} matching lockfile entry/entries.`);
