import type {
  ChapterRef,
  HistoricalMovement,
  LiteraryGenre,
  PassageGroup,
  SelahPauseNote,
  SessionPlan,
} from '../types';
import {
  BIBLE_BOOKS,
  BOOK_BY_ID,
  NT_READING_ORDER,
  OT_CHRONOLOGICAL_LITERARY_ORDER,
} from './books';
import { BIBLICAL_ERAS } from './eras';

/**
 * 6 Contemplative "Selah Pause" slots placed on Mon/Wed/Fri slots (out of 156 total M/W/F slots),
 * leaving exactly 150 M/W/F slots for Psalms 1–150.
 * Each pause lands directly after a structural seam of the five-book Hebrew Psalter.
 *
 * Slot indices are 1-based across the 156 Mon/Wed/Fri slots of the 52-week year.
 */
const SELAH_PAUSE_BY_MWF_SLOT: Record<number, SelahPauseNote> = {
  42: {
    pauseIndex: 1,
    title: 'Selah Pause I — Completing Book I of Psalms (1–41)',
    subtitle: 'Week 14 Milestone',
    prompt:
      'Pause before entering Book II of the Psalms. Re-read one favorite Psalm from 1–41 slowly in Spanish (RVR60) and notice how honest lament turns into trust.',
  },
  74: {
    pauseIndex: 2,
    title: 'Selah Pause II — Completing Book II of Psalms (42–72)',
    subtitle: 'Week 25 Milestone',
    prompt:
      'Halfway through the year, Book II closes with "The prayers of David are ended" (Ps 72:20). Sit quietly for 3 minutes and thank God for one way your reading rhythm has grounded you.',
  },
  92: {
    pauseIndex: 3,
    title: 'Selah Pause III — Completing Book III of Psalms (73–89)',
    subtitle: 'Week 31 Milestone',
    prompt:
      'Book III holds the darkest prayers of exile and crisis (Psalms 73–89). Name one unanswered question you are currently carrying and offer it honestly in prayer.',
  },
  110: {
    pauseIndex: 4,
    title: 'Selah Pause IV — Completing Book IV of Psalms (90–106)',
    subtitle: 'Week 37 Milestone',
    prompt:
      'Book IV responds to exile by remembering Moses and proclaiming "The Lord reigns!" Reflect on how God’s faithfulness outlasts every changing season.',
  },
  139: {
    pauseIndex: 5,
    title: 'Selah Pause V — After the Songs of Ascent (Psalms 120–134)',
    subtitle: 'Week 47 Milestone',
    prompt:
      'You just walked the pilgrim road of the Songs of Ascent. Look back at your personal journal notes from the past month and trace one recurring theme.',
  },
  156: {
    pauseIndex: 6,
    title: 'Year-End Selah — Completing the Whole Bible & Psalter',
    subtitle: 'Week 52 Grand Finale',
    prompt:
      'You have prayed all 150 Psalms and walked through every chapter of Scripture—from Genesis 1 to Malachi 4 and Revelation 22. Pause in gratitude and let Psalm 150 echo: "Todo lo que respira alabe a JAH."',
  },
};

function buildChapterQueue(bookIds: string[]): ChapterRef[] {
  const queue: ChapterRef[] = [];
  for (const bookId of bookIds) {
    const book = BOOK_BY_ID[bookId];
    if (!book) {
      throw new Error(`Unknown bookId in reading order: ${bookId}`);
    }
    for (let chapter = 1; chapter <= book.chapters; chapter++) {
      queue.push({
        bookId,
        chapter,
        key: `${bookId}:${chapter}`,
      });
    }
  }
  return queue;
}

function formatChapterRange(chapters: number[]): string {
  if (chapters.length === 0) return '';
  if (chapters.length === 1) return `${chapters[0]}`;
  const first = chapters[0];
  const last = chapters[chapters.length - 1];
  const isContiguous = chapters.every((c, idx) => idx === 0 || c === chapters[idx - 1] + 1);
  return isContiguous ? `${first}–${last}` : chapters.join(', ');
}

