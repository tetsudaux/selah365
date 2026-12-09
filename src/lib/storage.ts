import type {
  ActivityType,
  CardMasteryState,
  DailyActivityRecord,
  LectioSessionLog,
  PrayerEntry,
  SelahStorageState,
  SessionUserProgress,
  StudyCard,
  UserSettings,
  WeeklyReviewProgress,
} from '../types';
import { getTodayIso, isValidIsoDate } from './dateUtils';
import { DEFAULT_API_BIBLE_SPANISH_ID } from './rvr60Links';
import { hydrateActivityLogFromLegacyState, VALID_ACTIVITY_TYPES } from './streakEngine';

export const STORAGE_KEY = 'selah365_state_v1';
export const CURRENT_SCHEMA_VERSION = 3;

export interface StorageRepository {
  load(): SelahStorageState;
  save(state: SelahStorageState): void;
  exportJson(state: SelahStorageState): string;
  importJson(rawJson: string): { ok: true; state: SelahStorageState } | { ok: false; error: string };
  reset(): SelahStorageState;
}

export function createDefaultSettings(): UserSettings {
  return {
    theme: 'light',
    readerMode: 'deep_link',
    preferredDeepLink: 'youversion',
    apiBibleKey: '',
    apiBibleVersionId: DEFAULT_API_BIBLE_SPANISH_ID,
    geminiApiKey: '',
    showBilingualPills: true,
  };
}

export function createDefaultState(): SelahStorageState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    activeSessionNumber: 1,
    settings: createDefaultSettings(),
    sessions: {},
    watchedVideoIds: [],
    customVideoIds: {},
    weeklyReviews: {},
    cardMastery: {},
    customCards: [],
    prayers: [],
    lectioLogs: [],
    drillsCompletedCount: 0,
    bonusXp: 0,
    activityLog: {},
  };
}

export function getEmptySessionProgress(): SessionUserProgress {
  return {
    completed: false,
    checkedChapterKeys: [],
    reflectionText: '',
    readingSecondsSpent: 0,
  };
}

