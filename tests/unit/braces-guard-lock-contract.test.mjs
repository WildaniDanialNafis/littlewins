import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectBracesGuardLock } from '../../lib/testing/braces-guard-lock-contract.mjs';

const guard = {
  name: '@dieub/braces-depth-guard',
  version: '3.0.3-pn.3',
  resolved: 'https://registry.npmjs.org/@dieub/braces-depth-guard/-/braces-depth-guard-3.0.3-pn.3.tgz',
  integrity: 'sha512-test-integrity',
};

test('braces guard contract accepts a nested npm lock entry', () => {
  const entries = inspectBracesGuardLock({
    'node_modules/micromatch/node_modules/braces': { ...guard },
  });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].location, 'node_modules/micromatch/node_modules/braces');
});

test('braces guard contract accepts multiple consumers only when each is pinned', () => {
  const entries = inspectBracesGuardLock({
    'node_modules/micromatch/node_modules/braces': { ...guard },
    'node_modules/another-consumer/node_modules/braces': { ...guard },
  });
  assert.equal(entries.length, 2);
});

test('braces guard contract rejects an unguarded nested braces package', () => {
  assert.throws(() => inspectBracesGuardLock({
    'node_modules/micromatch/node_modules/braces': { ...guard, name: 'braces', version: '3.0.3' },
  }), /BRACES_GUARD_OVERRIDE_NOT_APPLIED/);
});

test('braces guard contract rejects missing integrity metadata', () => {
  assert.throws(() => inspectBracesGuardLock({
    'node_modules/braces': { ...guard, integrity: undefined },
  }), /BRACES_GUARD_LOCK_INTEGRITY_OR_REGISTRY_MISSING/);
});

test('braces guard contract rejects absent consumer entries rather than passing vacuously', () => {
  assert.throws(() => inspectBracesGuardLock({
    'node_modules/@dieub/braces-depth-guard': { ...guard },
  }), /BRACES_GUARD_CONSUMER_LOCK_ENTRY_MISSING/);
});
