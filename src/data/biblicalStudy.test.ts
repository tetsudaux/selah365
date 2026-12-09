import { describe, expect, it } from 'vitest';
import {
  BIBLICAL_CONCEPTS_BANK,
  BIBLICAL_THEOLOGY_BANK,
  GENRE_ESSENTIALS,
  OT_NT_CONNECTIONS,
} from './biblicalStudyBank';
import { BIBLE_BOOKS, BOOK_BY_ID } from './books';
import {
  BOOK_FIRST_SESSION_MAP,
  BUILTIN_STUDY_CARDS,
  isCardInJourneyScope,
} from './studyDeck';
import { getWeeklyReviewData } from './weeklyReviews';

describe('Selah365 Biblical Study Content, Deck & 52-Week Quizzes Integrity', () => {
  it('covers all 66 Bible books with valid first-session anchors and valid scripture bookIds', () => {
    expect(BIBLE_BOOKS).toHaveLength(66);

    const bookCards = BUILTIN_STUDY_CARDS.filter((c) => c.type === 'BOOK');
    expect(bookCards).toHaveLength(66);

    for (const book of BIBLE_BOOKS) {
      const firstSession = BOOK_FIRST_SESSION_MAP[book.id];
      expect(firstSession).toBeGreaterThanOrEqual(1);
      expect(firstSession).toBeLessThanOrEqual(260);
    }

    // Verify every card's ID is unique and every scriptureRef points to a valid canon book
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

  it('validates all Biblical Theology, Concepts, OT-NT Connections, and 8 Literary Genres', () => {
    expect(BIBLICAL_THEOLOGY_BANK.length).toBeGreaterThanOrEqual(12);
    expect(BIBLICAL_CONCEPTS_BANK.length).toBeGreaterThanOrEqual(10);
    expect(OT_NT_CONNECTIONS.length).toBeGreaterThanOrEqual(15);
    expect(Object.keys(GENRE_ESSENTIALS)).toHaveLength(8);

    for (const conn of OT_NT_CONNECTIONS) {
      expect(BOOK_BY_ID[conn.otBookId]).toBeDefined();
      expect(BOOK_BY_ID[conn.ntBookId]).toBeDefined();
      expect(conn.otChapter).toBeGreaterThanOrEqual(1);
      expect(conn.ntChapter).toBeGreaterThanOrEqual(1);
    }
  });

  it('scaffolds My Journey scope calmly on Session 1 while allowing Full Bible expansion', () => {
    const day1Cards = BUILTIN_STUDY_CARDS.filter((c) => isCardInJourneyScope(c, 1));
    expect(day1Cards.length).toBeGreaterThanOrEqual(12);
    expect(day1Cards.length).toBeLessThan(BUILTIN_STUDY_CARDS.length / 2);

    const endOfYearCards = BUILTIN_STUDY_CARDS.filter((c) => isCardInJourneyScope(c, 260));
    expect(endOfYearCards.length).toBe(BUILTIN_STUDY_CARDS.length);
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

    // Confirm options are genuinely shuffled across 0, 1, 2, 3 (not stuck at index 0)
    expect(correctIndexes.size).toBe(4);
  });
});