function normalizeState(raw: unknown): SelahStorageState {
  const defaults = createDefaultState();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const obj = raw as Partial<SelahStorageState>;
  const settingsObj = (obj.settings ?? {}) as Partial<UserSettings>;

  const mergedSettings: UserSettings = {
    theme: settingsObj.theme === 'dark' ? 'dark' : 'light',
    readerMode:
      settingsObj.readerMode === 'physical' || settingsObj.readerMode === 'api_bible'
        ? settingsObj.readerMode
        : 'deep_link',
    preferredDeepLink:
      settingsObj.preferredDeepLink === 'biblegateway' ? 'biblegateway' : 'youversion',
    apiBibleKey: typeof settingsObj.apiBibleKey === 'string' ? settingsObj.apiBibleKey : '',
    apiBibleVersionId:
      typeof settingsObj.apiBibleVersionId === 'string' && settingsObj.apiBibleVersionId.trim()
        ? settingsObj.apiBibleVersionId
        : DEFAULT_API_BIBLE_SPANISH_ID,
    geminiApiKey: typeof settingsObj.geminiApiKey === 'string' ? settingsObj.geminiApiKey : '',
    showBilingualPills:
      typeof settingsObj.showBilingualPills === 'boolean'
        ? settingsObj.showBilingualPills
        : true,
  };

  const activeSession =
    typeof obj.activeSessionNumber === 'number' && Number.isFinite(obj.activeSessionNumber)
      ? Math.max(1, Math.min(260, Math.round(obj.activeSessionNumber)))
      : 1;

  const sessions: Record<number, SessionUserProgress> = {};
  if (obj.sessions && typeof obj.sessions === 'object') {
    for (const [k, v] of Object.entries(obj.sessions)) {
      const num = Number(k);
      if (num >= 1 && num <= 260 && v && typeof v === 'object') {
        const sp = v as Partial<SessionUserProgress>;
        sessions[num] = {
          completed: Boolean(sp.completed),
          completedAt: typeof sp.completedAt === 'string' ? sp.completedAt : undefined,
          checkedChapterKeys: Array.isArray(sp.checkedChapterKeys)
            ? sp.checkedChapterKeys.filter((x): x is string => typeof x === 'string')
            : [],
          quizSelectedIndex:
            typeof sp.quizSelectedIndex === 'number' ? sp.quizSelectedIndex : undefined,
          quizCorrect: typeof sp.quizCorrect === 'boolean' ? sp.quizCorrect : undefined,
          reflectionText: typeof sp.reflectionText === 'string' ? sp.reflectionText : '',
          readingSecondsSpent:
            typeof sp.readingSecondsSpent === 'number' ? Math.max(0, sp.readingSecondsSpent) : 0,
          customAiGuide: typeof sp.customAiGuide === 'string' ? sp.customAiGuide : undefined,
        };
      }
    }
  }

  const weeklyReviews: Record<number, WeeklyReviewProgress> = {};
  if (obj.weeklyReviews && typeof obj.weeklyReviews === 'object') {
    for (const [k, v] of Object.entries(obj.weeklyReviews)) {
      const wk = Number(k);
      if (wk >= 1 && wk <= 52 && v && typeof v === 'object') {
        const wr = v as Partial<WeeklyReviewProgress>;
        weeklyReviews[wk] = {
          completed: Boolean(wr.completed),
          completedAt: typeof wr.completedAt === 'string' ? wr.completedAt : undefined,
          answers:
            wr.answers && typeof wr.answers === 'object'
              ? (wr.answers as Record<string, number>)
              : {},
          score: typeof wr.score === 'number' ? wr.score : 0,
        };
      }
    }
  }

  const watchedVideoIds = Array.isArray(obj.watchedVideoIds)
    ? Array.from(new Set(obj.watchedVideoIds.filter((x): x is string => typeof x === 'string')))
    : [];

  const customVideoIds: Record<string, string> = {};
  if (obj.customVideoIds && typeof obj.customVideoIds === 'object') {
    for (const [k, v] of Object.entries(obj.customVideoIds)) {
      if (typeof v === 'string' && v.trim()) {
        customVideoIds[k] = v.trim();
      }
    }
  }

  const cardMastery: Record<string, CardMasteryState> = {};
  if (obj.cardMastery && typeof obj.cardMastery === 'object') {
    for (const [k, v] of Object.entries(obj.cardMastery)) {
      if (v && typeof v === 'object') {
        const cm = v as Partial<CardMasteryState>;
        const rawBox = typeof cm.box === 'number' ? cm.box : 1;
        const box = Math.max(1, Math.min(4, Math.round(rawBox))) as 1 | 2 | 3 | 4;
        cardMastery[k] = {
          box,
          nextReviewIso:
            typeof cm.nextReviewIso === 'string' ? cm.nextReviewIso : getTodayIso(),
          reviewsCount: typeof cm.reviewsCount === 'number' ? Math.max(0, cm.reviewsCount) : 0,
          lastReviewedAt: typeof cm.lastReviewedAt === 'string' ? cm.lastReviewedAt : undefined,
        };
      }
    }
  }

  const customCards: StudyCard[] = Array.isArray(obj.customCards)
    ? obj.customCards.filter(
        (c): c is StudyCard =>
          Boolean(c && typeof c === 'object' && typeof c.id === 'string' && typeof c.frontPrompt === 'string')
      )
    : [];

  const prayers: PrayerEntry[] = Array.isArray(obj.prayers)
    ? obj.prayers.filter(
        (p): p is PrayerEntry =>
          Boolean(p && typeof p === 'object' && typeof p.id === 'string' && typeof p.body === 'string')
      )
    : [];

  const lectioLogs: LectioSessionLog[] = Array.isArray(obj.lectioLogs)
    ? obj.lectioLogs.filter(
        (l): l is LectioSessionLog =>
          Boolean(l && typeof l === 'object' && typeof l.id === 'string')
      )
    : [];

  // Normalize v3 activityLog (or seamlessly hydrate from legacy v1/v2 timestamps on upgrade)
  let activityLog: Record<string, DailyActivityRecord> = {};
  if (obj.activityLog && typeof obj.activityLog === 'object') {
    for (const [dateIso, rawRec] of Object.entries(obj.activityLog)) {
      if (!isValidIsoDate(dateIso) || !rawRec || typeof rawRec !== 'object') continue;
      const rec = rawRec as Partial<DailyActivityRecord>;
      const types = Array.isArray(rec.types)
        ? Array.from(
            new Set(
              rec.types.filter(
                (t): t is ActivityType =>
                  typeof t === 'string' && VALID_ACTIVITY_TYPES.has(t as ActivityType)
              )
            )
          )
        : [];
      const count =
        typeof rec.count === 'number' && Number.isFinite(rec.count)
          ? Math.max(0, Math.round(rec.count))
          : types.length;
      if (count > 0) {
        activityLog[dateIso] = {
          dateIso,
          count,
          types: types.length > 0 ? types : ['session'],
        };
      }
    }
  } else {
    activityLog = hydrateActivityLogFromLegacyState({
      sessions,
      cardMastery,
      prayers,
      lectioLogs,
      weeklyReviews,
    });
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    activeSessionNumber: activeSession,
    settings: mergedSettings,
    sessions,
    watchedVideoIds,
    customVideoIds,
    weeklyReviews,
    cardMastery,
    customCards,
    prayers,
    lectioLogs,
    drillsCompletedCount:
      typeof obj.drillsCompletedCount === 'number' ? Math.max(0, obj.drillsCompletedCount) : 0,
    bonusXp: typeof obj.bonusXp === 'number' ? Math.max(0, obj.bonusXp) : 0,
    activityLog,
  };
}

class LocalStorageRepository implements StorageRepository {
  load(): SelahStorageState {
    if (typeof window === 'undefined') {
      return createDefaultState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw) as unknown;
      return normalizeState(parsed);
    } catch {
      return createDefaultState();
    }
  }

  save(state: SelahStorageState): void {
    if (typeof window === 'undefined') return;
    try {
      const payload: SelahStorageState = {
        ...state,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  exportJson(state: SelahStorageState): string {
    return JSON.stringify(
      {
        app: 'Selah365',
        exportedAt: new Date().toISOString(),
        ...state,
        schemaVersion: CURRENT_SCHEMA_VERSION,
      },
      null,
      2
    );
  }

  importJson(
    rawJson: string
  ): { ok: true; state: SelahStorageState } | { ok: false; error: string } {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Backup file does not contain a valid JSON object.' };
      }
      if (
        typeof parsed.schemaVersion !== 'number' &&
        typeof parsed.sessions !== 'object' &&
        typeof parsed.settings !== 'object'
      ) {
        return {
          ok: false,
          error: 'This JSON file does not match the Selah365 backup schema.',
        };
      }
      const normalized = normalizeState(parsed);
      this.save(normalized);
      return { ok: true, state: normalized };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? `Invalid JSON: ${err.message}` : 'Could not parse JSON.',
      };
    }
  }

  reset(): SelahStorageState {
    const fresh = createDefaultState();
    this.save(fresh);
    return fresh;
  }
}

export const storageRepository: StorageRepository = new LocalStorageRepository();
