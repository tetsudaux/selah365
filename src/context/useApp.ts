import { createContext, useContext } from 'react';
import type {
  NavRoute,
  PrayerCategory,
  RecallRating,
  ReviewTab,
  SelahStorageState,
  SessionUserProgress,
  StreakSummary,
  StudyCard,
  UserSettings,
  WeeklyReviewProgress,
} from '../types';
import type { DeckStats, GamificationSummary } from '../lib/spacedRepetition';
import type { CloudSyncStatus, CloudUserProfile } from '../lib/firebaseSync';
import type { CompletedStudyScope } from '../lib/completedScope';

export interface AppContextValue {
  state: SelahStorageState;
  route: NavRoute;
  navigate: (next: NavRoute, options?: { reviewTab?: ReviewTab }) => void;
  reviewTab: ReviewTab;
  setReviewTab: (tab: ReviewTab) => void;
  activeSessionNumber: number;
  setActiveSessionNumber: (sessionNum: number) => void;
  jumpToSession: (sessionNum: number) => void;
  getSessionProgress: (sessionNum: number) => SessionUserProgress;
  toggleChapterChecked: (sessionNum: number, chapterKey: string) => void;
  checkAllSessionChapters: (sessionNum: number) => void;
  recordQuizAnswer: (sessionNum: number, selectedIndex: number, isCorrect: boolean) => void;
  saveReflection: (sessionNum: number, text: string) => void;
  addReadingSeconds: (sessionNum: number, deltaSeconds: number) => void;
  completeSession: (sessionNum: number) => void;
  uncompleteSession: (sessionNum: number) => void;
  saveCustomAiGuide: (sessionNum: number, markdown: string) => void;
  toggleVideoWatched: (videoId: string) => void;
  setCustomVideoId: (videoId: string, youtubeId: string | null) => void;
  saveWeeklyReview: (weekNumber: number, progress: WeeklyReviewProgress) => void;
  // Pedagogical Study Deck & Drills (strictly completed-session scoped)
  completedScope: CompletedStudyScope;
  allStudyCards: StudyCard[];
  unlockedStudyCards: StudyCard[];
  deckStats: DeckStats;
  reviewStudyCard: (cardId: string, rating: RecallRating) => number;
  addCustomStudyCard: (input: {
    frontPrompt: string;
    backAnswer: string;
    backExplanation: string;
    rootOrRef?: string;
    sessionNumber?: number;
  }) => void;
  deleteCustomStudyCard: (cardId: string) => void;
  recordDrillComplete: (xpBonus?: number) => void;
  // Reflection, Prayer & Word Meditation
  reflectCardId: string | null;
  setReflectCardId: (cardId: string | null) => void;
  openReflectWithCard: (cardId: string) => void;
  addPrayer: (input: {
    title: string;
    body: string;
    category: PrayerCategory;
    sessionNumber?: number;
    passageRef?: string;
  }) => void;
  togglePrayerAnswered: (prayerId: string, answeredNote?: string) => void;
  deletePrayer: (prayerId: string) => void;
  logLectioSession: (input: {
    sessionNumber: number;
    passageRef: string;
    anchorWord: string;
    meditationNote?: string;
    prayerText: string;
    sourceKind?: 'today' | 'review';
  }) => void;
  // Cloud Sync (Firebase Google Auth + Firestore)
  cloudUser: CloudUserProfile | null;
  cloudStatus: CloudSyncStatus;
  cloudError: string | null;
  lastCloudSyncAt: string | null;
  firebaseConfigSource: 'runtime' | 'env' | 'none';
  firebaseProjectId: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutGoogle: () => Promise<void>;
  syncCloudNow: () => Promise<void>;
  configureFirebaseRuntime: (
    rawConfig: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  clearFirebaseRuntime: () => Promise<void>;
  // Settings & Portable State
  updateSettings: (partial: Partial<UserSettings>) => void;
  toggleTheme: () => void;
  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => { ok: true } | { ok: false; error: string };
  resetAllProgress: () => void;
  // Zero-Guilt Streak & Rhythm Drawer
  streakDrawerOpen: boolean;
  setStreakDrawerOpen: (open: boolean) => void;
  streak: StreakSummary;
  // Derived Progress & Calm Gamification
  completedSessionsCount: number;
  completedChaptersCount: number;
  nextUncompletedSessionNumber: number;
  unlockedReviewWeeks: number[];
  uncompletedReviewWeeks: number[];
  gamification: GamificationSummary;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
