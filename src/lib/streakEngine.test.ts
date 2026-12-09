import { describe, expect, it } from 'vitest';
import type { DailyActivityRecord } from '../types';
import { diffCalendarDays } from './dateUtils';
import {
  MAX_STREAK_PROTECTORS,
  computeStreakSummary,
  mergeActivityLogs,
  recordDailyActivity,
} from './streakEngine';

describe('Selah365 Zero-Guilt Streak Engine (1-Activity Minimum, Max 2 Protectors)', () => {
  it('starts ready with 2/2 protectors and activates on any 1 minimal activity', () => {
    const empty = computeStreakSummary({}, '2026-12-08');
    expect(empty.currentStreak).toBe(0);
    expect(empty.protectorsAvailable).toBe(2);
    expect(empty.maxProtectors).toBe(MAX_STREAK_PROTECTORS);
    expect(empty.status).toBe('ready');
    expect(empty.recentDays).toHaveLength(7);
    expect(empty.recentDays[6].state).toBe('today_open');

    // Just 1 flashcard activates today's streak immediately!
    const afterOne = recordDailyActivity({}, 'flashcard', '2026-12-08');
    const summary = computeStreakSummary(afterOne, '2026-12-08');
    expect(summary.currentStreak).toBe(1);
    expect(summary.bestStreak).toBe(1);
    expect(summary.isActiveToday).toBe(true);
    expect(summary.todayActivityCount).toBe(1);
    expect(summary.todayActivityTypes).toEqual(['flashcard']);
    expect(summary.protectorsAvailable).toBe(2);
    expect(summary.status).toBe('active_today');
    expect(summary.recentDays[6].state).toBe('active');
  });

  it('auto-protects 1 missed day without inflating the streak and recharges +1 shield after 2 active days', () => {
    let log: Record<string, DailyActivityRecord> = {};
    log = recordDailyActivity(log, 'chapter', '2026-12-07'); // Mon (active 1)
    log = recordDailyActivity(log, 'prayer', '2026-12-08'); // Tue (active 2)
    // Wed 2026-12-09 missed!

    // Opening app on Thu 2026-12-10 before studying: Wed is shielded, 1 shield remains
    const thuMorning = computeStreakSummary(log, '2026-12-10');
    expect(thuMorning.currentStreak).toBe(2);
    expect(thuMorning.protectorsAvailable).toBe(1);
    expect(thuMorning.status).toBe('protected');
    expect(thuMorning.protectedDaysInCurrentStreak).toBe(1);
    expect(thuMorning.recentDays.find((d) => d.dateIso === '2026-12-09')?.state).toBe('protected');

    // Do 1 activity Thu -> streak becomes 3 (not 4, honest count), 1 more active day to recharge shield #2
    log = recordDailyActivity(log, 'flashcard', '2026-12-10');
    const thuAfter = computeStreakSummary(log, '2026-12-10');
    expect(thuAfter.currentStreak).toBe(3);
    expect(thuAfter.protectorsAvailable).toBe(1);
    expect(thuAfter.daysUntilNextProtector).toBe(1);
    expect(thuAfter.status).toBe('active_today');

    // Do 1 activity Fri -> streak becomes 4 AND shield #2 recharges back to 2/2 (strict cap 2!)
    log = recordDailyActivity(log, 'video', '2026-12-11');
    const friAfter = computeStreakSummary(log, '2026-12-11');
    expect(friAfter.currentStreak).toBe(4);
    expect(friAfter.protectorsAvailable).toBe(2);
    expect(friAfter.daysUntilNextProtector).toBe(0);
  });

  it('supports a sustainable 5-days-on / 2-days-rest rhythm week after week while strictly capping protectors at 2', () => {
    let log: Record<string, DailyActivityRecord> = {};
    // Week 1: Mon-Fri active (Dec 7-11), Sat-Sun rest (Dec 12-13)
    for (const iso of ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11']) {
      log = recordDailyActivity(log, 'session', iso);
    }

    // Never exceeds max 2 protectors
    expect(computeStreakSummary(log, '2026-12-11').protectorsAvailable).toBe(2);

    // Monday morning Dec 14: Sat & Sun both auto-protected!
    const wk2MonMorning = computeStreakSummary(log, '2026-12-14');
    expect(wk2MonMorning.currentStreak).toBe(5);
    expect(wk2MonMorning.protectorsAvailable).toBe(0);
    expect(wk2MonMorning.status).toBe('protected');

    // Week 2: Mon-Fri active (Dec 14-18) -> recharges 1 shield on Tue, 2nd shield on Thu -> 2/2 by Fri!
    for (const iso of ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']) {
      log = recordDailyActivity(log, 'session', iso);
    }
    const wk2Fri = computeStreakSummary(log, '2026-12-18');
    expect(wk2Fri.currentStreak).toBe(10);
    expect(wk2Fri.protectorsAvailable).toBe(2);

    // Week 3 Monday morning (after resting Sat Dec 19 & Sun Dec 20): streak still alive at 10!
    const wk3MonMorning = computeStreakSummary(log, '2026-12-21');
    expect(wk3MonMorning.currentStreak).toBe(10);
    expect(wk3MonMorning.protectorsAvailable).toBe(0);
    expect(wk3MonMorning.status).toBe('protected');
  });

  it('rests peacefully without wasting shields when missing 3+ consecutive days, preserving bestStreak', () => {
    let log: Record<string, DailyActivityRecord> = {};
    for (const iso of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']) {
      log = recordDailyActivity(log, 'chapter', iso);
    }

    // Missed Dec 5, Dec 6, Dec 7 (3 full missed days > max 2 protectors)
    const dec8Morning = computeStreakSummary(log, '2026-12-08');
    expect(dec8Morning.currentStreak).toBe(0);
    expect(dec8Morning.bestStreak).toBe(4);
    expect(dec8Morning.totalActiveDays).toBe(4);
    expect(dec8Morning.protectorsAvailable).toBe(2); // Fresh 2/2 shields ready!
    expect(dec8Morning.status).toBe('rested');

    // Returning on Dec 8 starts a fresh streak of 1 with full 2/2 shields and bestStreak preserved
    log = recordDailyActivity(log, 'meditation', '2026-12-08');
    const dec8After = computeStreakSummary(log, '2026-12-08');
    expect(dec8After.currentStreak).toBe(1);
    expect(dec8After.bestStreak).toBe(4);
    expect(dec8After.totalActiveDays).toBe(5);
    expect(dec8After.protectorsAvailable).toBe(2);
    expect(dec8After.status).toBe('active_today');
  });

  it('handles DST transitions accurately and merges multi-device activity logs without conflict', () => {
    // US Spring-forward DST weekend (2026-03-08)
    expect(diffCalendarDays('2026-03-07', '2026-03-09')).toBe(2);
    // US Fall-back DST weekend (2026-11-01)
    expect(diffCalendarDays('2026-10-31', '2026-11-02')).toBe(2);

    const phoneLog = recordDailyActivity({}, 'flashcard', '2026-12-08');
    let desktopLog = recordDailyActivity({}, 'chapter', '2026-12-07');
    desktopLog = recordDailyActivity(desktopLog, 'prayer', '2026-12-08');

    const merged = mergeActivityLogs(phoneLog, desktopLog);
    expect(merged['2026-12-07']?.types).toEqual(['chapter']);
    expect(merged['2026-12-08']?.types).toContain('flashcard');
    expect(merged['2026-12-08']?.types).toContain('prayer');
    expect(merged['2026-12-08']?.count).toBeGreaterThanOrEqual(2);

    const summary = computeStreakSummary(merged, '2026-12-08');
    expect(summary.currentStreak).toBe(2);
    expect(summary.totalActiveDays).toBe(2);
  });
});
