import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const loginForm = readFileSync('features/auth/components/login-form.tsx', 'utf8');
const loginFeedback = readFileSync('features/auth/components/login-feedback.tsx', 'utf8');
const loading = readFileSync('components/ui/loading-state.tsx', 'utf8');

test('login form accessibility contract', () => {
  assert.match(loginForm, /name="username"/);
  assert.match(loginForm, /autoComplete="username"/);
  assert.match(loginForm, /name="password"/);
  assert.match(loginForm, /autoComplete="current-password"/);
  assert.match(loginForm, /aria-label=\{showPassword/);
  assert.match(loginForm, /type="submit"/);
  assert.match(loginForm, /type="button"/);
});

test('feedback and loading expose status semantics', () => {
  assert.match(loginFeedback, /role="alert"/);
  assert.match(loginFeedback, /role="status"/);
  assert.match(loading, /role="status"/);
  assert.match(loading, /aria-busy="true"/);
  assert.match(loading, /aria-live="polite"/);
});
