/**
 * Grace-aware 5-day/week (Mon-Fri) schedule date helpers.
 * Never punishes missed days—recalibration shifts target dates smoothly forward
 * while preserving every completed session and journal note.
 */

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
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
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + days);
  return formatIsoDate(date);
}

/**
 * Projects the target calendar date for a given 1-based sessionNumber (1..260),
 * following a 5-days-on / 2-grace-days-off weekly rhythm plus any grace shifts.
 */
export function getProjectedDateForSession(
  startDateIso: string,
  sessionNumber: number,
  graceDaysShifted = 0
): Date {
  const index = Math.max(0, sessionNumber - 1);
  const weekOffset = Math.floor(index / 5);
  const dayInWeek = index % 5;
  // Each week spans 7 calendar days (5 active reading days + 2 grace/review days)
  const totalCalendarDays = weekOffset * 7 + dayInWeek + graceDaysShifted;
  const date = parseIsoDate(startDateIso);
  date.setDate(date.getDate() + totalCalendarDays);
  return date;
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Computes how many calendar days a user's next active session is behind today,
 * returning 0 when on pace or ahead. Used gently in the Grace Rescheduler.
 */
export function getGraceDriftDays(
  startDateIso: string,
  nextSessionNumber: number,
  graceDaysShifted: number
): number {
  const projected = getProjectedDateForSession(
    startDateIso,
    nextSessionNumber,
    graceDaysShifted
  );
  const today = parseIsoDate(getTodayIso());
  const diffMs = today.getTime() - projected.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}
