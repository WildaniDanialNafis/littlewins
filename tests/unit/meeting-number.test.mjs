import test from 'node:test';
import assert from 'node:assert/strict';

const meeting = (id, studentId, date, meetingNumber = null, status = 'Published') => ({ id, studentId, teacherId:'t1', date, meetingNumber, status });

function getMeetingNumber(reports, studentId, targetDate) {
  if (!studentId || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return null;
  const explicit = reports.find((r) => r.studentId === studentId && r.date === targetDate && Number.isSafeInteger(r.meetingNumber) && r.meetingNumber > 0);
  if (explicit) return explicit.meetingNumber;
  const dates = [...new Set(reports.filter((r)=>r.studentId===studentId&&r.status==='Published'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)).map(r=>r.date))].sort();
  const idx = dates.indexOf(targetDate);
  return idx >= 0 ? idx + 1 : dates.filter(d => d < targetDate).length + 1;
}

test('manual meeting number overrides computed date sequence', () => {
  const reports = [meeting('1','s1','2026-08-01'), meeting('2','s1','2026-08-08',10)];
  assert.equal(getMeetingNumber(reports,'s1','2026-08-08'),10);
  assert.equal(getMeetingNumber(reports,'s1','2026-08-15'),3);
});

test('meeting override does not leak across students', () => {
  const reports = [meeting('1','s1','2026-08-01',9)];
  assert.equal(getMeetingNumber(reports,'s2','2026-08-01'),1);
});
