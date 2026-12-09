import type {
  CardMasteryState,
  RecallRating,
  SelahStorageState,
  StudyCard,
} from '../types';
import { addDays, getTodayIso } from './dateUtils';

/**
 * Leitner 4-Box Spaced Repetition intervals (in days).
 * Calm, forgiving spacing optimized for long-term retention over a 1-year study plan.
 */
export const LEITNER_INTERVAL_DAYS: Record<1 | 2 | 3 | 4, number> = {
  1: 0, // Review again soon
  2: 2, // 2 days
  3: 6, // ~1 week
  4: 14, // 2 weeks (Mastered)
};

export const BOX_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Box 1 · New',
  2: 'Box 2 · Familiar',
  3: 'Box 3 · Strong',
  4: 'Box 4 · Mastered',
};

export function createInitialCardMastery(): CardMasteryState {
  return {
    box: 1,
    nextReviewIso: getTodayIso(),
    reviewsCount: 0,
  };
}

/**
 * Computes next Leitner box, next review date, and Mastery XP awarded.
 */
export function evaluateCardRecall(
  current: CardMasteryState | undefined,
  rating: RecallRating,
  todayIso: string = getTodayIso()
): { nextState: CardMasteryState; xpEarned: number } {
  const prevBox = current?.box ?? 1;
  let nextBox: 1 | 2 | 3 | 4 = prevBox;
  let xpEarned = 10;

  if (rating === 'again') {
    nextBox = 1;
    xpEarned = 5;
  } else if (rating === 'good') {
    nextBox = Math.min(4, prevBox + 1) as 1 | 2 | 3 | 4;
    xpEarned = 12;
  } else {
    nextBox = Math.min(4, prevBox + 2) as 1 | 2 | 3 | 4;
    xpEarned = 18;
  }

  const daysUntilNext = LEITNER_INTERVAL_DAYS[nextBox];
  const nextReviewIso = daysUntilNext === 0 ? todayIso : addDays(todayIso, daysUntilNext);

  return {
    nextState: {
      box: nextBox,
      nextReviewIso,
      reviewsCount: (current?.reviewsCount ?? 0) + 1,
      lastReviewedAt: new Date().toISOString(),
    },
    xpEarned,
  };
}

export function isCardDue(
  mastery: CardMasteryState | undefined,
  todayIso: string = getTodayIso()
): boolean {
  if (!mastery) return true;
  return mastery.nextReviewIso <= todayIso;
}

export interface DeckStats {
  total: number;
  dueToday: number;
  mastered: number;
  reviewedAtLeastOnce: number;
  boxCounts: Record<1 | 2 | 3 | 4, number>;
}

export function computeDeckStats(
  cards: StudyCard[],
  masteryMap: Record<string, CardMasteryState>,
  todayIso: string = getTodayIso()
): DeckStats {
  const boxCounts: Record<1 | 2 | 3 | 4, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let dueToday = 0;
  let mastered = 0;
  let reviewedAtLeastOnce = 0;

  for (const card of cards) {
    const m = masteryMap[card.id];
    const box = m?.box ?? 1;
    boxCounts[box] += 1;
    if (isCardDue(m, todayIso)) dueToday += 1;
    if (box === 4) mastered += 1;
    if (m && m.reviewsCount > 0) reviewedAtLeastOnce += 1;
  }

  return {
    total: cards.length,
    dueToday,
    mastered,
    reviewedAtLeastOnce,
    boxCounts,
  };
}

// === CALM EDITORIAL GAMIFICATION: MASTERY XP, RANKS & BADGES ===

export interface ScholarRank {
  level: number;
  title: string;
  minXp: number;
  nextMinXp: number | null;
}

export const SCHOLAR_RANKS: ScholarRank[] = [
  { level: 1, title: 'Seedling Reader', minXp: 0, nextMinXp: 150 },
  { level: 2, title: 'Apprentice Scribe', minXp: 150, nextMinXp: 400 },
  { level: 3, title: 'Story Weaver', minXp: 400, nextMinXp: 800 },
  { level: 4, title: 'Bilingual Bridge-Builder', minXp: 800, nextMinXp: 1400 },
  { level: 5, title: 'Covenant Scholar', minXp: 1400, nextMinXp: 2200 },
  { level: 6, title: 'Selah Pilgrim', minXp: 2200, nextMinXp: null },
];

