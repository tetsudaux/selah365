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
import { SCHEDULE_260, getSessionsForWeek } from '../data/scheduleEngine';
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

/**
 * Single Source of Truth for completed-session gating across Review:
 * Cards, Drills, Weekly Consolidation, and Videos strictly reflect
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
 * Returns true strictly if a study card belongs to at least one fully completed session.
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
 * Computes strictly completed-session data pools for all interactive Review drills.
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
