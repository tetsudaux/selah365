import { describe, expect, it } from 'vitest';
import { BIBLE_BOOKS } from './books';
import { BIBLICAL_ERAS } from './eras';
import {
  SCHEDULE_260,
  SCHEDULE_INTEGRITY,
  generateSchedule,
  validateScheduleIntegrity,
} from './scheduleEngine';

describe('Selah365 260-Session Schedule Engine Integrity', () => {
  it('defines the exact 66-book Protestant canon totaling 1,189 chapters', () => {
    expect(BIBLE_BOOKS).toHaveLength(66);
    const totalChapters = BIBLE_BOOKS.reduce((sum, b) => sum + b.chapters, 0);
    expect(totalChapters).toBe(1189);
  });

  it('distributes all 66 books and exactly 1,189 unique chapters across 260 sessions with zero omissions and zero duplicates', () => {
    const schedule = generateSchedule();
    const report = validateScheduleIntegrity(schedule);

    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.totalSessions).toBe(260);
    expect(report.totalBooksCovered).toBe(66);
    expect(report.totalChaptersScheduled).toBe(1189);
    expect(report.uniqueChaptersScheduled).toBe(1189);
    expect(report.missingChapters).toEqual([]);
    expect(report.duplicateChapters).toEqual([]);
  });

  it('satisfies exact track distribution: 779 OT (259x3 + 1x2), 260 NT (1/session), 150 Psalms on M/W/F + 6 Selah Pauses', () => {
    expect(SCHEDULE_INTEGRITY.otChaptersCount).toBe(779);
    expect(SCHEDULE_INTEGRITY.ntChaptersCount).toBe(260);
    expect(SCHEDULE_INTEGRITY.psalmChaptersCount).toBe(150);
    expect(SCHEDULE_INTEGRITY.selahPauseCount).toBe(6);

    let threeChapterSessions = 0;
    let twoChapterSessions = 0;

    for (const session of SCHEDULE_260) {
      const otLen = session.otPassages.reduce((sum, p) => sum + p.chapters.length, 0);
      if (otLen === 3) threeChapterSessions += 1;
      if (otLen === 2) twoChapterSessions += 1;

      // NT strictly 1 chapter every session
      expect(session.ntPassage.chapters).toHaveLength(1);

      // Psalms only on Day 1, 3, 5 (Mon/Wed/Fri)
      if (session.dayOfWeek === 2 || session.dayOfWeek === 4) {
        expect(session.psalmPassage).toBeNull();
        expect(session.selahPause).toBeNull();
      } else {
        // Exactly one of psalmPassage or selahPause on M/W/F
        expect(Boolean(session.psalmPassage) !== Boolean(session.selahPause)).toBe(true);
      }
    }

    expect(threeChapterSessions).toBe(259);
    expect(twoChapterSessions).toBe(1);
  });

  it('covers all 16 Biblical Eras and finishes Session 260 with Malachi 3-4, Revelation 22, and Year-End Selah', () => {
    expect(SCHEDULE_INTEGRITY.erasCoveredCount).toBe(BIBLICAL_ERAS.length);
    expect(BIBLICAL_ERAS).toHaveLength(16);

    const day1 = SCHEDULE_260[0];
    expect(day1.otPassages[0].labelEn).toBe('Genesis 1–3');
    expect(day1.ntPassage.labelEn).toBe('Matthew 1');
    expect(day1.psalmPassage?.labelEn).toBe('Psalms 1');

    const day260 = SCHEDULE_260[259];
    expect(day260.otPassages[0].labelEn).toBe('Malachi 3–4');
    expect(day260.ntPassage.labelEn).toBe('Revelation 22');
    expect(day260.selahPause?.pauseIndex).toBe(6);
  });
});
