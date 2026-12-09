import type {
  BibleBook,
  BibleProjectVideo,
  BiblicalEra,
  LiteraryGenre,
  OtNtConnection,
  SessionUserProgress,
  StudyCard,
} from '../types';
import {
  ALL_BIBLE_PROJECT_VIDEOS,
  PRIMARY_GENRE_VIDEO_ID,
  getVideosForSession,
} from '../data/bibleProjectRegistry';
import {
  BIBLICAL_CONCEPTS_BANK,
  OT_NT_CONNECTIONS,
  type BiblicalConceptEntry,
} from '../data/biblicalStudyBank';
import { BIBLE_BOOKS } from '../data/books';
import { BIBLICAL_ERAS } from '../data/eras';
import {
  SCHEDULE_260,
  getFirstSessionForBook,
  getSessionByNumber,
  getSessionsForWeek,
} from '../data/scheduleEngine';
import { getStudyGuideForSession } from '../data/studyGuides';

export interface CompletedStudyScope {
  /** Exact session numbers marked completed === true */
  completedSessionNumbers: Set<number>;
  /** Sorted ascending list of completed session numbers */
  completedSessions: number[];
  /** Total number of fully completed sessions */
  completedCount: number;
  /** Exact chapter keys ("bookId:chapter") from completed sessions */
  completedChapterKeys: Set<string>;
  /** Canonical book IDs read in at least one completed session */
  completedBookIds: Set<string>;
  /** Literary genres encountered in at least one completed session */
  completedGenres: Set<LiteraryGenre>;
  /** Biblical Eras encountered in at least one completed session */
  completedEraIds: Set<string>;
  /** Weeks (1..52) where ALL 5 sessions are completed */
  completedWeeks: number[];
  /** BibleProject video IDs strictly tied to completed sessions */
  completedVideoIds: Set<string>;
}

export interface UnlockedDrillsData {
  otNtConnections: OtNtConnection[];
  concepts: BiblicalConceptEntry[];
  eras: BiblicalEra[];
  books: BibleBook[];
  genres: LiteraryGenre[];
  canPlayOtNt: boolean;
  canPlayConcepts: boolean;
  canPlayTimeline: boolean;
  canPlayBooksGenres: boolean;
}

export interface ScopedVideoItem {
  video: BibleProjectVideo;
  /** Canonical session where this video first appears */
  originSession: number;
  /** Clean badge shown on the video card (e.g. "S1" or "S1 · in S3") */
  badgeLabel: string;
  /** True when the video is directly introduced in the selected session (or in All mode) */
  isDirect: boolean;
}

const FIRST_SESSION_FOR_GENRE: Record<LiteraryGenre, number> = (() => {
  const map = {} as Record<LiteraryGenre, number>;
  for (const session of SCHEDULE_260) {
    for (const genre of session.newGenres) {
      if (map[genre] === undefined) {
        map[genre] = session.sessionNumber;
      }
    }
  }
  return map;
})();

const ERA_SESSION_RANGE_MAP: Record<string, { start: number; end: number }> = (() => {
  const map: Record<string, { start: number; end: number }> = {};
  for (const session of SCHEDULE_260) {
    const existing = map[session.eraId];
    if (!existing) {
      map[session.eraId] = { start: session.sessionNumber, end: session.sessionNumber };
    } else {
      existing.end = session.sessionNumber;
    }
  }
  return map;
})();

/**
 * Returns a concise session span string for any Biblical Era (e.g. "S1–S4").
 */
export function getEraSessionRange(eraId: string): string {
  const range = ERA_SESSION_RANGE_MAP[eraId];
  if (!range) return 'S1';
  return range.start === range.end ? `S${range.start}` : `S${range.start}–S${range.end}`;
}

/**
 * Returns the canonical session number (1..260) where a StudyCard originates.
 */
export function getCardOriginSession(card: StudyCard): number | null {
  if (card.sessionNumber !== undefined) return card.sessionNumber;
  if (card.unlockBookId) return getFirstSessionForBook(card.unlockBookId);
  if (card.unlockGenre) return FIRST_SESSION_FOR_GENRE[card.unlockGenre] ?? 1;
  if (card.unlockEraId) return ERA_SESSION_RANGE_MAP[card.unlockEraId]?.start ?? 1;
  return null;
}

/**
 * Formats a concise session badge for any StudyCard, distinguishing cards directly
 * introduced in the selected session from recurring Book/Genre/Era cards.
 */
