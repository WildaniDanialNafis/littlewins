import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { request, invalidateClientReadCache, mapStudent, mapTeacher, mapProgram, mapClass, mapReport, listReportsPage, searchReports, loadAll, getDashboardSummary, getReportDetail, createStudent, updateStudent, deleteStudent, createTeacher, updateTeacher, deleteTeacher, createClass, updateClass, deleteClass, createProgram, updateProgram, deleteProgram, createReport, updateReport, deleteReport, deleteReportPhoto, uploadReportPhoto } from '../../lib/client-api.ts';

global.window = {
  setTimeout,
  clearTimeout,
};

const makeResponse = (payload, status = 200) => new Response(JSON.stringify(payload), {
  status,
  headers: { 'content-type': 'application/json' },
});

let originalFetch;
beforeEach(() => { originalFetch = global.fetch; invalidateClientReadCache(); });
afterEach(() => { global.fetch = originalFetch; invalidateClientReadCache(); });

test('mappers normalize API rows predictably', () => {
  assert.deepEqual(mapStudent({ id: 3, full_name: 'Azka', username: 'azka', is_active: 1 }), { id: '3', name: 'Azka', studentId: 'azka', username: 'azka', email: '', status: 'Active' });
  assert.equal(mapTeacher({ id: 4, full_name: 'Laila', username: 'laila', is_active: 0 }).status, 'Inactive');
  assert.equal(mapProgram({ id: 5, name: 'Matematika' }).name, 'Matematika');
  assert.equal(mapClass({ id: 6, name: 'SD 1', status: 'inactive' }).status, 'inactive');
  const report = mapReport({ id: 7, student_id: 3, teacher_id: 4, program_id: 5, class_id: 6, report_date: '2026-08-28', status: 'completed', attendance: 'present', average_score: 87, activities: [{ id: 1, activity: 'A', score: 87, rating_understanding: 9, materials: [{ id: 2, material: 'M' }] }], photos: [{ id: 3, photo: '/a.jpg' }] });
  assert.equal(report.status, 'Published');
  assert.equal(report.averageScore, 87);
  assert.equal(report.activities[0].ratings.understanding, 5);
  assert.equal(report.activities[0].title, 'A');
  assert.equal(report.activities[0].materials[0].title, 'M');
  assert.equal(mapReport({ id: 8, meeting_number: 7 }).meetingNumber, 7);
});

test('list/search/loadAll honor API envelopes', async () => {
  const calls = [];
  global.fetch = async (url) => {
    calls.push(String(url));
    if (String(url).includes('/api/reports/search')) return makeResponse({ data: [{ id: 1, report_date: '2026-08-28', status: 'completed' }] });
    if (String(url).includes('/api/bootstrap')) return makeResponse({ data: { students: [], teachers: [], programs: [], classes: [], reports: { items: [], nextCursor: null }, dashboard: { students: 0, teachers: 0, classes: 0, reports: 0, completed_reports: 0, average_score: null } } });
    if (String(url).includes('/api/reports?')) return makeResponse({ data: { items: [], nextCursor: null } });
    if (String(url).includes('/api/dashboard')) return makeResponse({ data: { students: 1, teachers: 1, classes: 1, reports: 0, completed_reports: 0, average_score: null } });
    return makeResponse({ data: [] });
  };
  assert.deepEqual((await listReportsPage({ limit: 10 })).items, []);
  assert.equal((await searchReports(' azka '))[0].id, '1');
  const loaded = await loadAll();
  assert.equal(loaded.students.length, 0);
  assert.equal(calls.length, 3);
});

