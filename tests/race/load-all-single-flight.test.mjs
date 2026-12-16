import test from 'node:test';
import assert from 'node:assert/strict';
import { invalidateClientReadCache, loadAll } from '../../lib/client-api.ts';

global.window = { setTimeout, clearTimeout };

test('loadAll deduplicates concurrent callers', async () => {
  const originalFetch = global.fetch;
  let calls = 0;
  global.fetch = async (url) => {
    calls += 1;
    await new Promise((resolve) => setTimeout(resolve, 2));
    if (String(url).includes('/api/bootstrap')) return new Response(JSON.stringify({ data: { students: [], teachers: [], programs: [], classes: [], reports: { items: [], nextCursor: null }, dashboard: { students: 0, teachers: 0, classes: 0, reports: 0, completed_reports: 0, average_score: null } } }));
    if (String(url).includes('/api/reports?')) return new Response(JSON.stringify({ data: { items: [], nextCursor: null } }));
    if (String(url).includes('/api/dashboard')) return new Response(JSON.stringify({ data: { students: 0, teachers: 0, classes: 0, reports: 0, completed_reports: 0, average_score: null } }));
    return new Response(JSON.stringify({ data: [] }));
  };
  try {
    const [a, b] = await Promise.all([loadAll(), loadAll()]);
    assert.strictEqual(a.reports.length, 0);
    assert.strictEqual(b.reports.length, 0);
    assert.equal(calls, 1);
  } finally {
    global.fetch = originalFetch;
  }
});


test('loadAll isolates in-flight bootstrap requests across cache invalidation', async () => {
  const originalFetch = global.fetch;
  const pending = [];
  let calls = 0;
  const payload = (name) => ({
    data: {
      students: [{ id: name === 'old' ? 1 : 2, full_name: name, username: name, is_active: 1 }],
      teachers: [], programs: [], classes: [],
      reports: { items: [], nextCursor: null },
      dashboard: { students: 1, teachers: 0, classes: 0, reports: 0, completed_reports: 0, average_score: null },
    },
  });
  global.fetch = async () => {
    calls += 1;
    return new Promise((resolve) => pending.push(resolve));
  };
  invalidateClientReadCache();
  try {
    const oldLoad = loadAll();
    assert.equal(pending.length, 1);

    invalidateClientReadCache();
    const currentLoad = loadAll();
    assert.equal(pending.length, 2);

    pending[0](new Response(JSON.stringify(payload('old'))));
    assert.equal((await oldLoad).students[0].name, 'old');

    const joinedCurrentLoad = loadAll();
    assert.equal(calls, 2, 'the old promise cleanup must not clear the current in-flight bootstrap');
    pending[1](new Response(JSON.stringify(payload('current'))));

    const current = await currentLoad;
    assert.equal(current.students[0].name, 'current');
    assert.strictEqual(await joinedCurrentLoad, current);
    assert.strictEqual(await loadAll(), current);
  } finally {
    global.fetch = originalFetch;
    invalidateClientReadCache();
  }
});
