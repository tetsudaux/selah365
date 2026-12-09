import type {
  CardMasteryState,
  LectioSessionLog,
  PrayerEntry,
  SelahStorageState,
  SessionUserProgress,
  StudyCard,
  WeeklyReviewProgress,
} from '../types';
import { CURRENT_SCHEMA_VERSION } from './storage';
import { mergeActivityLogs } from './streakEngine';

/**
 * Removes device-local third-party API keys before pushing state to Cloud Firestore.
 * All reading progress, reflections, prayers, flashcards, XP, and preferences sync securely.
 */
export function stripLocalSecretsForCloud(state: SelahStorageState): SelahStorageState {
  return {
    ...state,
    settings: {
      ...state.settings,
      apiBibleKey: '',
      geminiApiKey: '',
    },
  };
}

function isNewerIso(a?: string, b?: string): boolean {
  if (!a) return false;
  if (!b) return true;
  return a > b;
}

function mergeSessionProgress(
  local: SessionUserProgress | undefined,
  cloud: SessionUserProgress | undefined,
  localIsNewer: boolean
): SessionUserProgress {
  if (!local) return cloud!;
  if (!cloud) return local;

  const checkedChapterKeys = Array.from(
    new Set([...local.checkedChapterKeys, ...cloud.checkedChapterKeys])
  );

  const completed = local.completed || cloud.completed;
  const completedAt =
    local.completedAt && cloud.completedAt
      ? local.completedAt < cloud.completedAt
        ? local.completedAt
        : cloud.completedAt
      : local.completedAt ?? cloud.completedAt;

  const localNote = local.reflectionText.trim();
  const cloudNote = cloud.reflectionText.trim();
  let reflectionText = local.reflectionText;
  if (!localNote && cloudNote) {
    reflectionText = cloud.reflectionText;
  } else if (localNote && cloudNote && localNote !== cloudNote) {
    reflectionText = localIsNewer ? local.reflectionText : cloud.reflectionText;
  }

  return {
    completed,
    completedAt,
    checkedChapterKeys,
    quizSelectedIndex:
      local.quizCorrect && !cloud.quizCorrect
        ? local.quizSelectedIndex
        : cloud.quizCorrect && !local.quizCorrect
        ? cloud.quizSelectedIndex
        : localIsNewer
        ? local.quizSelectedIndex ?? cloud.quizSelectedIndex
        : cloud.quizSelectedIndex ?? local.quizSelectedIndex,
    quizCorrect:
      local.quizCorrect || cloud.quizCorrect
        ? true
        : local.quizCorrect ?? cloud.quizCorrect,
    reflectionText,
    readingSecondsSpent: Math.max(local.readingSecondsSpent, cloud.readingSecondsSpent),
    customAiGuide: localIsNewer
      ? local.customAiGuide ?? cloud.customAiGuide
      : cloud.customAiGuide ?? local.customAiGuide,
  };
}

function mergeCardMastery(
  local: CardMasteryState | undefined,
  cloud: CardMasteryState | undefined
): CardMasteryState {
  if (!local) return cloud!;
  if (!cloud) return local;
  if (local.reviewsCount !== cloud.reviewsCount) {
    return local.reviewsCount > cloud.reviewsCount ? local : cloud;
  }
  return isNewerIso(local.lastReviewedAt, cloud.lastReviewedAt) ? local : cloud;
}

function mergeById<T extends { id: string }>(primary: T[], secondary: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of primary) {
    map.set(item.id, item);
  }
  for (const item of secondary) {
    if (!map.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values());
}

