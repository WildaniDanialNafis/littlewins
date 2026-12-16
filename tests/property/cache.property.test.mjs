import test from 'node:test';
import assert from 'node:assert/strict';

const normalizeLimit = (value) => Math.max(1, Math.min(Number(value), 100));

test('bounded limits remain within contract for generated inputs', () => {
  for (let i = -500; i <= 500; i += 1) {
    const result = normalizeLimit(i);
    assert.ok(result >= 1 && result <= 100);
  }
});