test('all client mutation helpers preserve API contract and method mapping', async () => {
  global.fetch = async (url, init = {}) => {
    const path = String(url);
    const method = init.method || 'GET';
    if (path.includes('/api/dashboard')) return makeResponse({ data: { students: 1, teachers: 1, classes: 1, reports: 1, completed_reports: 1, average_score: 90 } });
    if (path.includes('/api/reports/') && (method === 'GET' || method === 'PATCH')) return makeResponse({ data: { report: { id: 9, student_id: 1, teacher_id: 2, program_id: 3, class_id: 4, status: 'completed', attendance: 'present' }, activities: [], materials: [], photos: [] } });
    if (path.includes('/api/reports/') && path.includes('/photos') && method === 'DELETE') return makeResponse({ data: null });
    if (path.includes('/api/reports/') && path.includes('/photos') && method === 'POST') return makeResponse({ data: { id: 11 } });
    if (method === 'DELETE') return makeResponse({ data: null });
    const row = { id: 9, full_name: 'Test', username: 'test', name: 'Test', status: 'active', student_id: 1, teacher_id: 2, program_id: 3, class_id: 4, report_date: '2026-08-28', attendance: 'present', score: 90, rating_understanding: 5, rating_activity: 5, rating_discipline: 5, rating_communication: 5, activities: [], materials: [], photos: [] };
    if (path === '/api/reports' && (method === 'POST' || method === 'PATCH')) return makeResponse({ data: { report: { ...row, status: 'completed' }, activities: [], materials: [], photos: [] } });
    return makeResponse({ data: row });
  };
  assert.equal((await getDashboardSummary()).reports, 1);
  assert.equal((await getReportDetail('9')).id, '9');
  const student = { id: '1', name: 'S', studentId: 's', username: 's', email: '', status: 'Active', accountPassword: 'p' };
  const teacher = { id: '2', name: 'T', email: '', tutorCode: 't', username: 't', subject: 'Tutor', classes: 0, status: 'Active', accountPassword: 'p' };
  const schoolClass = { id: '4', name: 'SD 1', status: 'active' };
  const program = { id: '3', name: 'Matematika', description: '', active: true };
  await createStudent(student); await updateStudent('1', student); await deleteStudent('1');
  await createTeacher(teacher); await updateTeacher('2', teacher); await deleteTeacher('2');
  await createClass(schoolClass); await updateClass('4', schoolClass); await deleteClass('4');
  await createProgram(program); await updateProgram('3', program); await deleteProgram('3');
  const report = { id: '9', studentId: '1', teacherId: '2', programId: '3', classId: '4', date: '2026-08-28', subject: 'Math', studentName: 'S', teacher: 'T', programName: 'Matematika', className: 'SD 1', status: 'Published', duration: 60, score: 90, ratings: { understanding: 5, activity: 5, discipline: 5, communication: 5 }, attendance: 'Present', summary: '', homework: '', teacherNote: '', recommendation: '', activities: [], materials: [], photos: [] };
  assert.equal((await createReport(report)).status, 'Published');
  assert.equal((await updateReport('9', report)).status, 'Published');
  await deleteReport('9'); await deleteReportPhoto('9', '11'); await uploadReportPhoto('9', { id: '11', src: 'data:image/png;base64,AA==', alt: 'photo' });
});

test('client request surfaces HTTP failures and tolerates non-JSON error bodies', async () => {
  global.fetch = async () => new Response('oops', { status: 500 });
  await assert.rejects(() => searchReports('x'), /Request failed: 500/);
});

test('client request tolerates successful responses without a data envelope', async () => {
  global.fetch = async () => new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
  const result = await getDashboardSummary();
  assert.equal(result, undefined);
});

test('client request handles cache, expiry, caller abort signals, and mutation invalidation', async () => {
  let now = 1000;
  const originalNow = Date.now;
  Date.now = () => now;
  const originalFetch = global.fetch;
  let calls = 0;
  try {
    // A non-GET request invalidates any cache left by previous tests.
    global.fetch = async (_url, init = {}) => {
      assert.equal(init.method, 'POST');
      assert.equal(init.headers.get('Content-Type'), 'application/json');
      return makeResponse({ data: { id: 98, full_name: 'Warmup', username: 'warmup', is_active: 1 } });
    };
    await createStudent({ id: '98', name: 'Warmup', studentId: 'warmup', username: 'warmup', email: '', status: 'Active', accountPassword: 'p' });

    global.fetch = async (url, init = {}) => {
      calls += 1;
      assert.equal(init.credentials, 'same-origin');
      assert.equal(init.cache, 'no-store');
      assert.equal(init.headers.get('Accept'), 'application/json');
      if (String(url).includes('/api/dashboard')) {
        return makeResponse({ data: { students: calls, teachers: 0, classes: 0, reports: 0, completed_reports: 0, average_score: null } });
      }
      return makeResponse({ data: [] });
    };

    const first = await getDashboardSummary();
    const second = await getDashboardSummary();
    assert.equal(first, second);
    now += 2_001;
    const third = await getDashboardSummary();
    assert.notDeepEqual(third, first);

    const controller = new AbortController();
    await searchReports('x', controller.signal); 

    global.fetch = async (_url, init = {}) => {
      assert.equal(init.method, 'POST');
      assert.equal(init.headers.get('Content-Type'), 'application/json');
      return makeResponse({ data: { id: 99, full_name: 'Invalidate', username: 'invalidate', is_active: 1 } });
    };
    await createStudent({ id: '99', name: 'Invalidate', studentId: 'invalidate', username: 'invalidate', email: '', status: 'Active', accountPassword: 'p' });
  } finally {
    Date.now = originalNow;
    global.fetch = originalFetch;
  }
});

