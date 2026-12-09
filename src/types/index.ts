export type Testament = 'OT' | 'NT';

export type LiteraryGenre =
  | 'Narrative'
  | 'Law'
  | 'Poetry'
  | 'Wisdom'
  | 'Prophecy'
  | 'Gospel'
  | 'Epistle'
  | 'Apocalyptic';

export type HistoricalMovement =
  | 'Creation & Patriarchs'
  | 'Exodus & Law'
  | 'Conquest & Judges'
  | 'United Kingdom'
  | 'Wisdom'
  | 'Divided Kingdom & Prophets'
  | 'Exile & Return'
  | 'Psalms'
  | 'Gospels & Acts'
  | 'Epistles & Revelation';

export interface BibleBook {
  id: string;
  orderCanonical: number;
  usfm: string;
  nameEn: string;
  nameEs: string;
  testament: Testament;
  chapters: number;
  genre: LiteraryGenre;
  movement: HistoricalMovement;
  eraId: string;
  shortSummaryEn: string;
  authorTraditionEn: string;
}

export interface BiblicalEra {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  movement: HistoricalMovement;
  timeframe: string;
  description: string;
  keyTheme: string;
}

export interface ChapterRef {
  bookId: string;
  chapter: number;
  /** Unique key like "genesis:1" */
  key: string;
}

export interface PassageGroup {
  track: 'OT' | 'NT' | 'PSALMS';
  bookId: string;
  bookNameEn: string;
  bookNameEs: string;
  usfm: string;
  genre: LiteraryGenre;
  chapters: ChapterRef[];
  labelEn: string;
  labelEs: string;
}

export interface SelahPauseNote {
  pauseIndex: number;
  title: string;
  subtitle: string;
  prompt: string;
}

export interface SessionPlan {
  sessionNumber: number; // 1..260
  weekNumber: number; // 1..52
  dayOfWeek: 1 | 2 | 3 | 4 | 5; // Mon..Fri
  eraId: string;
  movement: HistoricalMovement;
  estimatedMinutes: number;
  otPassages: PassageGroup[];
  ntPassage: PassageGroup;
  psalmPassage: PassageGroup | null;
  selahPause: SelahPauseNote | null;
  allChapters: ChapterRef[];
  newBookIds: string[];
  newGenres: LiteraryGenre[];
  specialVideoIds: string[];
}

export type VideoCategory = 'BOOK_OVERVIEW' | 'HOW_TO_READ' | 'THEME_WORD_STUDY';

export interface BibleProjectVideo {
  id: string;
  title: string;
  category: VideoCategory;
  duration: string;
  description: string;
  youtubeId: string | null;
  searchUrl: string;
  bookId?: string;
  genre?: LiteraryGenre;
  themeTag?: string;
  recommendedSession?: number;
}

export interface BilingualTerm {
  termEs: string;
  literalOrArchaismsNote?: string;
  meaningEn: string;
  hebrewOrGreekRoot?: string;
  contextExample: string;
}

export interface ComprehensionCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SessionStudyGuide {
  sessionNumber: number;
  isCurated: boolean;
  title: string;
  primaryGenre: LiteraryGenre;
  genreTip: string;
  bigStoryContext: [string, string];
  watchFor: [string, string];
  bilingualBridge: BilingualTerm[];
  keyTakeaway: string;
  bigStoryConnection: string;
  goDeeperNote: string;
  comprehensionCheck: ComprehensionCheck;
  reflectionPrompt: string;
  suggestedThemeVideoId?: string;
}

export interface WeeklyQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WeeklyReviewData {
  weekNumber: number;
  title: string;
  isCurated: boolean;
  storyRecap: string;
  bigStoryThread: string;
  spanishSpotlight: {
    termEs: string;
    meaningEn: string;
    takeaway: string;
  };
  questions: WeeklyQuizQuestion[];
}

// === PEDAGOGY: SPACED REPETITION FLASHCARDS & BIBLICAL STUDY ===
export type StudyCardType = 'VOCAB' | 'THEOLOGY' | 'BOOK' | 'BIG_STORY' | 'GENRE' | 'CUSTOM';
export type RecallRating = 'again' | 'good' | 'easy';

export interface ScriptureAnchorRef {
  bookId: string;
  chapter: number;
  labelEs: string;
}

export interface StudyCard {
  id: string;
  type: StudyCardType;
  frontPrompt: string;
  frontSublabel: string;
  backAnswer: string;
  backExplanation: string;
  rootOrRef?: string;
  scriptureRef?: ScriptureAnchorRef;
  sessionNumber?: number;
  /** Unlocks when any completed session includes this canonical book */
  unlockBookId?: string;
  /** Unlocks when any completed session includes this literary genre */
  unlockGenre?: LiteraryGenre;
  /** Unlocks when any completed session belongs to this Biblical Era */
  unlockEraId?: string;
  isCustom?: boolean;
}