export function getCardSessionBadge(
  card: StudyCard,
  selectedSession: number | null
): string | null {
  const origin = getCardOriginSession(card);
  if (origin === null) return null;
  if (selectedSession !== null && origin !== selectedSession) {
    return `S${origin} · in S${selectedSession}`;
  }
  return `S${origin}`;
}

/**
 * Single Source of Truth for completed-session gating across Review:
 * Cards, Games/Drills, Weekly Consolidation, and Videos strictly reflect
 * sessions that have been fully completed (completed === true).
 */
export function computeCompletedStudyScope(
  sessions: Record<number, SessionUserProgress>
): CompletedStudyScope {
  const completedSessionNumbers = new Set<number>();
  const completedSessions: number[] = [];
  const completedChapterKeys = new Set<string>();
  const completedBookIds = new Set<string>();
  const completedGenres = new Set<LiteraryGenre>();
  const completedEraIds = new Set<string>();
  const completedVideoIds = new Set<string>();

  for (const session of SCHEDULE_260) {
    if (!sessions[session.sessionNumber]?.completed) continue;

    completedSessionNumbers.add(session.sessionNumber);
    completedSessions.push(session.sessionNumber);
    completedEraIds.add(session.eraId);

    for (const ch of session.allChapters) {
      completedChapterKeys.add(ch.key);
      completedBookIds.add(ch.bookId);
    }
    for (const p of session.otPassages) {
      completedGenres.add(p.genre);
    }
    completedGenres.add(session.ntPassage.genre);
    if (session.psalmPassage) {
      completedGenres.add(session.psalmPassage.genre);
    }

    const guide = getStudyGuideForSession(session);
    const sessionVideos = getVideosForSession(session, guide.suggestedThemeVideoId);
    for (const v of sessionVideos) {
      completedVideoIds.add(v.id);
    }
  }

  if (completedSessions.length > 0) {
    for (const video of ALL_BIBLE_PROJECT_VIDEOS) {
      if (
        video.recommendedSession !== undefined &&
        completedSessionNumbers.has(video.recommendedSession)
      ) {
        completedVideoIds.add(video.id);
        continue;
      }
      // Support non-sequential session completion for book overviews & primary genre primers
      if (
        video.category === 'BOOK_OVERVIEW' &&
        video.bookId &&
        video.id === `book-${video.bookId}` &&
        completedBookIds.has(video.bookId)
      ) {
        completedVideoIds.add(video.id);
        continue;
      }
      if (
        video.category === 'HOW_TO_READ' &&
        video.genre &&
        PRIMARY_GENRE_VIDEO_ID[video.genre] === video.id &&
        completedGenres.has(video.genre)
      ) {
        completedVideoIds.add(video.id);
      }
    }
  }

  const completedWeeks: number[] = [];
  for (let week = 1; week <= 52; week++) {
    const weekSessions = getSessionsForWeek(week);
    if (weekSessions.every((ws) => completedSessionNumbers.has(ws.sessionNumber))) {
      completedWeeks.push(week);
    }
  }

  return {
    completedSessionNumbers,
    completedSessions,
    completedCount: completedSessions.length,
    completedChapterKeys,
    completedBookIds,
    completedGenres,
    completedEraIds,
    completedWeeks,
    completedVideoIds,
  };
}

/**
 * Narrows a full completed scope down to a single completed session (Quizlet Study Set filter),
 * or returns the full completed scope when selectedSessionNumber is null.
 */
export function computeSessionScopedStudy(
  sessions: Record<number, SessionUserProgress>,
  fullScope: CompletedStudyScope,
  selectedSessionNumber: number | null
): CompletedStudyScope {
  if (
    selectedSessionNumber === null ||
    !fullScope.completedSessionNumbers.has(selectedSessionNumber)
  ) {
    return fullScope;
  }
  return computeCompletedStudyScope({
    [selectedSessionNumber]: sessions[selectedSessionNumber],
  });
}

/**
 * Returns true strictly if a study card belongs to at least one fully completed session in scope.
 */
export function isCardUnlockedByCompletedSessions(
  card: StudyCard,
  scope: CompletedStudyScope
): boolean {
  if (scope.completedCount === 0) return false;

  if (card.isCustom) {
    return (
      card.sessionNumber === undefined ||
      scope.completedSessionNumbers.has(card.sessionNumber)
    );
  }
  if (card.unlockBookId) {
    return scope.completedBookIds.has(card.unlockBookId);
  }
  if (card.unlockGenre) {
    return scope.completedGenres.has(card.unlockGenre);
  }
  if (card.unlockEraId) {
    return scope.completedEraIds.has(card.unlockEraId);
  }
  return (
    card.sessionNumber !== undefined &&
    scope.completedSessionNumbers.has(card.sessionNumber)
  );
}

