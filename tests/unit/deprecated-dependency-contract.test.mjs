import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertTrackedDeprecatedDependenciesAbsent,
  findTrackedDeprecatedDependencies,
} from '../../lib/testing/deprecated-dependency-contract.mjs';

test('deprecated dependency audit recognises nested node-domexception installations', () => {
  const packages = {
    'node_modules/fetch-blob/node_modules/node-domexception': { version: '1.0.0' },
  };
  const found = findTrackedDeprecatedDependencies(packages);
  assert.equal(found.length, 1);
  assert.equal(found[0].label, 'node-domexception@1.0.0');
  assert.throws(() => assertTrackedDeprecatedDependenciesAbsent(packages), /TRACKED_DEPRECATED_DEPENDENCIES_PRESENT/);
});

test('deprecated dependency audit detects only the targeted glob version', () => {
  assert.equal(findTrackedDeprecatedDependencies({
    'node_modules/glob': { version: '10.3.3' },
    'node_modules/nested/node_modules/glob': { version: '9.3.5' },
  }).length, 1);
});

test('deprecated dependency audit passes when tracked versions are absent', () => {
  assert.equal(assertTrackedDeprecatedDependenciesAbsent({
    'node_modules/glob': { version: '10.3.3' },
    'node_modules/formdata-node': { version: '6.0.3' },
  }), true);
});
