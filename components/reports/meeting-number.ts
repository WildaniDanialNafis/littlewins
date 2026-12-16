import type { Report } from "@/data";

function isPublishedWithSessionDate(report: Report) {
  return report.status === "Published" && /^\d{4}-\d{2}-\d{2}$/.test(report.date);
}

function compareSessionDate(a: string, b: string) {
  return a.localeCompare(b);
}

function getSessionDates(reports: Report[], studentId: string) {
  return Array.from(new Set(reports.filter((report) => report.studentId === studentId && isPublishedWithSessionDate(report)).map((report) => report.date))).sort(compareSessionDate);
}

export function getMeetingNumber(reports: Report[], studentId: string, targetDate: string): number | null {
  if (!studentId || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return null;

  const explicit = reports.find((report) => report.studentId === studentId && report.date === targetDate && Number.isSafeInteger(report.meetingNumber) && Number(report.meetingNumber) > 0);
  if (explicit) return Number(explicit.meetingNumber);

  const dates = getSessionDates(reports, studentId);
  const existingIndex = dates.indexOf(targetDate);
  if (existingIndex >= 0) return existingIndex + 1;
  return dates.filter((date) => compareSessionDate(date, targetDate) < 0).length + 1;
}

export function getMeetingNumberLabel(value: number | null) { return value ? `Pertemuan ke-${value}` : "Pertemuan"; }