test('cache invalidation detaches old in-flight reads and prevents stale cache writes', async () => {
  const pendingGets = [];
  let getCalls = 0;
  global.fetch = async (_url, init = {}) => {
    if ((init.method ?? 'GET').toUpperCase() !== 'GET') return makeResponse({ data: { ok: true } });
    getCalls += 1;
    return new Promise((resolve) => pendingGets.push(resolve));
  };

  const oldRead = request('/api/dashboard');
  assert.equal(pendingGets.length, 1);

  await request('/api/students', { method: 'POST', body: '{}' });
  const newRead = request('/api/dashboard');
  assert.equal(pendingGets.length, 2);

  pendingGets[0](makeResponse({ data: { owner: 'previous-session' } }));
  assert.deepEqual(await oldRead, { owner: 'previous-session' });

  const joinedNewRead = request('/api/dashboard');
  assert.equal(getCalls, 2, 'a new caller must join the current-generation request, not start another fetch');
  pendingGets[1](makeResponse({ data: { owner: 'current-session' } }));

  assert.deepEqual(await newRead, { owner: 'current-session' });
  assert.deepEqual(await joinedNewRead, { owner: 'current-session' });
  assert.deepEqual(await request('/api/dashboard'), { owner: 'current-session' });
  assert.equal(getCalls, 2, 'the old response must not overwrite the current-generation cache');
});

test('client mappings cover fallback and optional collections safely', () => {
  assert.equal(mapStudent({ id: 1 }).studentId, '1');
  assert.equal(mapTeacher({ id: 2 }).tutorCode, '2');
  assert.equal(mapTeacher({ id: 2 }).subject, 'Tutor');
  assert.equal(mapProgram({ id: 3 }).description, '');
  assert.equal(mapClass({ id: 4, status: 'anything' }).status, 'active');
  const report = mapReport({ id: 1, status: 'draft', attendance: 'unknown', activities: [{ id: 2, rating_understanding: 'bad', rating_activity: 0, rating_discipline: 9, rating_communication: -2, materials: 'bad' }] });
  assert.equal(report.status, 'Draft');
  assert.equal(report.activities[0].ratings.understanding, null);
  assert.equal(report.activities[0].ratings.activity, 1);
  assert.equal(report.activities[0].ratings.discipline, 5);
  assert.equal(report.activities[0].ratings.communication, 1);
  assert.equal(report.attendance, 'Present');
  assert.deepEqual(report.activities[0].materials, []);
  assert.deepEqual(report.photos, []);
});

test('report list query parameters and photo early-return contract are stable', async () => {
  const originalFetch = global.fetch;
  const seen = [];
  global.fetch = async (url) => {
    seen.push(String(url));
    if (String(url).includes('/api/reports?')) return makeResponse({ data: { items: [], nextCursor: 'next' } });
    return makeResponse({ data: null });
  };
  try {
    const page = await listReportsPage({ limit: 7, cursor: 'c', studentId: '1', teacherId: '2', classId: '3', status: 'completed' });
    assert.equal(page.nextCursor, 'next');
    assert.match(seen[0], /limit=7/);
    assert.match(seen[0], /cursor=c/);
    assert.match(seen[0], /studentId=1/);
    assert.match(seen[0], /teacherId=2/);
    assert.match(seen[0], /classId=3/);
    assert.match(seen[0], /status=completed/);

    await uploadReportPhoto('1', { id: 'x', src: '/not-data', alt: 'skip' });
    assert.equal(seen.length, 1);
  } finally {
    global.fetch = originalFetch;
  }
});

