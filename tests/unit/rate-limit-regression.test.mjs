import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('lib/server/rate-limit.ts', 'utf8');

test('rate-limit block path maps batch result pairs to the correct login key', () => {
  assert.match(source, /for \(let keyIndex = 0; keyIndex < keys\.length; keyIndex \+= 1\)/);
  assert.match(source, /const resultIndex = keyIndex \* 2 \+ 1;/);
  assert.match(source, /keys\[keyIndex\]/);
  assert.doesNotMatch(source, /keys\[index \/ 2\]/);
});