export interface MilestoneBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface GamificationSummary {
  totalXp: number;
  rank: ScholarRank;
  progressToNextPct: number;
  badges: MilestoneBadge[];
  unlockedBadgesCount: number;
}

export function computeGamificationSummary(
  state: SelahStorageState,
  completedSessionsCount: number,
  completedChaptersCount: number,
  streakBestDays = 0,
  totalActiveDays = 0
): GamificationSummary {
  const quizCorrectCount = Object.values(state.sessions).filter((s) => s.quizCorrect).length;
  const reflectionsCount = Object.values(state.sessions).filter(
    (s) => s.reflectionText.trim().length > 0
  ).length;
  const completedWeeklyReviews = Object.values(state.weeklyReviews).filter((w) => w.completed);
  const perfectWeeklyQuiz = completedWeeklyReviews.some((w) => w.score >= 3);
  const cardReviewSum = Object.values(state.cardMastery).reduce(
    (sum, m) => sum + m.reviewsCount,
    0
  );
  const masteredCardsCount = Object.values(state.cardMastery).filter((m) => m.box >= 3).length;

  const totalXp =
    completedSessionsCount * 50 +
    completedChaptersCount * 5 +
    quizCorrectCount * 15 +
    reflectionsCount * 15 +
    completedWeeklyReviews.length * 60 +
    state.watchedVideoIds.length * 15 +
    state.prayers.length * 15 +
    state.lectioLogs.length * 25 +
    state.drillsCompletedCount * 30 +
    state.bonusXp;

  let rank = SCHOLAR_RANKS[0];
  for (const candidate of SCHOLAR_RANKS) {
    if (totalXp >= candidate.minXp) {
      rank = candidate;
    }
  }

  const progressToNextPct =
    rank.nextMinXp === null
      ? 100
      : Math.min(
          100,
          Math.round(((totalXp - rank.minXp) / (rank.nextMinXp - rank.minXp)) * 100)
        );

  const badges: MilestoneBadge[] = [
    {
      id: 'first-footstep',
      title: 'First Footstep',
      description: 'Complete your first daily reading session.',
      unlocked: completedSessionsCount >= 1,
    },
    {
      id: 'steady-rhythm',
      title: 'Steady Rhythm',
      description: 'Build a 5-day streak (protectors included) or log 5 active days.',
      unlocked: streakBestDays >= 5 || totalActiveDays >= 5,
    },
    {
      id: 'week-one',
      title: 'Week 1 Rhythm',
      description: 'Complete 5 sessions and unlock Weekly Consolidation.',
      unlocked: completedSessionsCount >= 5,
    },
    {
      id: 'bilingual-bridge',
      title: 'Scripture Student',
      description: 'Review at least 5 Bible study cards or finish an OT↔NT or Concepts drill.',
      unlocked: cardReviewSum >= 5 || state.drillsCompletedCount >= 1 || masteredCardsCount >= 3,
    },
    {
      id: 'active-recaller',
      title: 'Active Recaller',
      description: 'Score 3/3 on a Weekly Consolidation quiz or finish 2 practice drills.',
      unlocked: perfectWeeklyQuiz || state.drillsCompletedCount >= 2,
    },
    {
      id: 'deep-listener',
      title: 'Selah Listener',
      description: 'Complete a guided Lectio Divina reflection or add a personal prayer.',
      unlocked: state.lectioLogs.length >= 1 || state.prayers.length >= 1,
    },
    {
      id: 'visual-learner',
      title: 'Visual Explorer',
      description: 'Watch 2 or more BibleProject videos.',
      unlocked: state.watchedVideoIds.length >= 2,
    },
  ];

  return {
    totalXp,
    rank,
    progressToNextPct,
    badges,
    unlockedBadgesCount: badges.filter((b) => b.unlocked).length,
  };
}
