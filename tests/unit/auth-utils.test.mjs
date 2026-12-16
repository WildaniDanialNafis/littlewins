import test from 'node:test';
import assert from 'node:assert/strict';
import { getRoleHome, getSafeRedirect, validateLoginForm } from '../../features/auth/utils.ts';
import { authAccounts, clearClientSession, getClientSession, setClientSession } from '../../lib/auth.ts';

const store = new Map();
global.window = {
  localStorage: {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  },
};

test('role homes are stable', () => {
  assert.equal(getRoleHome('admin'), '/admin/dashboard');
  assert.equal(getRoleHome('teacher'), '/teacher/dashboard');
  assert.equal(getRoleHome('student'), '/student/dashboard');
});

test('safe redirects never cross role boundaries', () => {
  assert.equal(getSafeRedirect('/admin/students', 'admin'), '/admin/students');
  assert.equal(getSafeRedirect('/teacher/reports', 'teacher'), '/teacher/reports');
  assert.equal(getSafeRedirect('/student/reports', 'student'), '/student/reports');
  assert.equal(getSafeRedirect('//evil.example', 'admin'), '/admin/dashboard');
  assert.equal(getSafeRedirect('https://evil.example', 'admin'), '/admin/dashboard');
  assert.equal(getSafeRedirect('/teacher/reports', 'admin'), '/admin/dashboard');
  assert.equal(getSafeRedirect('/student/reports', 'teacher'), '/teacher/dashboard');
});

test('login validation trims username and rejects empty credentials', () => {
  assert.deepEqual(validateLoginForm({ username: '  LAILA  ', password: 'x' }), { username: 'laila', error: null });
  assert.equal(validateLoginForm({ username: ' ', password: 'x' }).error, 'Masukkan username terlebih dahulu.');
  assert.equal(validateLoginForm({ username: 'laila', password: '' }).error, 'Masukkan password terlebih dahulu.');
});

test('demo account contract stays coherent', () => {
  assert.equal(authAccounts.admin.route, '/admin/dashboard');
  assert.equal(authAccounts.teacher.route, '/teacher/dashboard');
  assert.equal(authAccounts.student.route, '/student/dashboard');
});

test('client identity is never persisted in browser storage', () => {
  store.clear();
  const user = { id: 1, username: 'wildani', name: 'Wildani', role: 'admin', entityId: 1 };
  setClientSession(user);
  assert.equal(getClientSession(), null);
  assert.equal(store.has('littlewins-auth'), false);
  window.localStorage.setItem('littlewins-auth', JSON.stringify(user));
  assert.equal(getClientSession(), null);
  clearClientSession();
  assert.equal(store.has('littlewins-auth'), false);
});

test('client session safely returns null during server-side evaluation', () => {
  const previous = global.window;
  try {
    global.window = undefined;
    assert.equal(getClientSession(), null);
  } finally {
    global.window = previous;
  }
});