test('request composes caller signal and timeout signal for signal-aware fetch', async () => {
  const originalFetch = global.fetch;
  const controller = new AbortController();
  let sawSignal = false;
  global.fetch = async (_url, init = {}) => {
    sawSignal = init.signal instanceof AbortSignal;
    return makeResponse({ data: [] });
  };
  try {
    await searchReports('hello', controller.signal);
    assert.equal(sawSignal, true);
  } finally {
    global.fetch = originalFetch;
  }
});

test('request covers API error envelopes, cache replay, and no-envelope responses', async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = async (url, init = {}) => {
      if (String(url).includes('/api/dashboard')) {
        assert.equal(init.headers.get('Content-Type'), 'application/custom+json');
        return makeResponse({ error: { message: 'boom', code: 'BAD_REQUEST' } }, 400);
      }
      return makeResponse({ data: [] });
    };
    await assert.rejects(() => getDashboardSummary({ headers: { 'Content-Type': 'application/custom+json' } }), /boom/);

    let calls = 0;
    global.fetch = async (url) => {
      calls += 1;
      if (String(url).includes('/api/reports/search')) return makeResponse({ data: [] });
      return makeResponse({ data: [] });
    };
    await searchReports('uncached-a', new AbortController().signal);
    await searchReports('uncached-a', new AbortController().signal);
    assert.equal(calls, 2);

    global.fetch = async () => makeResponse({ ok: true });
    assert.equal(await getDashboardSummary(), undefined);
  } finally {
    global.fetch = originalFetch;
  }
});



test('client read cache selects bounded TTL by endpoint family and default', async () => {
  const originalFetch = global.fetch;
  const originalNow = Date.now;
  let now = 10_000;
  let calls = 0;
  Date.now = () => now;
  global.fetch = async () => {
    calls += 1;
    return makeResponse({ data: [] });
  };
  const checkTtl = async (path, ttl) => {
    invalidateClientReadCache();
    calls = 0;
    await request(path);
    await request(path);
    assert.equal(calls, 1);
    now += ttl;
    await request(path);
    assert.equal(calls, 2);
    now += 1;
  };
  try {
    await checkTtl('/api/bootstrap', 5_000);
    await checkTtl('/api/dashboard', 2_000);
    await checkTtl('/api/reports?limit=10', 1_500);
    await checkTtl('/api/classes', 10_000);
    await checkTtl('/api/programs', 10_000);
    await checkTtl('/api/students', 10_000);
    await checkTtl('/api/tutors', 10_000);
    await checkTtl('/api/unknown', 2_000);
  } finally {
    Date.now = originalNow;
    global.fetch = originalFetch;
    invalidateClientReadCache();
  }
});

test('loadAll cache and malformed bootstrap payload fallbacks remain stable', async () => {
  const originalFetch = global.fetch;
  global.fetch = async (url) => {
    if (!String(url).includes('/api/bootstrap')) throw new Error('UNEXPECTED_ENDPOINT');
    return makeResponse({ data: { reports: {}, dashboard: undefined } });
  };
  try {
    const a = await loadAll();
    const b = await loadAll();
    assert.strictEqual(a, b);
    assert.equal(a.students.length, 0);
    assert.equal(a.reports.length, 0);
    assert.equal(a.reportsNextCursor, null);
    assert.equal(a.dashboard.students, 0);
  } finally {
    global.fetch = originalFetch;
  }
});

