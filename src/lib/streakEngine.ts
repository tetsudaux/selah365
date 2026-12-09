import type {
  ActivityType,
  DailyActivityRecord,
  SelahStorageState,
  StreakDaySnapshot,
  StreakDayState,
  StreakStatus,
  StreakSummary,
} from '../types';
import {
  addDays,
  diffCalendarDays,
  getTodayIso,
  isValidIsoDate,
  parseIsoDate,
  toLocalIsoDate,
} from './dateUtils';

/**
 * Selah365 Zero-Guilt Streak Engine
 *
 * Design principles:
 * 1. Event-sourced from a compact date-keyed `activityLog` (O(N) pure replay, 100% deterministic
 *    across phone/desktop Firebase sync with zero double-consumed protectors).
 * 2. Minimum 1 meaningful activity (reading a chapter, reviewing 1 flashcard, completing a drill,
 *    watching a BibleProject video, writing a reflection, or praying Scripture) activates today.
 * 3. Starts with MAX 2 Streak Protectors (shields). Missed days are shielded automatically when
 *    the gap is <= available shields (never wasted if a longer rest happened).
 * 4. Protected days hold your streak count honestly without inflating it.
 * 5. Every 2 active days recharges +1 protector (capped strictly at 2), naturally supporting a
 *    sustainable 5-days-on / 2-days-rest weekly rhythm without guilt.
 */

export const MAX_STREAK_PROTECTORS = 2;
export const ACTIVE_DAYS_PER_PROTECTOR_RECHARGE = 2;

export const VALID_ACTIVITY_TYPES: ReadonlySet<ActivityType> = new Set<ActivityType>([
  'chapter',
  'session',
  'quiz',
  'reflection',
  'video',
  'flashcard',
  'drill',
  'weekly_review',
  'prayer',
  'meditation',
]);

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  chapter: 'Chapter Read',
  session: 'Session Complete',
  quiz: 'Head Check',
  reflection: 'Heart Note',
  video: 'BibleProject Video',
  flashcard: 'Study Card',
  drill: 'Interactive Drill',
  weekly_review: 'Weekly Quiz',
  prayer: 'Scripture Prayer',
  meditation: 'Word Meditation',
};

/**
 * Immutably records 1 completed activity for a local calendar day.
 */
export function recordDailyActivity(
  log: Record<string, DailyActivityRecord>,
  type: ActivityType,
  dateIso: string = getTodayIso()
): Record<string, DailyActivityRecord> {
  if (!isValidIsoDate(dateIso)) return log;
  const existing = log[dateIso];
  const nextTypes = existing
    ? existing.types.includes(type)
      ? existing.types
      : [...existing.types, type]
    : [type];

  return {
    ...log,
    [dateIso]: {
      dateIso,
      count: (existing?.count ?? 0) + 1,
      types: nextTypes,
    },
  };
}

/**
 * Conflict-free multi-device merge for two date-keyed activity logs.
 * Unions active dates and activity types, preserving the highest activity count per day.
 */
export function mergeActivityLogs(
  local: Record<string, DailyActivityRecord> | undefined,
  cloud: Record<string, DailyActivityRecord> | undefined
): Record<string, DailyActivityRecord> {
  const merged: Record<string, DailyActivityRecord> = {};
  const keys = new Set<string>([
    ...Object.keys(local ?? {}),
    ...Object.keys(cloud ?? {}),
  ]);

  for (const dateIso of keys) {
    if (!isValidIsoDate(dateIso)) continue;
    const l = local?.[dateIso];
    const c = cloud?.[dateIso];
    if (!l && !c) continue;
    const types = Array.from(
      new Set<ActivityType>([
        ...(l?.types ?? []),
        ...(c?.types ?? []),
      ])
    ).filter((t) => VALID_ACTIVITY_TYPES.has(t));
    const count = Math.max(l?.count ?? 0, c?.count ?? 0, types.length);
    if (count > 0) {
      merged[dateIso] = {
        dateIso,
        count,
        types: types.length > 0 ? types : ['session'],
      };
    }
  }

  return merged;
}