function mergePrayers(local: PrayerEntry[], cloud: PrayerEntry[]): PrayerEntry[] {
  const map = new Map<string, PrayerEntry>();
  for (const p of cloud) {
    map.set(p.id, p);
  }
  for (const p of local) {
    const existing = map.get(p.id);
    if (!existing) {
      map.set(p.id, p);
    } else {
      map.set(p.id, {
        ...existing,
        ...p,
        answered: existing.answered || p.answered,
        answeredAt: existing.answeredAt ?? p.answeredAt,
        answeredNote: p.answeredNote ?? existing.answeredNote,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Conflict-free multi-device merge between localStorage state and Cloud Firestore state.
 * Preserves progress made offline across phone and desktop while keeping local API keys on-device.
 */
export function mergeSelahStates(
  local: SelahStorageState,
  cloud: SelahStorageState
): SelahStorageState {
  const localIsNewer = isNewerIso(local.updatedAt, cloud.updatedAt);

  // Merge sessions (1..260)
  const sessions: Record<number, SessionUserProgress> = {};
  const sessionKeys = new Set([
    ...Object.keys(local.sessions).map(Number),
    ...Object.keys(cloud.sessions).map(Number),
  ]);
  for (const num of sessionKeys) {
    sessions[num] = mergeSessionProgress(local.sessions[num], cloud.sessions[num], localIsNewer);
  }

  // Merge weekly reviews (1..52)
  const weeklyReviews: Record<number, WeeklyReviewProgress> = {};
  const weekKeys = new Set([
    ...Object.keys(local.weeklyReviews).map(Number),
    ...Object.keys(cloud.weeklyReviews).map(Number),
  ]);
  for (const wk of weekKeys) {
    const l = local.weeklyReviews[wk];
    const c = cloud.weeklyReviews[wk];
    if (!l) {
      weeklyReviews[wk] = c;
    } else if (!c) {
      weeklyReviews[wk] = l;
    } else if (l.completed !== c.completed) {
      weeklyReviews[wk] = l.completed ? l : c;
    } else {
      weeklyReviews[wk] = l.score >= c.score ? l : c;
    }
  }

  // Merge card mastery
  const cardMastery: Record<string, CardMasteryState> = {};
  const cardIds = new Set([...Object.keys(local.cardMastery), ...Object.keys(cloud.cardMastery)]);
  for (const id of cardIds) {
    cardMastery[id] = mergeCardMastery(local.cardMastery[id], cloud.cardMastery[id]);
  }

  const customCards: StudyCard[] = mergeById(
    localIsNewer ? local.customCards : cloud.customCards,
    localIsNewer ? cloud.customCards : local.customCards
  );

  const lectioLogs: LectioSessionLog[] = mergeById(
    localIsNewer ? local.lectioLogs : cloud.lectioLogs,
    localIsNewer ? cloud.lectioLogs : local.lectioLogs
  ).sort((a, b) => b.id.localeCompare(a.id));

  const prayers = mergePrayers(local.prayers, cloud.prayers);

  const watchedVideoIds = Array.from(
    new Set([...local.watchedVideoIds, ...cloud.watchedVideoIds])
  );

  const customVideoIds = localIsNewer
    ? { ...cloud.customVideoIds, ...local.customVideoIds }
    : { ...local.customVideoIds, ...cloud.customVideoIds };

  const newerSettings = localIsNewer ? local.settings : cloud.settings;

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    activeSessionNumber: localIsNewer
      ? Math.max(local.activeSessionNumber, cloud.activeSessionNumber)
      : cloud.activeSessionNumber,
    settings: {
      ...newerSettings,
      // Always preserve device-local third-party API keys
      apiBibleKey: local.settings.apiBibleKey || cloud.settings.apiBibleKey || '',
      geminiApiKey: local.settings.geminiApiKey || cloud.settings.geminiApiKey || '',
    },
    sessions,
    watchedVideoIds,
    customVideoIds,
    weeklyReviews,
    cardMastery,
    customCards,
    prayers,
    lectioLogs,
    drillsCompletedCount: Math.max(local.drillsCompletedCount, cloud.drillsCompletedCount),
    bonusXp: Math.max(local.bonusXp, cloud.bonusXp),
    activityLog: mergeActivityLogs(local.activityLog, cloud.activityLog),
  };
}