test('loadAll tolerates a null API payload without throwing', async () => {
  const originalFetch = global.fetch;
  try {
    // Clear the shared loadAll cache before exercising the nullable remote branch.
    global.fetch = async () => makeResponse({ data: { report: { id: 1, status: 'draft' } } });
    await createStudent({ id: '97', name: 'Invalidate', studentId: 'invalidate2', username: 'invalidate2', email: '', status: 'Active', accountPassword: 'p' });
    global.fetch = async () => makeResponse({ data: null });
    const loaded = await loadAll();
    assert.equal(loaded.students.length, 0);
    assert.equal(loaded.teachers.length, 0);
    assert.equal(loaded.programs.length, 0);
    assert.equal(loaded.classes.length, 0);
    assert.equal(loaded.reports.length, 0);
    assert.equal(loaded.reportsNextCursor, null);
    assert.equal(loaded.dashboard.students, 0);
  } finally {
    global.fetch = originalFetch;
  }
});

test('report helpers cover nested collections, all attendance values, and upload guards', async () => {
  const originalFetch = global.fetch;
  const seen = [];
  global.fetch = async (url, init = {}) => {
    seen.push({ url: String(url), method: init.method ?? 'GET', body: init.body ? JSON.parse(init.body) : undefined });
    const path = String(url);
    if (path.includes('/api/reports/9') && ((init.method ?? 'GET') === 'GET' || init.method === 'PATCH')) {
      return makeResponse({ data: { report: { id: 9, status: 'completed' }, activities: [{ id: 1, activity: 'A', materials: [{ id: 2, material: 'M' }] }], photos: [{ id: 3, photo: '/p' }] } });
    }
    if (path === '/api/reports' && (init.method === 'POST' || init.method === 'PATCH')) return makeResponse({ data: { report: { id: 9, status: 'completed' }, activities: [{ id: 1, activity: 'A', materials: [{ id: 2, material: 'M' }] }], photos: [{ id: 3, photo: '/p' }] } });
    if (path === '/api/reports/empty') return makeResponse({ data: {} });
    return makeResponse({ data: { id: 1 } });
  };
  const base = { id: '9', studentId: '1', teacherId: '2', programId: '3', classId: '4', date: '2026-08-28', subject: 'Math', studentName: 'S', teacher: 'T', programName: 'P', className: 'C', status: 'Published', duration: 60, averageScore: 90, averageRating: 3.5, summary: '', homework: '', teacherNote: '', recommendation: '', activities: [{ id: '1', title: 'A', description: '', score: 90, ratings: { understanding: 5, activity: 4, discipline: 3, communication: 2 }, materials: [{ id: '2', title: 'M', description: '' }] }], photos: [{ id: '3', src: '/p', alt: 'P' }] };
  try {
    const detail = await getReportDetail('9');
    assert.equal(detail.activities[0].title, 'A');
    assert.equal(detail.activities[0].materials[0].title, 'M');
    assert.equal(detail.photos[0].src, '/p');
    for (const attendance of ['Present', 'Late', 'Absent', 'Excused']) {
      const report = { ...base, attendance };
      await createReport(report);
      await updateReport('9', report);
    }
    await createReport({ ...base, status: 'Draft', attendance: 'Present' });
    await updateReport('9', { ...base, status: 'Draft', attendance: 'Present' });
    await uploadReportPhoto('9', { id: '3', src: '/not-data', alt: 'skip' });
    await uploadReportPhoto('9', { id: '3', src: 'data:image/jpeg;base64,AA==', alt: 'P' });
    assert.ok(seen.some((entry) => entry.url.includes('/api/reports/9') && entry.method === 'GET'));
    assert.ok(seen.some((entry) => entry.url.includes('/photos') && entry.method === 'POST'));
  } finally {
    global.fetch = originalFetch;
  }
});

test('request timeout callback aborts an in-flight fetch and always clears its timer', async () => {
  const originalFetch = global.fetch;
  const originalWindow = global.window;
  let timeoutCallback;
  global.window = {
    setTimeout: (callback) => { timeoutCallback = callback; return 123; },
    clearTimeout: (id) => assert.equal(id, 123),
  };
  global.fetch = async (_url, init = {}) => new Promise((_, reject) => {
    init.signal.addEventListener('abort', () => reject(new Error('aborted')));
  });
  try {
    const pending = searchReports('timeout', new AbortController().signal);
    assert.equal(typeof timeoutCallback, 'function');
    timeoutCallback();
    await assert.rejects(pending, /aborted/);
  } finally {
    global.window = originalWindow;
    global.fetch = originalFetch;
  }
});

