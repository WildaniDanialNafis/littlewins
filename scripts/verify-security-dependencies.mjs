import fs from 'node:fs';
import { inspectBracesGuardLock } from '../lib/testing/braces-guard-lock-contract.mjs';

const readJson = (path) => JSON.parse(fs.readFileSync(path, 'utf8'));
const manifest = readJson('package.json');
const lock = readJson('package-lock.json');
const root = lock.packages?.[''];
const expected = [
  ['next', 'dependencies', '16.5.2'],
  ['@next/eslint-plugin-next', 'devDependencies', '16.5.2'],
  ['@opennextjs/cloudflare', 'dependencies', '1.21.1'],
  ['wrangler', 'devDependencies', '4.174.0'],
  ['eslint', 'devDependencies', '10.17.0'],
  ['@eslint/js', 'devDependencies', '10.0.1'],
  ['typescript-eslint', 'devDependencies', '8.76.0'],
];
const problems = [];
for (const [name, field, version] of expected) {
  const actualManifest = manifest[field]?.[name];
  const actualLockRoot = root?.[field]?.[name];
  const actualResolved = lock.packages?.[`node_modules/${name}`]?.version;
  if (actualManifest !== version) problems.push(`MANIFEST:${name}:${actualManifest ?? 'missing'}!=${version}`);
  if (actualLockRoot !== version) problems.push(`LOCK_ROOT:${name}:${actualLockRoot ?? 'missing'}!=${version}`);
  if (actualResolved !== version) problems.push(`LOCK_RESOLVED:${name}:${actualResolved ?? 'missing'}!=${version}`);
}

const expectedOverride = 'npm:@dieub/braces-depth-guard@3.0.3-pn.3';
const expectedTerser = '5.51.4';
if (manifest.overrides?.terser !== expectedTerser) {
  problems.push(`TERSER_OVERRIDE:${manifest.overrides?.terser ?? 'missing'}!=${expectedTerser}`);
}
const terserEntries = Object.entries(lock.packages ?? {}).filter(([location]) => location.endsWith('node_modules/terser'));
if (!terserEntries.length) problems.push('TERSER_LOCK_ENTRIES_MISSING');
for (const [location, metadata] of terserEntries) {
  if (metadata.version !== expectedTerser) problems.push(`TERSER_LOCK:${location}:${metadata.version ?? 'missing'}!=${expectedTerser}`);
}
if (manifest.overrides?.braces !== expectedOverride) {
  problems.push(`BRACES_OVERRIDE:${manifest.overrides?.braces ?? 'missing'}`);
}
try {
  const entries = inspectBracesGuardLock(lock.packages);
  if (!entries.length) problems.push('BRACES_GUARD_LOCK_ENTRIES_MISSING');
} catch (error) {
  problems.push(`BRACES_LOCK_CONTRACT:${error instanceof Error ? error.message : String(error)}`);
}

// npm 11's allowScripts is version-specific. Check the actual resolved lockfile
// versions that declare lifecycle scripts rather than assuming a package is
// always hoisted or that the old version remains in the dependency tree.
const installedLifecyclePackages = [];
for (const [location, metadata] of Object.entries(lock.packages ?? {})) {
  if (!location || !metadata?.hasInstallScript) continue;
  const suffix = location.split('node_modules/').pop();
  const name = suffix?.startsWith('@') ? suffix.split('/').slice(0, 2).join('/') : suffix;
  if (!['esbuild', 'workerd'].includes(name)) continue;
  const allowKey = `${name}@${metadata.version}`;
  installedLifecyclePackages.push(allowKey);
  if (manifest.allowScripts?.[allowKey] !== true) problems.push(`INSTALL_SCRIPT_NOT_ALLOWLISTED:${allowKey}`);
}
for (const packageVersion of ['esbuild@0.25.4', 'esbuild@0.28.2', 'workerd@1.20261210.1']) {
  if (manifest.allowScripts?.[packageVersion] !== true) problems.push(`EXPECTED_INSTALL_SCRIPT_ALLOWLIST_MISSING:${packageVersion}`);
}
if (lock.lockfileVersion !== 3) problems.push(`LOCKFILE_VERSION_UNSUPPORTED:${lock.lockfileVersion ?? 'missing'}`);
if (problems.length) {
  console.error(`[littlewins] Dependency security contract: FAIL — ${problems.join('; ')}`);
  process.exit(1);
}
console.log(`[littlewins] Dependency security contract: PASS — pinned runtime/toolchain, npm lockfile, nested braces guard, integrity metadata, and ${installedLifecyclePackages.length} exact lifecycle-script allowlist entry/entries verified. The guard is a third-party backport, not an official upstream release; production still requires explicit review of the patch and provenance.`);
