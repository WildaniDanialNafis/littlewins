import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLoginForm, getSafeRedirect } from '../../features/auth/utils.ts';

test('malformed login inputs fail safely', () => {
  assert.ok(validateLoginForm({ username: '', password: '' }).error);
  assert.ok(validateLoginForm({ username: 'ok', password: '' }).error);
});

test('open redirect mutant is rejected', () => {
  assert.equal(getSafeRedirect('https://evil.test', 'student'), '/student/dashboard');
  assert.equal(getSafeRedirect('//evil.test', 'student'), '/student/dashboard');
});