test('mappers cover populated optional scalar fields and all report status shapes', () => {
  assert.deepEqual(mapStudent({ id: 1, full_name: 'N', username: 'u', email: 'e', is_active: 0 }), { id: '1', name: 'N', studentId: 'u', username: 'u', email: 'e', status: 'Inactive' });
  assert.deepEqual(mapTeacher({ id: 2, full_name: 'T', username: 't', email: 't@e', subject: 'Math', is_active: 1 }), { id: '2', name: 'T', email: 't@e', tutorCode: 't', username: 't', subject: 'Math', classes: 0, status: 'Active' });
  assert.deepEqual(mapProgram({ id: 3, name: 'P' }), { id: '3', name: 'P', description: '', active: true });
  assert.deepEqual(mapClass({ id: 4, name: 'C', status: 'inactive' }), { id: '4', name: 'C', status: 'inactive' });
  const report = mapReport({
    id: 10, student_id: 1, teacher_id: 2, program_id: 3, class_id: 4,
    report_date: '2026-08-28', subject: 'Math', student_name: 'S', teacher_name: 'T', program_name: 'P', class_name: 'C',
    status: 'completed', duration: '45', average_score: '95', average_rating: '3.5',
    attendance: 'excused', summary: 'sum', homework: 'hw', teacher_note: 'note', recommendation: 'rec',
    activities: [{ id: 1, activity: 'A', score: '95', rating_understanding: 2, rating_activity: 3, rating_discipline: 4, rating_communication: 5, materials: [{ id: 2, material: 'M' }] }], photos: [{ id: 3, photo: '/p.jpg' }],
  });
  assert.equal(report.date, '2026-08-28');
  assert.equal(report.averageScore, 95);
  assert.equal(report.averageRating, 3.5);
  assert.equal(report.activities[0].score, 95);
  assert.equal(report.activities[0].ratings.understanding, 2);
  assert.equal(report.attendance, 'Excused');
  assert.equal(report.activities[0].materials[0].title, 'M');
  assert.equal(report.photos[0].src, '/p.jpg');
});

test('report mapper rejects empty and non-finite assessment values safely', () => {
  const report = mapReport({
    id: 76,
    average_score: 'not-a-number',
    average_rating: 'Infinity',
    activities: [{
      id: 2,
      score: 'invalid',
      rating_understanding: '',
      rating_activity: null,
      rating_discipline: undefined,
      rating_communication: 'NaN',
    }],
    photos: null,
  });
  assert.equal(report.averageScore, null);
  assert.equal(report.averageRating, null);
  assert.equal(report.activities[0].score, null);
  assert.deepEqual(report.activities[0].ratings, {
    understanding: null,
    activity: null,
    discipline: null,
    communication: null,
  });
  assert.deepEqual(report.photos, []);
});

test('remaining mapper and response fallbacks cover absent and alternate branches', async () => {
  assert.equal(mapStudent({ id: 1, username: 'u', is_active: 1 }).name, '');
  assert.equal(mapTeacher({ id: 2, username: 't', is_active: 1 }).name, '');
  assert.equal(mapProgram({ id: 3 }).name, '');
  assert.equal(mapClass({ id: 4 }).name, '');
  for (const attendance of ['present', 'late', 'absent']) {
    const mapped = mapReport({ id: 5, status: 'draft', attendance });
    assert.equal(mapped.attendance, attendance[0].toUpperCase() + attendance.slice(1));
  }

  const originalFetch = global.fetch;
  try {
    global.fetch = async (url) => {
      if (String(url).includes('/api/dashboard')) return makeResponse({ error: {} }, 400);
      if (String(url).includes('/api/bootstrap')) return makeResponse({ data: { students: {}, teachers: 'bad', programs: null, classes: 0, reports: { items: [], nextCursor: 'cursor-2' } } });
      if (String(url).includes('/api/reports/404')) return makeResponse({ data: {} });
      return makeResponse({ data: [] });
    };
    await assert.rejects(() => getDashboardSummary(), /Request failed: 400/);
    const loaded = await loadAll();
    assert.equal(loaded.students.length, 0);
    assert.equal(loaded.teachers.length, 0);
    assert.equal(loaded.programs.length, 0);
    assert.equal(loaded.classes.length, 0);
    assert.equal(loaded.reportsNextCursor, 'cursor-2');
    const emptyDetail = await getReportDetail('404');
    assert.equal(emptyDetail.id, '');
  } finally {
    global.fetch = originalFetch;
  }
});

