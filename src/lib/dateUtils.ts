/**
 * DST-safe local calendar date utilities for Selah365.
 * Used exclusively for real user activity dates, spaced repetition intervals,
 * and displaying actual completion timestamps—never for guilt-inducing target deadlines.
 */

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidIsoDate(iso: string): boolean {
  return ISO_DATE_RE.test(iso);
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const utc = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  const yy = utc.getUTCFullYear();
  const mm = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(utc.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Exact integer calendar-day difference (toIso - fromIso) using UTC midnight
 * so Daylight Saving Time transitions never introduce off-by-one errors.
 */
export function diffCalendarDays(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  const fromUtc = Date.UTC(fy, (fm || 1) - 1, fd || 1);
  const toUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

/**
 * Converts an ISO timestamp (e.g. "2026-12-08T23:10:04Z") or plain "YYYY-MM-DD"
 * into the user's local calendar date "YYYY-MM-DD".
 */
export function toLocalIsoDate(isoOrTimestamp: string | undefined): string | null {
  if (!isoOrTimestamp || typeof isoOrTimestamp !== 'string') return null;
  const trimmed = isoOrTimestamp.trim();
  if (ISO_DATE_RE.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return formatIsoDate(parsed);
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatIsoShortDate(isoOrTimestamp: string | undefined): string | null {
  const localIso = toLocalIsoDate(isoOrTimestamp);
  if (!localIso) return null;
  return formatShortDate(parseIsoDate(localIso));
}

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
