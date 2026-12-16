import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { inspectBracesGuardLock } from '../lib/testing/braces-guard-lock-contract.mjs';

const root = process.cwd();
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const manifest = readJson(join(root, 'package.json'));
const lock = readJson(join(root, 'package-lock.json'));
const expectedOverride = 'npm:@dieub/braces-depth-guard@3.0.3-pn.3';
if (manifest.overrides?.braces !== expectedOverride) {
  throw new Error(`BRACES_GUARD_MANIFEST_OVERRIDE_MISSING:${manifest.overrides?.braces ?? 'missing'}`);
}

let guardEntries;
try {
  guardEntries = inspectBracesGuardLock(lock.packages);
} catch (error) {
  throw new Error('BRACES_GUARD_LOCK_CONTRACT_FAILED', { cause: error });
}

let verifiedImplementations = 0;
for (const entry of guardEntries) {
  const packageDir = resolve(root, entry.location);
  const metadataPath = join(packageDir, 'package.json');
  if (!existsSync(metadataPath)) {
    throw new Error(`BRACES_GUARD_INSTALLED_PACKAGE_MISSING:${entry.location}`);
  }
  const metadata = readJson(metadataPath);
  if (metadata.name !== entry.name || metadata.version !== entry.version) {
    throw new Error(`BRACES_GUARD_INSTALLED_METADATA_MISMATCH:${entry.location}:${metadata.name}@${metadata.version}`);
  }

  // Resolve from the actual dependency location. Do not assume `braces` is
  // available from the project root: npm may install it under a transitive
  // consumer, and Node resolution must be checked from that real package path.
  const localRequire = createRequire(join(packageDir, '__braces_guard_smoke__.cjs'));
  let braces;
  try {
    braces = localRequire(packageDir);
  } catch (error) {
    throw new Error(`BRACES_GUARD_RUNTIME_UNLOADABLE:${entry.location}`, { cause: error });
  }
  if (typeof braces !== 'function' || typeof braces.expand !== 'function') {
    throw new Error(`BRACES_GUARD_API_INCOMPATIBLE:${entry.location}`);
  }

  assert.deepEqual(braces.expand('item{1,2}'), ['item1', 'item2']);
  assert.deepEqual(braces.expand('{a,b}{1,2}').sort(), ['a1', 'a2', 'b1', 'b2']);
  const hostileDepth = 160;
  const deeplyNestedPattern = '{'.repeat(hostileDepth) + 'x' + '}'.repeat(hostileDepth);
  assert.throws(
    () => braces(deeplyNestedPattern),
    (error) => error instanceof SyntaxError && /nest|depth|too deep|maximum/i.test(error.message),
    `deeply nested brace input must be rejected (${entry.location})`,
  );
  verifiedImplementations += 1;
}

if (!verifiedImplementations) throw new Error('BRACES_GUARD_RUNTIME_IMPLEMENTATION_NOT_TESTED');
console.log(`[littlewins] braces depth-guard regression: PASS — ${verifiedImplementations} installed location(s); normal expansion preserved and excessive nesting rejected.`);