test('request covers missing error message, inactive account payloads, and populated bootstrap', async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = async (url) => {
      const path = String(url);
      if (path.includes('/api/dashboard')) return makeResponse({ error: {} }, 400);
      if (path.includes('/api/students/1')) return makeResponse({ data: { id: 1, full_name: 'N', username: 'n', is_active: 0 } });
      if (path === '/api/students') return makeResponse({ data: { id: 1, full_name: 'N', username: 'n', is_active: 0 } });
      if (path.includes('/api/tutors/2')) return makeResponse({ data: { id: 2, full_name: 'T', username: 't', is_active: 0 } });
      if (path === '/api/tutors') return makeResponse({ data: { id: 2, full_name: 'T', username: 't', is_active: 0 } });
      if (path.includes('/api/bootstrap')) return makeResponse({ data: {
        students: [{ id: 1, full_name: 'N', username: 'n', is_active: 0 }],
        teachers: [{ id: 2, full_name: 'T', username: 't', is_active: 1 }],
        programs: [{ id: 3, name: 'P' }],
        classes: [{ id: 4, name: 'C', status: 'inactive' }],
        reports: { items: [{ id: 5, status: 'completed' }], nextCursor: 'n' },
        dashboard: { students: 1, teachers: 1, classes: 1, reports: 1, completed_reports: 1, average_score: 90 },
      } });
      return makeResponse({ data: {} });
    };
    await assert.rejects(() => getDashboardSummary(), /Request failed: 400/);

    const student = { id: '1', name: 'N', studentId: 'n', username: 'n', email: '', status: 'Inactive', accountPassword: 'p' };
    const teacher = { id: '2', name: 'T', email: '', tutorCode: 't', username: 't', subject: 'Tutor', classes: 0, status: 'Inactive', accountPassword: 'p' };
    assert.equal((await createStudent(student)).status, 'Inactive');
    assert.equal((await updateStudent('1', student)).status, 'Inactive');
    assert.equal((await createTeacher(teacher)).status, 'Inactive');
    assert.equal((await updateTeacher('2', teacher)).status, 'Inactive');

    const loaded = await loadAll();
    assert.equal(loaded.students[0].status, 'Inactive');
    assert.equal(loaded.reports[0].status, 'Published');
    assert.equal(loaded.reportsNextCursor, 'n');
  } finally {
    global.fetch = originalFetch;
  }
});


test('request handles a null nested error payload safely', async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = async () => makeResponse({ error: null }, 400);
    await assert.rejects(() => getDashboardSummary(), /Request failed: 400/);
  } finally {
    global.fetch = originalFetch;
  }
});

test('request handles a non-error structured failure payload', async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = async () => makeResponse({ code: 'NO_ERROR_FIELD' }, 400);
    await assert.rejects(() => getDashboardSummary(), /Request failed: 400/);
  } finally {
    global.fetch = originalFetch;
  }
});

test('request distinguishes a structured error payload without a message', async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = async () => makeResponse({ error: { code: 'NO_MESSAGE' } }, 409);
    await assert.rejects(() => getDashboardSummary(), /Request failed: 409/);
  } finally {
    global.fetch = originalFetch;
  }
});


test('report creation and update safely fall back when response report is absent', async () => {
  const originalFetch = global.fetch;
  const base = { id: '1', studentId: '1', teacherId: '2', programId: '3', classId: '4', date: '2026-08-28', subject: 'Math', studentName: 'S', teacher: 'T', programName: 'P', className: 'C', status: 'Draft', duration: 30, score: 80, ratings: { understanding: 3, activity: 3, discipline: 3, communication: 3 }, attendance: 'Present', summary: '', homework: '', teacherNote: '', recommendation: '', activities: [], materials: [], photos: [] };
  try {
    global.fetch = async () => makeResponse({ data: { activities: [], materials: [], photos: [] } });
    assert.equal((await createReport(base)).id, '');
    assert.equal((await updateReport('1', base)).id, '');
  } finally {
    global.fetch = originalFetch;
  }
});

