import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const source = readFileSync(join(root, 'scripts/refresh-security-dependencies.mjs'), 'utf8');

const indexOfUnique = (needle) => {
  const index = source.indexOf(needle);
  assert.notEqual(index, -1, `expected refresh step: ${needle}`);
  return index;
};

test('security refresh upgrades Wrangler before resolving the OpenNext runtime peer', () => {
  const wrangler = indexOfUnique('WRANGLER_PEER_PREREQUISITE_UPDATE');
  const runtime = indexOfUnique('SECURE_RUNTIME_DEPENDENCY_UPDATE');
  const plugin = indexOfUnique('SECURE_NEXT_LINT_PLUGIN_UPDATE');
  const lintTools = indexOfUnique('SECURE_LINT_TOOLCHAIN_UPDATE');
  assert.ok(wrangler < runtime, 'Wrangler must be upgraded before OpenNext runtime resolution');
  assert.ok(runtime < plugin, 'Next lint plugin update must happen after runtime update');
  assert.ok(plugin < lintTools, 'ESLint and TypeScript ESLint updates must follow the framework plugin update');
});

test('security refresh never bypasses peer resolution with force or legacy-peer-deps', () => {
  assert.doesNotMatch(source, /["']--force["']|["']--legacy-peer-deps["']/);
});


test('security refresh allowlists the exact esbuild lifecycle version observed in the refreshed tree', () => {
  assert.match(source, /"esbuild@0\.25\.4": true/);
  assert.match(source, /"esbuild@0\.28\.2": true/);
  assert.match(source, /"workerd@1\.20261006\.1": true/);
});

test('braces smoke resolves the pinned implementation from lockfile locations, not the root', () => {
  const smoke = readFileSync(join(root, 'scripts/braces-depth-guard-smoke.mjs'), 'utf8');
  assert.match(smoke, /inspectBracesGuardLock/);
  assert.match(smoke, /createRequire\(join\(packageDir/);
  assert.doesNotMatch(smoke, /require\.resolve\(['"]braces['"]\)/);
});


test('security refresh pins patched Next 16.5.2 with OpenNext 1.21.1', () => {
  assert.match(source, /"next@16\.3\.8"/);
  assert.match(source, /"@opennextjs\/cloudflare@1\.20\.10"/);
  assert.match(source, /"@next\/eslint-plugin-next@16\.3\.8"/);
  assert.doesNotMatch(source, /next@16\.5\.1/);
  assert.match(source, /wrangler@4\.174\.0/);
  assert.match(source, /eslint@10\.17\.0/);
  assert.match(source, /@eslint\/js@10\.17\.0/);
  assert.match(source, /typescript-eslint@8\.76\.0/);
});
