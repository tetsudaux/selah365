import { describe, expect, it } from 'vitest';
import { BUILTIN_STUDY_CARDS } from '../data/studyDeck';
import {
  computeDeckStats,
  computeGamificationSummary,
  evaluateCardRecall,
  isCardDue,
} from './spacedRepetition';
import { createDefaultState } from './storage';

describe('Selah365 Leitner Spaced Repetition & Mastery XP Engine', () => {
  it('promotes and spaces cards across Leitner boxes 1 through 4', () => {
    const today = '2026-12-08';

    // Rating "good" from Box 1 -> Box 2 (2 days later)
    const r1 = evaluateCardRecall(undefined, 'good', today);
    expect(r1.nextState.box).toBe(2);
    expect(r1.nextState.nextReviewIso).toBe('2026-12-10');
    expect(r1.xpEarned).toBe(12);
    expect(isCardDue(r1.nextState, today)).toBe(false);
    expect(isCardDue(r1.nextState, '2026-12-10')).toBe(true);

    // Rating "easy" from Box 2 -> Box 4 (14 days later)
    const r2 = evaluateCardRecall(r1.nextState, 'easy', '2026-12-10');
    expect(r2.nextState.box).toBe(4);
    expect(r2.nextState.nextReviewIso).toBe('2026-12-24');
    expect(r2.xpEarned).toBe(18);

    // Rating "again" resets to Box 1 due today
    const r3 = evaluateCardRecall(r2.nextState, 'again', '2026-12-24');
    expect(r3.nextState.box).toBe(1);
    expect(r3.nextState.nextReviewIso).toBe('2026-12-24');
    expect(r3.xpEarned).toBe(5);
  });

  it('builds a comprehensive study deck covering vocab, Big Story, and all 8 genres', () => {
    expect(BUILTIN_STUDY_CARDS.length).toBeGreaterThanOrEqual(50);
    const stats = computeDeckStats(BUILTIN_STUDY_CARDS, {}, '2026-12-08');
    expect(stats.total).toBe(BUILTIN_STUDY_CARDS.length);
    expect(stats.dueToday).toBe(BUILTIN_STUDY_CARDS.length);
    expect(stats.boxCounts[1]).toBe(BUILTIN_STUDY_CARDS.length);
  });

  it('computes Mastery XP, Scholar Rank, and milestone badges accurately', () => {
    const state = createDefaultState();
    state.drillsCompletedCount = 2;
    state.prayers.push({
      id: 'p1',
      title: 'Gratitude',
      body: 'Thank you for Psalm 1',
      category: 'gratitude',
      createdAt: new Date().toISOString(),
      answered: false,
    });

    const summary = computeGamificationSummary(state, 5, 23);
    expect(summary.totalXp).toBeGreaterThan(300);
    expect(summary.rank.level).toBeGreaterThanOrEqual(2);
    expect(summary.badges.find((b) => b.id === 'first-footstep')?.unlocked).toBe(true);
    expect(summary.badges.find((b) => b.id === 'week-one')?.unlocked).toBe(true);
    expect(summary.badges.find((b) => b.id === 'active-recaller')?.unlocked).toBe(true);
    expect(summary.badges.find((b) => b.id === 'deep-listener')?.unlocked).toBe(true);
  });
});