test('nested report collections normalize missing child fields safely', () => {
  const report = mapReport({
    id: 77,
    activities: [{ id: 1, materials: [{ id: 2 }] }],
    photos: [{ id: 3 }],
  });
  assert.equal(report.activities[0].title, '');
  assert.equal(report.activities[0].materials[0].title, '');
  assert.equal(report.photos[0].src, '');
});

test('bootstrap reports primitive and null fallbacks remain safe', async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = async () => makeResponse({ data: { id: 96, full_name: 'Invalidate', username: 'invalidate3', is_active: 1 } });
    await createStudent({ id: '96', name: 'Invalidate', studentId: 'invalidate3', username: 'invalidate3', email: '', status: 'Active', accountPassword: 'p' });
    global.fetch = async () => makeResponse({ data: { students: [], teachers: [], programs: [], classes: [], reports: 'bad', dashboard: undefined } });
    const primitive = await loadAll();
    assert.equal(primitive.reports.length, 0);
    assert.equal(primitive.reportsNextCursor, null);

    global.fetch = async () => makeResponse({ data: { students: [], teachers: [], programs: [], classes: [], reports: null, dashboard: undefined } });
    const nullable = await loadAll();
    assert.equal(nullable.reports.length, 0);
    assert.equal(nullable.reportsNextCursor, null);
  } finally {
    global.fetch = originalFetch;
  }
});

test('loadAll cached result expires and refreshes cleanly', async () => {
  const originalFetch = global.fetch;
  const originalNow = Date.now;
  let now = originalNow();
  let calls = 0;
  Date.now = () => now;
  try {
    global.fetch = async () => makeResponse({ data: { id: 95, full_name: 'Invalidate', username: 'invalidate4', is_active: 1 } });
    await createStudent({ id: '95', name: 'Invalidate', studentId: 'invalidate4', username: 'invalidate4', email: '', status: 'Active', accountPassword: 'p' });
    global.fetch = async (url) => {
      if (!String(url).includes('/api/bootstrap')) throw new Error('UNEXPECTED_ENDPOINT');
      calls += 1;
      return makeResponse({ data: { students: [], teachers: [], programs: [], classes: [], reports: { items: [], nextCursor: null }, dashboard: { students: calls, teachers: 0, classes: 0, reports: 0, completed_reports: 0, average_score: null } } });
    };
    const first = await loadAll();
    const cached = await loadAll();
    assert.strictEqual(first, cached);
    now += 5_001;
    const refreshed = await loadAll();
    assert.notStrictEqual(refreshed, first);
    assert.equal(refreshed.dashboard.students, 2);
  } finally {
    Date.now = originalNow;
    global.fetch = originalFetch;
  }
});

test('low-level GET request reuses the in-flight promise for the same key', async () => {
  const originalFetch = global.fetch;
  let calls = 0;
  try {
    global.fetch = async () => {
      calls += 1;
      await new Promise((resolve) => setTimeout(resolve, 5));
      return makeResponse({ data: { ok: true } });
    };
    const [a, b] = await Promise.all([
      request('/api/single-flight'),
      request('/api/single-flight'),
    ]);
    assert.deepEqual(a, { ok: true });
    assert.deepEqual(b, { ok: true });
    assert.equal(calls, 1);
  } finally {
    global.fetch = originalFetch;
  }
});

test('low-level request accepts omitted init safely', async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = async () => makeResponse({ data: { ok: true } });
    assert.deepEqual(await request('/api/test-default-init'), { ok: true });
  } finally {
    global.fetch = originalFetch;
  }
});

test('list reports accepts omitted parameter object', async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = async () => makeResponse({ data: { items: [], nextCursor: null } });
    const page = await listReportsPage();
    assert.deepEqual(page.items, []);
  } finally {
    global.fetch = originalFetch;
  }
});
