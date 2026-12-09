import { describe, expect, it } from 'vitest';
import type { SessionUserProgress } from '../types';
import { ALL_BIBLE_PROJECT_VIDEOS } from './bibleProjectRegistry';
import {
  BIBLICAL_CONCEPTS_BANK,
  BIBLICAL_THEOLOGY_BANK,
  GENRE_ESSENTIALS,
  OT_NT_CONNECTIONS,
} from './biblicalStudyBank';
import { BIBLE_BOOKS, BOOK_BY_ID } from './books';
import { SCHEDULE_260, getSessionNumberForChapter } from './scheduleEngine';
import { BOOK_FIRST_SESSION_MAP, BUILTIN_STUDY_CARDS } from './studyDeck';
import { getWeeklyReviewData } from './weeklyReviews';
import {
  computeCompletedStudyScope,
  getUnlockedDrillsData,
  getUnlockedVideos,
  isCardUnlockedByCompletedSessions,
} from '../lib/completedScope';

function makeCompletedSessions(sessionNumbers: number[]): Record<number, SessionUserProgress> {
  const map: Record<number, SessionUserProgress> = {};
  for (const num of sessionNumbers) {
    map[num] = {
      completed: true,
      completedAt: '2026-12-09T10:00:00.000Z',
      checkedChapterKeys: [],
      reflectionText: '',
      readingSecondsSpent: 600,
    };
  }
  return map;
}