function groupPassages(
  chapters: ChapterRef[],
  track: 'OT' | 'NT' | 'PSALMS'
): PassageGroup[] {
  const groups: PassageGroup[] = [];
  for (const ref of chapters) {
    const last = groups[groups.length - 1];
    if (last && last.bookId === ref.bookId) {
      last.chapters.push(ref);
    } else {
      const book = BOOK_BY_ID[ref.bookId];
      groups.push({
        track,
        bookId: ref.bookId,
        bookNameEn: book.nameEn,
        bookNameEs: book.nameEs,
        usfm: book.usfm,
        genre: book.genre,
        chapters: [ref],
        labelEn: '',
        labelEs: '',
      });
    }
  }
  for (const g of groups) {
    const nums = g.chapters.map((c) => c.chapter);
    const range = formatChapterRange(nums);
    g.labelEn = `${g.bookNameEn} ${range}`;
    g.labelEs = `${g.bookNameEs} ${range}`;
  }
  return groups;
}

function resolveEraIdForOtChapter(ref: ChapterRef): string {
  if (ref.bookId === 'genesis') {
    return ref.chapter <= 11 ? 'era-1' : 'era-2';
  }
  return BOOK_BY_ID[ref.bookId].eraId;
}

function resolveMovementForOtChapter(ref: ChapterRef): HistoricalMovement {
  return BOOK_BY_ID[ref.bookId].movement;
}

/**
 * Generates the deterministic 260-session "Head + Heart" reading plan
 * covering all 66 Protestant books and exactly 1,189 unique chapters.
 */
export function generateSchedule(): SessionPlan[] {
  const otQueue = buildChapterQueue(OT_CHRONOLOGICAL_LITERARY_ORDER); // 779 chapters
  const ntQueue = buildChapterQueue(NT_READING_ORDER); // 260 chapters
  const psalmsQueue = buildChapterQueue(['psalms']); // 150 chapters

  const sessions: SessionPlan[] = [];
  const seenBooks = new Set<string>();
  const seenGenres = new Set<LiteraryGenre>();

  let otCursor = 0;
  let psalmsCursor = 0;
  let mwfSlotCounter = 0;

  for (let i = 0; i < 260; i++) {
    const sessionNumber = i + 1;
    const weekNumber = Math.floor(i / 5) + 1;
    const dayOfWeek = ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5;

    // OT: 3 chapters for sessions 1..259 (777 chapters), 2 chapters for session 260 (Malachi 3-4)
    const otCount = sessionNumber === 260 ? 2 : 3;
    const otSlice = otQueue.slice(otCursor, otCursor + otCount);
    otCursor += otCount;

    // NT: exactly 1 chapter per session (260 chapters)
    const ntRef = ntQueue[i];

    // Psalms: Mon (1), Wed (3), Fri (5) = 156 slots -> 150 Psalms + 6 Selah Pause slots
    let psalmRef: ChapterRef | null = null;
    let selahPause: SelahPauseNote | null = null;
    if (dayOfWeek === 1 || dayOfWeek === 3 || dayOfWeek === 5) {
      mwfSlotCounter += 1;
      if (SELAH_PAUSE_BY_MWF_SLOT[mwfSlotCounter]) {
        selahPause = SELAH_PAUSE_BY_MWF_SLOT[mwfSlotCounter];
      } else {
        psalmRef = psalmsQueue[psalmsCursor];
        psalmsCursor += 1;
      }
    }

    const otPassages = groupPassages(otSlice, 'OT');
    const ntPassage = groupPassages([ntRef], 'NT')[0];
    const psalmPassage = psalmRef ? groupPassages([psalmRef], 'PSALMS')[0] : null;

    const allChapters: ChapterRef[] = [
      ...otSlice,
      ntRef,
      ...(psalmRef ? [psalmRef] : []),
    ];

    const newBookIds: string[] = [];
    const newGenres: LiteraryGenre[] = [];
    for (const ref of allChapters) {
      if (!seenBooks.has(ref.bookId)) {
        seenBooks.add(ref.bookId);
        newBookIds.push(ref.bookId);
      }
      const genre = BOOK_BY_ID[ref.bookId].genre;
      if (!seenGenres.has(genre)) {
        seenGenres.add(genre);
        newGenres.push(genre);
      }
    }

    // Trigger mid-book Part 2 overview videos cleanly at structural hinges
    const specialVideoIds: string[] = [];
    for (const ref of allChapters) {
      if (ref.bookId === 'genesis' && ref.chapter === 12) {
        specialVideoIds.push('book-genesis-2');
      } else if (ref.bookId === 'exodus' && ref.chapter === 19) {
        specialVideoIds.push('book-exodus-2');
      } else if (ref.bookId === 'matthew' && ref.chapter === 14) {
        specialVideoIds.push('book-matthew-2');
      } else if (ref.bookId === 'luke' && ref.chapter === 10) {
        specialVideoIds.push('book-luke-2');
      }
    }

    const eraId = resolveEraIdForOtChapter(otSlice[0]);
    const movement = resolveMovementForOtChapter(otSlice[0]);
    // Calm estimate: ~4 min per chapter + 3 min study notes
    const estimatedMinutes = allChapters.length * 4 + (newBookIds.length > 0 ? 5 : 2);

    sessions.push({
      sessionNumber,
      weekNumber,
      dayOfWeek,
      eraId,
      movement,
      estimatedMinutes,
      otPassages,
      ntPassage,
      psalmPassage,
      selahPause,
      allChapters,
      newBookIds,
      newGenres,
      specialVideoIds,
    });
  }

  return sessions;
}

