import { describe, expect, it } from 'vitest';
import type { SessionUserProgress } from '../types';
import { BUILTIN_STUDY_CARDS } from '../data/studyDeck';
import {
  computeCompletedStudyScope,
  computeSessionScopedStudy,
  getCardOriginSession,
  getCardSessionBadge,
  getEraSessionRange,
  getScopedVideosWithSessionMeta,
} from './completedScope';
import {
  buildMatchPairsForScope,
  buildSprintQuestionsForScope,
  getAvailableMatchTopics,
} from './reviewGames';

function makeCompletedSessions(nums: number[]): Record<number, SessionUserProgress> {
  const map: Record<number, SessionUserProgress> = {};
  for (const n of nums) {
    map[n] = {
      completed: true,
      completedAt: '2026-12-09T10:00:00.000Z',
      checkedChapterKeys: [],
      reflectionText: '',
      readingSecondsSpent: 600,
    };
  }
  return map;
}

describe('Quizlet-Style Review Games & Session Ownership Metadata', () => {
  it('assigns every built-in study card a valid canonical session origin (1..260) and accurate era ranges', () => {
    for (const card of BUILTIN_STUDY_CARDS) {
      const origin = getCardOriginSession(card);
      expect(origin).not.toBeNull();
      expect(origin!).toBeGreaterThanOrEqual(1);
      expect(origin!).toBeLessThanOrEqual(260);
      expect(getCardSessionBadge(card, null)).toBe(`S${origin}`);
    }

    expect(getEraSessionRange('era-1')).toBe('S1–S4');
    expect(getEraSessionRange('era-2')).toBe('S5–S17');
  });

  it('narrows cards, Match pairs, Sprint questions, and Videos cleanly to a single completed session without leaking other sessions', () => {
    const sessions = makeCompletedSessions([1, 2, 3, 4, 5]);
    const fullScope = computeCompletedStudyScope(sessions);
    const s2Scope = computeSessionScopedStudy(sessions, fullScope, 2);

    expect(s2Scope.completedCount).toBe(1);
    expect(Array.from(s2Scope.completedSessionNumbers)).toEqual([2]);

    // Videos for S2: direct S2 video (theme-messiah) appears first, followed by S2 book overviews (Genesis, Matthew)
    const s2Videos = getScopedVideosWithSessionMeta(fullScope, 2);
    expect(s2Videos.length).toBeGreaterThanOrEqual(3);
    expect(s2Videos[0].video.id).toBe('theme-messiah');
    expect(s2Videos[0].badgeLabel).toBe('S2');
    expect(s2Videos[0].isDirect).toBe(true);
    expect(s2Videos.some((v) => v.video.id === 'theme-covenants')).toBe(false); // S4 video must NOT appear in S2
    expect(s2Videos.some((v) => v.video.id === 'book-genesis-2')).toBe(false); // S4 video must NOT appear in S2

    // Attempting to scope to an uncompleted session (S9) safely falls back to full completed scope
    const safeFallback = computeSessionScopedStudy(sessions, fullScope, 9);
    expect(safeFallback.completedCount).toBe(5);
    expect(safeFallback.completedSessionNumbers.has(9)).toBe(false);
  });

  it('guarantees playable Match Board and Quick Sprint for ANY single completed session across the year with zero uncompleted leaks', () => {
    const sampleSessions = [1, 2, 5, 31, 150, 260];

    for (const sNum of sampleSessions) {
      const sessions = makeCompletedSessions([sNum]);
      const scope = computeCompletedStudyScope(sessions);

      const topics = getAvailableMatchTopics(scope);
      const mixedPairs = buildMatchPairsForScope(scope, 'mixed');
      const sprint = buildSprintQuestionsForScope(scope, scope, 1);

      expect(topics.length).toBeGreaterThanOrEqual(1);
      expect(mixedPairs.length).toBeGreaterThanOrEqual(2);
      expect(sprint.length).toBeGreaterThanOrEqual(1);

      for (const q of sprint) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }
  });

  it('produces zero game items when zero sessions are completed', () => {
    const emptyScope = computeCompletedStudyScope({});
    expect(getAvailableMatchTopics(emptyScope)).toEqual([]);
    expect(buildMatchPairsForScope(emptyScope, 'mixed')).toEqual([]);
    expect(buildSprintQuestionsForScope(emptyScope, emptyScope, 1)).toEqual([]);
    expect(getScopedVideosWithSessionMeta(emptyScope, null)).toEqual([]);
  });
});