describe('Selah365 Biblical Study Content, Strict Completed-Session Gating & 52-Week Quizzes', () => {
  it('covers all 66 Bible books with valid first-session anchors and valid scripture bookIds', () => {
    expect(BIBLE_BOOKS).toHaveLength(66);

    const bookCards = BUILTIN_STUDY_CARDS.filter((c) => c.type === 'BOOK');
    expect(bookCards).toHaveLength(66);

    for (const book of BIBLE_BOOKS) {
      const firstSession = BOOK_FIRST_SESSION_MAP[book.id];
      expect(firstSession).toBeGreaterThanOrEqual(1);
      expect(firstSession).toBeLessThanOrEqual(260);
    }

    const ids = new Set<string>();
    for (const card of BUILTIN_STUDY_CARDS) {
      expect(ids.has(card.id)).toBe(false);
      ids.add(card.id);
      if (card.scriptureRef) {
        expect(BOOK_BY_ID[card.scriptureRef.bookId]).toBeDefined();
        expect(card.scriptureRef.chapter).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('derives exact SCHEDULE_260 session numbers for Theology, Concepts, and OT-NT banks', () => {
    expect(BIBLICAL_THEOLOGY_BANK.length).toBeGreaterThanOrEqual(14);
    expect(BIBLICAL_CONCEPTS_BANK.length).toBeGreaterThanOrEqual(17);
    expect(OT_NT_CONNECTIONS.length).toBeGreaterThanOrEqual(21);
    expect(Object.keys(GENRE_ESSENTIALS)).toHaveLength(8);

    for (const item of BIBLICAL_THEOLOGY_BANK) {
      expect(item.sessionNumber).toBe(
        getSessionNumberForChapter(item.scriptureRef.bookId, item.scriptureRef.chapter)
      );
    }

    for (const item of BIBLICAL_CONCEPTS_BANK) {
      expect(item.sessionNumber).toBe(
        getSessionNumberForChapter(item.scriptureRef.bookId, item.scriptureRef.chapter)
      );
    }

    for (const conn of OT_NT_CONNECTIONS) {
      expect(BOOK_BY_ID[conn.otBookId]).toBeDefined();
      expect(BOOK_BY_ID[conn.ntBookId]).toBeDefined();
      expect(conn.sessionNumber).toBeGreaterThanOrEqual(1);
      expect(conn.sessionNumber).toBeLessThanOrEqual(260);
    }
  });

  it('unlocks ZERO cards, drills, weekly reviews, or videos when no session is completed (even with partial chapter checks)', () => {
    const partialOnly: Record<number, SessionUserProgress> = {
      1: {
        completed: false,
        checkedChapterKeys: ['genesis:1', 'genesis:2', 'matthew:1'],
        reflectionText: 'Started reading',
        readingSecondsSpent: 300,
      },
    };

    const scope = computeCompletedStudyScope(partialOnly);
    const unlockedCards = BUILTIN_STUDY_CARDS.filter((c) =>
      isCardUnlockedByCompletedSessions(c, scope)
    );
    const drills = getUnlockedDrillsData(scope);
    const videos = getUnlockedVideos(scope);

    expect(scope.completedCount).toBe(0);
    expect(scope.completedWeeks).toEqual([]);
    expect(unlockedCards).toHaveLength(0);
    expect(drills.canPlayOtNt).toBe(false);
    expect(drills.canPlayConcepts).toBe(false);
    expect(drills.canPlayBooksGenres).toBe(false);
    expect(drills.canPlayTimeline).toBe(false);
    expect(videos).toHaveLength(0);
  });

  it('unlocks strictly Session 1 content when ONLY Session 1 is completed', () => {
    const scope = computeCompletedStudyScope(makeCompletedSessions([1]));
    const unlockedCards = BUILTIN_STUDY_CARDS.filter((c) =>
      isCardUnlockedByCompletedSessions(c, scope)
    );
    const drills = getUnlockedDrillsData(scope);
    const videos = getUnlockedVideos(scope);

    expect(Array.from(scope.completedBookIds).sort()).toEqual([
      'genesis',
      'matthew',
      'psalms',
    ]);
    expect(Array.from(scope.completedGenres).sort()).toEqual([
      'Gospel',
      'Narrative',
      'Poetry',
    ]);
    expect(Array.from(scope.completedEraIds)).toEqual(['era-1']);
    expect(scope.completedWeeks).toEqual([]);

    // Zero cards from Session 2+ or uncompleted books/genres/eras
    expect(unlockedCards.length).toBeGreaterThanOrEqual(12);
    for (const card of unlockedCards) {
      if (card.unlockBookId) {
        expect(scope.completedBookIds.has(card.unlockBookId)).toBe(true);
      } else if (card.unlockGenre) {
        expect(scope.completedGenres.has(card.unlockGenre)).toBe(true);
      } else if (card.unlockEraId) {
        expect(card.unlockEraId).toBe('era-1');
      } else {
        expect(card.sessionNumber).toBe(1);
      }
    }

    // Drills: OT↔NT, Concepts, Books & Genres playable from S1; Timeline waits for Era 2
    expect(drills.canPlayOtNt).toBe(true);
    expect(drills.otNtConnections.every((c) => c.sessionNumber === 1)).toBe(true);
    expect(drills.canPlayConcepts).toBe(true);
    expect(drills.concepts.every((c) => c.sessionNumber === 1)).toBe(true);
    expect(drills.canPlayBooksGenres).toBe(true);
    expect(drills.books.map((b) => b.id).sort()).toEqual(['genesis', 'matthew', 'psalms']);
    expect(drills.canPlayTimeline).toBe(false);

    // Videos: strictly Session 1 videos only
    expect(videos.length).toBeGreaterThanOrEqual(6);
    for (const v of videos) {
      expect(v.recommendedSession).toBe(1);
    }
  });

  it('unlocks Week 1 and Timeline drill once Sessions 1–5 are completed, with zero Session 6+ leaks', () => {
    const scope = computeCompletedStudyScope(makeCompletedSessions([1, 2, 3, 4, 5]));
    const drills = getUnlockedDrillsData(scope);
    const videos = getUnlockedVideos(scope);

    expect(scope.completedWeeks).toEqual([1]);
    expect(Array.from(scope.completedEraIds).sort()).toEqual(['era-1', 'era-2']);
    expect(drills.canPlayTimeline).toBe(true);
    expect(drills.eras.map((e) => e.id).sort()).toEqual(['era-1', 'era-2']);
    expect(videos.every((v) => (v.recommendedSession ?? 1) <= 5)).toBe(true);
  });

  it('supports non-sequential completion without leaking skipped earlier sessions', () => {
    // Session 31 reads Leviticus 1–3 (Law, era-4), Mark 3 (Gospel), Psalm 19 (Poetry)
    const scope = computeCompletedStudyScope(makeCompletedSessions([31]));
    const unlockedCards = BUILTIN_STUDY_CARDS.filter((c) =>
      isCardUnlockedByCompletedSessions(c, scope)
    );
    const drills = getUnlockedDrillsData(scope);

    expect(scope.completedBookIds.has('leviticus')).toBe(true);
    expect(scope.completedBookIds.has('genesis')).toBe(false);
    expect(scope.completedGenres.has('Law')).toBe(true);
    expect(scope.completedGenres.has('Narrative')).toBe(false);
    expect(Array.from(scope.completedEraIds)).toEqual(['era-4']);
    expect(unlockedCards.some((c) => c.id === 'book-card-genesis')).toBe(false);
    expect(unlockedCards.some((c) => c.id === 'book-card-leviticus')).toBe(true);
    expect(unlockedCards.some((c) => c.id === 'story-s1')).toBe(false);
    expect(drills.canPlayBooksGenres).toBe(true);
    expect(drills.books.some((b) => b.id === 'genesis')).toBe(false);
  });

  it('unlocks 100% of built-in cards, 52 weeks, 16 eras, 66 books, and all BibleProject videos at 260/260', () => {
    const all260 = makeCompletedSessions(SCHEDULE_260.map((s) => s.sessionNumber));
    const scope = computeCompletedStudyScope(all260);
    const unlockedCards = BUILTIN_STUDY_CARDS.filter((c) =>
      isCardUnlockedByCompletedSessions(c, scope)
    );
    const drills = getUnlockedDrillsData(scope);
    const videos = getUnlockedVideos(scope);

    expect(scope.completedCount).toBe(260);
    expect(scope.completedWeeks).toHaveLength(52);
    expect(unlockedCards).toHaveLength(BUILTIN_STUDY_CARDS.length);
    expect(drills.books).toHaveLength(66);
    expect(drills.eras).toHaveLength(16);
    expect(drills.genres).toHaveLength(8);
    expect(videos).toHaveLength(ALL_BIBLE_PROJECT_VIDEOS.length);
  });

  it('generates valid, shuffled biblical-study quizzes across all 52 weeks with zero schedule trivia', () => {
    const correctIndexes = new Set<number>();

    for (let wk = 1; wk <= 52; wk++) {
      const review = getWeeklyReviewData(wk);
      expect(review.weekNumber).toBe(wk);
      expect(review.questions).toHaveLength(3);

      for (const q of review.questions) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.question.toLowerCase()).not.toContain('reading combination');
        correctIndexes.add(q.correctIndex);
      }
    }

    expect(correctIndexes.size).toBe(4);
  });
});