/**
 * One-time backwards-compatible migration helper for v1/v2 states that predate `activityLog`.
 * Recovers active calendar dates from completed sessions, reviewed cards, prayers, Lectio logs,
 * and completed weekly reviews so returning users keep full credit for their past study days.
 */
export function hydrateActivityLogFromLegacyState(
  state: Pick<
    SelahStorageState,
    'sessions' | 'cardMastery' | 'prayers' | 'lectioLogs' | 'weeklyReviews'
  >
): Record<string, DailyActivityRecord> {
  let log: Record<string, DailyActivityRecord> = {};

  for (const sp of Object.values(state.sessions)) {
    const dateIso = toLocalIsoDate(sp.completedAt);
    if (sp.completed && dateIso) {
      log = recordDailyActivity(log, 'session', dateIso);
    }
  }

  for (const cm of Object.values(state.cardMastery)) {
    const dateIso = toLocalIsoDate(cm.lastReviewedAt);
    if (cm.reviewsCount > 0 && dateIso) {
      log = recordDailyActivity(log, 'flashcard', dateIso);
    }
  }

  for (const prayer of state.prayers) {
    const dateIso = toLocalIsoDate(prayer.createdAt);
    if (dateIso) {
      log = recordDailyActivity(log, 'prayer', dateIso);
    }
  }

  for (const lectio of state.lectioLogs) {
    const dateIso = toLocalIsoDate(lectio.dateIso);
    if (dateIso) {
      log = recordDailyActivity(log, 'meditation', dateIso);
    }
  }

  for (const wr of Object.values(state.weeklyReviews)) {
    const dateIso = toLocalIsoDate(wr.completedAt);
    if (wr.completed && dateIso) {
      log = recordDailyActivity(log, 'weekly_review', dateIso);
    }
  }

  return log;
}

/**
 * Pure, deterministic streak evaluator.
 * Replays chronological active days up to `todayIso` with max 2 automatic streak protectors
 * and builds the last-7-days visual rhythm strip.
 */