export interface ScheduleIntegrityReport {
  valid: boolean;
  totalSessions: number;
  totalBooksExpected: number;
  totalBooksCovered: number;
  totalChaptersExpected: number;
  totalChaptersScheduled: number;
  uniqueChaptersScheduled: number;
  otChaptersCount: number;
  ntChaptersCount: number;
  psalmChaptersCount: number;
  selahPauseCount: number;
  erasCoveredCount: number;
  missingChapters: string[];
  duplicateChapters: string[];
  errors: string[];
}

/**
 * Exhaustive integrity validator verifying that the 260-session plan contains
 * every single chapter of all 66 Protestant books (1,189 unique chapters)
 * with zero omissions and zero duplicates.
 */
export function validateScheduleIntegrity(schedule: SessionPlan[]): ScheduleIntegrityReport {
  const expectedSet = new Set<string>();
  for (const book of BIBLE_BOOKS) {
    for (let ch = 1; ch <= book.chapters; ch++) {
      expectedSet.add(`${book.id}:${ch}`);
    }
  }

  const seenSet = new Set<string>();
  const duplicateChapters: string[] = [];
  const booksCovered = new Set<string>();
  const erasCovered = new Set<string>();

  let totalChaptersScheduled = 0;
  let otChaptersCount = 0;
  let ntChaptersCount = 0;
  let psalmChaptersCount = 0;
  let selahPauseCount = 0;
  const errors: string[] = [];

  if (schedule.length !== 260) {
    errors.push(`Expected 260 sessions, got ${schedule.length}`);
  }

  for (const session of schedule) {
    erasCovered.add(session.eraId);
    const otLen = session.otPassages.reduce((acc, g) => acc + g.chapters.length, 0);
    otChaptersCount += otLen;
    ntChaptersCount += session.ntPassage.chapters.length;
    if (session.psalmPassage) {
      psalmChaptersCount += session.psalmPassage.chapters.length;
    }
    if (session.selahPause) {
      selahPauseCount += 1;
    }

    if (session.ntPassage.chapters.length !== 1) {
      errors.push(`Session ${session.sessionNumber} should have exactly 1 NT chapter.`);
    }

    for (const ref of session.allChapters) {
      totalChaptersScheduled += 1;
      booksCovered.add(ref.bookId);
      if (seenSet.has(ref.key)) {
        duplicateChapters.push(ref.key);
      } else {
        seenSet.add(ref.key);
      }
    }
  }

  const missingChapters: string[] = [];
  for (const key of expectedSet) {
    if (!seenSet.has(key)) {
      missingChapters.push(key);
    }
  }

  if (missingChapters.length > 0) {
    errors.push(`Missing ${missingChapters.length} chapters: ${missingChapters.slice(0, 5).join(', ')}`);
  }
  if (duplicateChapters.length > 0) {
    errors.push(`Duplicate ${duplicateChapters.length} chapters: ${duplicateChapters.slice(0, 5).join(', ')}`);
  }
  if (booksCovered.size !== 66) {
    errors.push(`Expected 66 books, covered ${booksCovered.size}`);
  }
  if (otChaptersCount !== 779) {
    errors.push(`Expected 779 OT non-Psalm chapters, got ${otChaptersCount}`);
  }
  if (ntChaptersCount !== 260) {
    errors.push(`Expected 260 NT chapters, got ${ntChaptersCount}`);
  }
  if (psalmChaptersCount !== 150) {
    errors.push(`Expected 150 Psalm chapters, got ${psalmChaptersCount}`);
  }
  if (selahPauseCount !== 6) {
    errors.push(`Expected 6 Selah Pause milestones, got ${selahPauseCount}`);
  }
  if (erasCovered.size !== BIBLICAL_ERAS.length) {
    errors.push(`Expected ${BIBLICAL_ERAS.length} Biblical Eras, covered ${erasCovered.size}`);
  }

  return {
    valid: errors.length === 0,
    totalSessions: schedule.length,
    totalBooksExpected: 66,
    totalBooksCovered: booksCovered.size,
    totalChaptersExpected: 1189,
    totalChaptersScheduled,
    uniqueChaptersScheduled: seenSet.size,
    otChaptersCount,
    ntChaptersCount,
    psalmChaptersCount,
    selahPauseCount,
    erasCoveredCount: erasCovered.size,
    missingChapters,
    duplicateChapters,
    errors,
  };
}