/**
 * Computes strictly completed-session data pools for interactive Review games/drills.
 */
export function getUnlockedDrillsData(scope: CompletedStudyScope): UnlockedDrillsData {
  if (scope.completedCount === 0) {
    return {
      otNtConnections: [],
      concepts: [],
      eras: [],
      books: [],
      genres: [],
      canPlayOtNt: false,
      canPlayConcepts: false,
      canPlayTimeline: false,
      canPlayBooksGenres: false,
    };
  }

  const otNtConnections = OT_NT_CONNECTIONS.filter((c) =>
    scope.completedSessionNumbers.has(c.sessionNumber)
  );
  const concepts = BIBLICAL_CONCEPTS_BANK.filter((c) =>
    scope.completedSessionNumbers.has(c.sessionNumber)
  );
  const eras = BIBLICAL_ERAS.filter((e) => scope.completedEraIds.has(e.id));
  const books = BIBLE_BOOKS.filter((b) => scope.completedBookIds.has(b.id));
  const genres = Array.from(scope.completedGenres);

  return {
    otNtConnections,
    concepts,
    eras,
    books,
    genres,
    canPlayOtNt: otNtConnections.length >= 2,
    canPlayConcepts: concepts.length >= 2,
    canPlayTimeline: eras.length >= 2,
    canPlayBooksGenres: books.length >= 2 || genres.length >= 2,
  };
}

/**
 * Returns ONLY BibleProject videos belonging to completed sessions.
 */
export function getUnlockedVideos(scope: CompletedStudyScope): BibleProjectVideo[] {
  if (scope.completedCount === 0) return [];
  return ALL_BIBLE_PROJECT_VIDEOS.filter((v) => scope.completedVideoIds.has(v.id));
}

/**
 * Returns completed-session videos enriched with explicit session badges (e.g. "S1", "S4", "S1 · in S3").
 * In single-session mode, surfaces videos directly introduced in that session first,
 * followed by book overviews for the books read in that session.
 */
export function getScopedVideosWithSessionMeta(
  fullScope: CompletedStudyScope,
  selectedSessionNumber: number | null
): ScopedVideoItem[] {
  if (fullScope.completedCount === 0) return [];

  if (
    selectedSessionNumber === null ||
    !fullScope.completedSessionNumbers.has(selectedSessionNumber)
  ) {
    return ALL_BIBLE_PROJECT_VIDEOS.filter((v) =>
      fullScope.completedVideoIds.has(v.id)
    )
      .map((video) => {
        const originSession =
          video.recommendedSession ??
          (video.bookId ? getFirstSessionForBook(video.bookId) : 1);
        return {
          video,
          originSession,
          badgeLabel: `S${originSession}`,
          isDirect: true,
        };
      })
      .sort((a, b) => a.originSession - b.originSession);
  }

  const session = getSessionByNumber(selectedSessionNumber);
  const guide = getStudyGuideForSession(session);
  const directVideoIds = new Set<string>(
    getVideosForSession(session, guide.suggestedThemeVideoId).map((v) => v.id)
  );
  const sessionBookIds = new Set<string>(session.allChapters.map((c) => c.bookId));

  const directItems: ScopedVideoItem[] = [];
  const contextualBookItems: ScopedVideoItem[] = [];

  for (const video of ALL_BIBLE_PROJECT_VIDEOS) {
    if (!fullScope.completedVideoIds.has(video.id)) continue;

    const originSession =
      video.recommendedSession ??
      (video.bookId ? getFirstSessionForBook(video.bookId) : selectedSessionNumber);

    const isDirect =
      video.recommendedSession === selectedSessionNumber ||
      directVideoIds.has(video.id);

    if (isDirect) {
      directItems.push({
        video,
        originSession,
        badgeLabel: `S${selectedSessionNumber}`,
        isDirect: true,
      });
    } else if (
      video.category === 'BOOK_OVERVIEW' &&
      video.bookId &&
      video.id === `book-${video.bookId}` &&
      sessionBookIds.has(video.bookId)
    ) {
      contextualBookItems.push({
        video,
        originSession,
        badgeLabel: `S${originSession} · in S${selectedSessionNumber}`,
        isDirect: false,
      });
    }
  }

  return [...directItems, ...contextualBookItems];
}
