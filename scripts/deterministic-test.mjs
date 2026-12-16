import { spawnSync } from 'node:child_process';

const args = [
  '--experimental-strip-types',
  '--experimental-test-coverage',
  '--test-coverage-branches=100',
  '--test-coverage-functions=100',
  '--test-coverage-lines=100',
  '--test-coverage-include=lib/*.ts',
  '--test-coverage-include=features/auth/*.ts',
  '--test',
  'tests/unit/*.test.mjs',
  'tests/component/*.test.mjs',
  'tests/failure/*.test.mjs',
  'tests/property/*.test.mjs',
  'tests/security/*.test.mjs',
  'tests/race/*.test.mjs',
];
const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
process.exit(result.status ?? 1);