export function computeStreakSummary(
  activityLog: Record<string, DailyActivityRecord>,
  todayIso: string = getTodayIso()
): StreakSummary {
  const activeDates = Object.keys(activityLog)
    .filter((iso) => {
      if (!isValidIsoDate(iso)) return false;
      if (iso > todayIso) return false;
      return (activityLog[iso]?.count ?? 0) >= 1;
    })
    .sort();

  const todayRecord = activityLog[todayIso];
  const todayActivityCount = todayRecord?.count ?? 0;
  const todayActivityTypes = todayRecord?.types ?? [];

  if (activeDates.length === 0) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      totalActiveDays: 0,
      isActiveToday: false,
      todayActivityCount: 0,
      todayActivityTypes: [],
      protectorsAvailable: MAX_STREAK_PROTECTORS,
      maxProtectors: MAX_STREAK_PROTECTORS,
      protectedDaysInCurrentStreak: 0,
      daysUntilNextProtector: 0,
      status: 'ready',
      recentDays: buildRecentDays(todayIso, activityLog, new Set<string>()),
    };
  }

  let streak = 0;
  let bestStreak = 0;
  let protectors = MAX_STREAK_PROTECTORS;
  let rechargeProgress = 0;
  const allProtectedDates = new Set<string>();
  let currentStreakProtectedCount = 0;
  let prevDate: string | null = null;

  for (const dateIso of activeDates) {
    if (prevDate !== null) {
      const gap = diffCalendarDays(prevDate, dateIso) - 1;
      if (gap > 0) {
        if (gap <= protectors) {
          // Auto-shield missed calendar days without inflating streak count
          for (let offset = 1; offset <= gap; offset += 1) {
            allProtectedDates.add(addDays(prevDate, offset));
          }
          protectors -= gap;
          currentStreakProtectedCount += gap;
          rechargeProgress = 0;
        } else {
          // Longer rest than available shields: reset gracefully with fresh full shields (no waste!)
          streak = 0;
          protectors = MAX_STREAK_PROTECTORS;
          rechargeProgress = 0;
          currentStreakProtectedCount = 0;
        }
      }
    }

    // Active study/reflection day advances streak honestly
    streak += 1;
    if (streak > bestStreak) {
      bestStreak = streak;
    }

    if (protectors < MAX_STREAK_PROTECTORS) {
      rechargeProgress += 1;
      if (rechargeProgress >= ACTIVE_DAYS_PER_PROTECTOR_RECHARGE) {
        protectors = Math.min(MAX_STREAK_PROTECTORS, protectors + 1);
        rechargeProgress = 0;
      }
    }

    prevDate = dateIso;
  }

  // Evaluate tail gap between most recent active date and todayIso
  const lastActiveDate = prevDate!;
  const daysSinceLast = diffCalendarDays(lastActiveDate, todayIso);

  let currentStreak = streak;
  let protectorsAvailable = protectors;
  let protectedDaysInCurrentStreak = currentStreakProtectedCount;
  let daysUntilNextProtector =
    protectorsAvailable < MAX_STREAK_PROTECTORS
      ? ACTIVE_DAYS_PER_PROTECTOR_RECHARGE - rechargeProgress
      : 0;
  let status: StreakStatus = 'active_today';
  const isActiveToday = daysSinceLast === 0;

  if (daysSinceLast === 0) {
    status = 'active_today';
  } else if (daysSinceLast === 1) {
    status = 'pending_today';
  } else {
    const tailMissedDays = daysSinceLast - 1;
    if (tailMissedDays <= protectors) {
      for (let offset = 1; offset <= tailMissedDays; offset += 1) {
        allProtectedDates.add(addDays(lastActiveDate, offset));
      }
      protectorsAvailable = protectors - tailMissedDays;
      protectedDaysInCurrentStreak = currentStreakProtectedCount + tailMissedDays;
      daysUntilNextProtector =
        protectorsAvailable < MAX_STREAK_PROTECTORS
          ? ACTIVE_DAYS_PER_PROTECTOR_RECHARGE
          : 0;
      status = 'protected';
    } else {
      // More full days passed than available shields: streak rests calmly, full 2/2 shields ready
      currentStreak = 0;
      protectorsAvailable = MAX_STREAK_PROTECTORS;
      protectedDaysInCurrentStreak = 0;
      daysUntilNextProtector = 0;
      status = 'rested';
    }
  }

  return {
    currentStreak,
    bestStreak,
    totalActiveDays: activeDates.length,
    isActiveToday,
    todayActivityCount,
    todayActivityTypes,
    protectorsAvailable,
    maxProtectors: MAX_STREAK_PROTECTORS,
    protectedDaysInCurrentStreak,
    daysUntilNextProtector,
    status,
    recentDays: buildRecentDays(todayIso, activityLog, allProtectedDates),
  };
}

function buildRecentDays(
  todayIso: string,
  activityLog: Record<string, DailyActivityRecord>,
  protectedDates: ReadonlySet<string>
): StreakDaySnapshot[] {
  const days: StreakDaySnapshot[] = [];

  for (let offset = -6; offset <= 0; offset += 1) {
    const dateIso = addDays(todayIso, offset);
    const parsed = parseIsoDate(dateIso);
    const isToday = offset === 0;
    const record = activityLog[dateIso];
    const isActive = (record?.count ?? 0) >= 1;

    let state: StreakDayState;
    if (isActive) {
      state = 'active';
    } else if (protectedDates.has(dateIso)) {
      state = 'protected';
    } else if (isToday) {
      state = 'today_open';
    } else {
      state = 'rest';
    }

    days.push({
      dateIso,
      dayShort: parsed.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
      dayNum: parsed.getDate(),
      isToday,
      state,
      activityCount: record?.count ?? 0,
      activityTypes: record?.types ?? [],
    });
  }

  return days;
}
