import { existsSync, readFileSync } from 'node:fs';

const lockPath = 'package-lock.json';
if (!existsSync(lockPath)) throw new Error('PACKAGE_LOCK_MISSING:run npm install to generate the release lockfile');
const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
const root = lock.packages?.[''] ?? {};
const direct = new Set([
  ...Object.keys(root.dependencies ?? {}),
  ...Object.keys(root.devDependencies ?? {}),
  ...Object.keys(root.optionalDependencies ?? {}),
]);
const deprecated = [];
for (const [path, meta] of Object.entries(lock.packages ?? {})) {
  if (!meta?.deprecated) continue;
  const name = path === '' ? '' : path.split('node_modules/').pop();
  const isDirect = direct.has(name);
  deprecated.push({ path, version: meta.version ?? 'unknown', message: meta.deprecated, direct: isDirect });
}
const directDeprecated = deprecated.filter((item) => item.direct);
const transitiveDeprecated = deprecated.filter((item) => !item.direct);
for (const item of directDeprecated) {
  console.error(`DIRECT_DEPRECATED_DEPENDENCY:${item.path}@${item.version}:${item.message}`);
}
for (const item of transitiveDeprecated) {
  console.warn(`TRANSITIVE_DEPRECATED_DEPENDENCY:${item.path}@${item.version}:${item.message}`);
}
if (directDeprecated.length) throw new Error(`DIRECT_DEPRECATED_DEPENDENCIES:${directDeprecated.length}`);
console.log(`[littlewins] Dependency hygiene: PASS — 0 deprecated direct dependencies; ${transitiveDeprecated.length} upstream transitive deprecation(s) tracked without suppressing npm warnings.`);