/** Singleton deterministic schedule generated once at startup */
export const SCHEDULE_260: SessionPlan[] = generateSchedule();

/** Startup self-check report exposed for diagnostics & Settings transparency */
export const SCHEDULE_INTEGRITY: ScheduleIntegrityReport =
  validateScheduleIntegrity(SCHEDULE_260);

if (!SCHEDULE_INTEGRITY.valid) {
  throw new Error(
    `Selah365 Schedule Integrity Failure: ${SCHEDULE_INTEGRITY.errors.join(' | ')}`
  );
}

export function getSessionByNumber(sessionNumber: number): SessionPlan {
  const clamped = Math.max(1, Math.min(260, Math.round(sessionNumber)));
  return SCHEDULE_260[clamped - 1];
}

export function getSessionsForWeek(weekNumber: number): SessionPlan[] {
  const clamped = Math.max(1, Math.min(52, Math.round(weekNumber)));
  const start = (clamped - 1) * 5;
  return SCHEDULE_260.slice(start, start + 5);
}

export function getFirstSessionForBook(bookId: string): number {
  const found = SCHEDULE_260.find((s) => s.newBookIds.includes(bookId));
  return found ? found.sessionNumber : 1;
}

const CHAPTER_TO_SESSION_MAP: Record<string, number> = Object.fromEntries(
  SCHEDULE_260.flatMap((session) =>
    session.allChapters.map((ch) => [ch.key, session.sessionNumber] as const)
  )
);

/**
 * Returns the exact session number (1..260) where a specific Bible chapter is read.
 */
export function getSessionNumberForChapter(bookId: string, chapter: number): number {
  return CHAPTER_TO_SESSION_MAP[`${bookId}:${chapter}`] ?? getFirstSessionForBook(bookId);
}

export function formatSessionSummaryEn(session: SessionPlan): string {
  const parts = [
    ...session.otPassages.map((p) => p.labelEn),
    session.ntPassage.labelEn,
  ];
  if (session.psalmPassage) {
    parts.push(session.psalmPassage.labelEn);
  }
  return parts.join(' • ');
}

export function formatSessionSummaryEs(session: SessionPlan): string {
  const parts = [
    ...session.otPassages.map((p) => p.labelEs),
    session.ntPassage.labelEs,
  ];
  if (session.psalmPassage) {
    parts.push(session.psalmPassage.labelEs);
  }
  return parts.join(' • ');
}