export interface OtNtConnection {
  id: string;
  otTitle: string;
  otRefEs: string;
  otBookId: string;
  otChapter: number;
  ntTitle: string;
  ntRefEs: string;
  ntBookId: string;
  ntChapter: number;
  explanation: string;
  theme: string;
  sessionNumber: number;
}

export interface CardMasteryState {
  box: 1 | 2 | 3 | 4; // Leitner Box 1 (New) -> Box 4 (Mastered)
  nextReviewIso: string; // YYYY-MM-DD
  reviewsCount: number;
  lastReviewedAt?: string;
}

// === REFLECTION: SCRIPTURE MEDITATION & PRAYER ===
export type PrayerCategory = 'adoration' | 'gratitude' | 'guidance' | 'intercession' | 'lament';

export interface PrayerEntry {
  id: string;
  title: string;
  body: string;
  category: PrayerCategory;
  createdAt: string;
  sessionNumber?: number;
  /** Exact Scripture passage or Study Card this prayer grew out of (e.g. "Génesis 1–3 · Salmos 1") */
  passageRef?: string;
  answered: boolean;
  answeredAt?: string;
  answeredNote?: string;
}

export interface LectioSessionLog {
  id: string;
  dateIso: string;
  sessionNumber: number;
  passageRef: string;
  anchorWord: string;
  meditationNote?: string;
  prayerText: string;
  sourceKind?: 'today' | 'review';
}

// === NAVIGATION & APP STATE ===
export type ReaderMode = 'deep_link' | 'physical' | 'api_bible';
export type ThemeMode = 'light' | 'dark';
export type NavRoute = 'today' | 'review' | 'reflect' | 'roadmap' | 'settings';
export type ReviewTab = 'cards' | 'drills' | 'weekly' | 'library';

export interface SessionUserProgress {
  completed: boolean;
  completedAt?: string;
  checkedChapterKeys: string[];
  quizSelectedIndex?: number;
  quizCorrect?: boolean;
  reflectionText: string;
  readingSecondsSpent: number;
  customAiGuide?: string;
}

export interface WeeklyReviewProgress {
  completed: boolean;
  completedAt?: string;
  answers: Record<string, number>;
  score: number;
}

// === ZERO-GUILT STREAK & DAILY ACTIVITY RHYTHM ===
export type ActivityType =
  | 'chapter'
  | 'session'
  | 'quiz'
  | 'reflection'
  | 'video'
  | 'flashcard'
  | 'drill'
  | 'weekly_review'
  | 'prayer'
  | 'meditation';

export interface DailyActivityRecord {
  dateIso: string; // YYYY-MM-DD (local calendar date)
  count: number;
  types: ActivityType[];
}

export type StreakDayState = 'active' | 'protected' | 'rest' | 'today_open';

export interface StreakDaySnapshot {
  dateIso: string;
  dayShort: string;
  dayNum: number;
  isToday: boolean;
  state: StreakDayState;
  activityCount: number;
  activityTypes: ActivityType[];
}

export type StreakStatus = 'ready' | 'active_today' | 'pending_today' | 'protected' | 'rested';

export interface StreakSummary {
  currentStreak: number;
  bestStreak: number;
  totalActiveDays: number;
  isActiveToday: boolean;
  todayActivityCount: number;
  todayActivityTypes: ActivityType[];
  protectorsAvailable: number;
  maxProtectors: number;
  protectedDaysInCurrentStreak: number;
  daysUntilNextProtector: number;
  status: StreakStatus;
  recentDays: StreakDaySnapshot[];
}

export interface UserSettings {
  theme: ThemeMode;
  readerMode: ReaderMode;
  preferredDeepLink: 'youversion' | 'biblegateway';
  apiBibleKey: string;
  apiBibleVersionId: string;
  geminiApiKey: string;
  showBilingualPills: boolean;
}

export interface SelahStorageState {
  schemaVersion: number;
  updatedAt: string;
  activeSessionNumber: number;
  settings: UserSettings;
  sessions: Record<number, SessionUserProgress>;
  watchedVideoIds: string[];
  customVideoIds: Record<string, string>;
  weeklyReviews: Record<number, WeeklyReviewProgress>;
  // v2 Pedagogical & Contemplative Extensions
  cardMastery: Record<string, CardMasteryState>;
  customCards: StudyCard[];
  prayers: PrayerEntry[];
  lectioLogs: LectioSessionLog[];
  drillsCompletedCount: number;
  bonusXp: number;
  // v3 Event-Sourced Zero-Guilt Streak Activity Log
  activityLog: Record<string, DailyActivityRecord>;
}
