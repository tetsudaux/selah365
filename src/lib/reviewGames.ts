import type { LiteraryGenre } from '../types';
import {
  BIBLICAL_THEOLOGY_BANK,
  GENRE_ESSENTIALS,
} from '../data/biblicalStudyBank';
import { getFirstSessionForBook, getSessionByNumber } from '../data/scheduleEngine';
import { getStudyGuideForSession } from '../data/studyGuides';
import {
  getUnlockedDrillsData,
  type CompletedStudyScope,
} from './completedScope';

export type MatchTopic = 'mixed' | 'otnt' | 'concepts' | 'books';

export interface MatchPair {
  id: string;
  topic: Exclude<MatchTopic, 'mixed'>;
  sessionNumber: number;
  leftLabel: string;
  leftMeta: string;
  rightLabel: string;
  rightMeta?: string;
  insight: string;
}

export interface SprintQuestion {
  id: string;
  tag: string;
  sessionNumber: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  insight: string;
}

/** Deterministic pure shuffle seeded by round number (React-19 render-safe) */
export function seededShuffle<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = (seed + 1) * 9301 + 49297;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds Quizlet-Match style biblical pairs strictly from the active completed scope.
 * "mixed" combines OT↔NT, Biblical Concepts, and Books so EVERY completed session
 * (even a single session filter like S2 or S31) always has a rich playable Match board.
 */
export function buildMatchPairsForScope(
  scope: CompletedStudyScope,
  topic: MatchTopic
): MatchPair[] {
  if (scope.completedCount === 0) return [];

  const unlocked = getUnlockedDrillsData(scope);

  const otntPairs: MatchPair[] = unlocked.otNtConnections.map((conn) => ({
    id: `match-${conn.id}`,
    topic: 'otnt',
    sessionNumber: conn.sessionNumber,
    leftLabel: conn.otTitle,
    leftMeta: conn.otRefEs,
    rightLabel: conn.ntTitle,
    rightMeta: conn.ntRefEs,
    insight: `${conn.otRefEs} → ${conn.ntRefEs}: ${conn.explanation}`,
  }));

  const conceptPairs: MatchPair[] = unlocked.concepts.map((c) => ({
    id: `match-${c.id}`,
    topic: 'concepts',
    sessionNumber: c.sessionNumber,
    leftLabel: c.conceptLabel,
    leftMeta: c.scriptureRef.labelEs,
    rightLabel: c.biblicalMeaning,
    insight: `${c.conceptLabel} (${c.rootAndRef}): ${c.explanation}`,
  }));

  const bookPairs: MatchPair[] = unlocked.books.map((book) => ({
    id: `match-book-${book.id}`,
    topic: 'books',
    sessionNumber: getFirstSessionForBook(book.id),
    leftLabel: `${book.nameEs} (${book.nameEn})`,
    leftMeta: `${book.testament} · ${book.genre}`,
    rightLabel: book.shortSummaryEn,
    insight: `${book.nameEs} (${book.chapters} ch · ${book.movement}) — ${book.authorTraditionEn}.`,
  }));

  if (topic === 'otnt') return otntPairs;
  if (topic === 'concepts') return conceptPairs;
  if (topic === 'books') return bookPairs;

  // Mixed prioritizes direct session concepts & OT↔NT connections alongside studied books
  return [...otntPairs, ...conceptPairs, ...bookPairs];
}

/**
 * Returns only Match topics that have at least 2 pairs inside the active scope.
 */
export function getAvailableMatchTopics(
  scope: CompletedStudyScope
): Array<{ topic: MatchTopic; label: string; count: number }> {
  const mixed = buildMatchPairsForScope(scope, 'mixed');
  if (mixed.length < 2) return [];

  const otnt = buildMatchPairsForScope(scope, 'otnt');
  const concepts = buildMatchPairsForScope(scope, 'concepts');
  const books = buildMatchPairsForScope(scope, 'books');

  const list: Array<{ topic: MatchTopic; label: string; count: number }> = [
    { topic: 'mixed', label: 'Mixed', count: mixed.length },
  ];
  if (otnt.length >= 2) {
    list.push({ topic: 'otnt', label: 'OT ↔ NT', count: otnt.length });
  }
  if (concepts.length >= 2) {
    list.push({ topic: 'concepts', label: 'Concepts', count: concepts.length });
  }
  if (books.length >= 2) {
    list.push({ topic: 'books', label: 'Books', count: books.length });
  }
  return list;
}

/**
 * Builds a playful, 1-card-at-a-time Quizlet-Learn style Quick Sprint round (4–6 cards).
 * Questions come strictly from activeScope; distractors come strictly from fullCompletedScope
 * so uncompleted Bible books, genres, concepts, or passages NEVER leak.
 */
export function buildSprintQuestionsForScope(
  activeScope: CompletedStudyScope,
  fullCompletedScope: CompletedStudyScope,
  round: number
): SprintQuestion[] {
  if (activeScope.completedCount === 0) return [];

  const activeData = getUnlockedDrillsData(activeScope);
  const fullData = getUnlockedDrillsData(fullCompletedScope);
  const candidates: SprintQuestion[] = [];

  // 1. Curated Session Big Story Comprehension (Sessions 1..10 inside activeScope)
  for (const sessionNum of activeScope.completedSessions) {
    if (sessionNum > 10) continue;
    const session = getSessionByNumber(sessionNum);
    const guide = getStudyGuideForSession(session);
    const check = guide.comprehensionCheck;
    const correctText = check.options[check.correctIndex];
    const shuffled = seededShuffle(check.options, round * 13 + sessionNum * 7);
    candidates.push({
      id: `sprint-story-s${sessionNum}`,
      tag: 'Big Story',
      sessionNumber: sessionNum,
      prompt: check.question,
      options: shuffled,
      correctIndex: shuffled.indexOf(correctText),
      insight: check.explanation,
    });
  }

  // 2. Biblical Concepts (strictly completed concepts as distractors)
  if (fullData.concepts.length >= 2) {
    for (let i = 0; i < activeData.concepts.length; i++) {
      const item = activeData.concepts[i];
      const distractors = seededShuffle(
        fullData.concepts.filter((c) => c.id !== item.id),
        round * 19 + i * 11
      )
        .slice(0, Math.min(3, fullData.concepts.length - 1))
        .map((c) => c.biblicalMeaning);
      const options = seededShuffle(
        [item.biblicalMeaning, ...distractors],
        round * 29 + i * 5
      );
      candidates.push({
        id: `sprint-concept-${item.id}`,
        tag: 'Biblical Concept',
        sessionNumber: item.sessionNumber,
        prompt: `What is the biblical meaning of ${item.conceptLabel}?`,
        options,
        correctIndex: options.indexOf(item.biblicalMeaning),
        insight: `${item.rootAndRef} — ${item.explanation}`,
      });
    }
  }

  // 3. OT ↔ NT Typology & Fulfillment (strictly completed connections as distractors)
  if (fullData.otNtConnections.length >= 2) {
    for (let i = 0; i < activeData.otNtConnections.length; i++) {
      const conn = activeData.otNtConnections[i];
      const correct = `${conn.ntTitle} (${conn.ntRefEs})`;
      const distractors = seededShuffle(
        fullData.otNtConnections.filter((c) => c.id !== conn.id),
        round * 31 + i * 13
      )
        .slice(0, Math.min(3, fullData.otNtConnections.length - 1))
        .map((c) => `${c.ntTitle} (${c.ntRefEs})`);
      const options = seededShuffle([correct, ...distractors], round * 37 + i * 7);
      candidates.push({
        id: `sprint-otnt-${conn.id}`,
        tag: 'OT ↔ NT',
        sessionNumber: conn.sessionNumber,
        prompt: `How does "${conn.otTitle}" (${conn.otRefEs}) connect to the New Testament?`,
        options,
        correctIndex: options.indexOf(correct),
        insight: conn.explanation,
      });
    }
  }

  // 4. Biblical Theology & Covenants (if 2+ theology entries completed in fullScope)
  const fullTheology = BIBLICAL_THEOLOGY_BANK.filter((t) =>
    fullCompletedScope.completedSessionNumbers.has(t.sessionNumber)
  );
  const activeTheology = BIBLICAL_THEOLOGY_BANK.filter((t) =>
    activeScope.completedSessionNumbers.has(t.sessionNumber)
  );
  if (fullTheology.length >= 2) {
    for (let i = 0; i < activeTheology.length; i++) {
      const item = activeTheology[i];
      const distractors = seededShuffle(
        fullTheology.filter((t) => t.id !== item.id),
        round * 41 + i * 17
      )
        .slice(0, Math.min(3, fullTheology.length - 1))
        .map((t) => t.answer);
      const options = seededShuffle([item.answer, ...distractors], round * 43 + i * 3);
      candidates.push({
        id: `sprint-theo-${item.id}`,
        tag: item.category,
        sessionNumber: item.sessionNumber,
        prompt: item.prompt,
        options,
        correctIndex: options.indexOf(item.answer),
        insight: item.explanation,
      });
    }
  }

  // 5. Studied Books (strictly completed books as distractors)
  if (fullData.books.length >= 2) {
    for (let i = 0; i < activeData.books.length; i++) {
      const book = activeData.books[i];
      const correct = `${book.nameEs} (${book.nameEn})`;
      const distractors = seededShuffle(
        fullData.books.filter((b) => b.id !== book.id),
        round * 47 + i * 19
      )
        .slice(0, Math.min(3, fullData.books.length - 1))
        .map((b) => `${b.nameEs} (${b.nameEn})`);
      const options = seededShuffle([correct, ...distractors], round * 53 + i * 11);
      candidates.push({
        id: `sprint-book-${book.id}`,
        tag: `${book.testament} · ${book.genre}`,
        sessionNumber: getFirstSessionForBook(book.id),
        prompt: `Which studied book carries this message? “${book.shortSummaryEn}”`,
        options,
        correctIndex: options.indexOf(correct),
        insight: `${book.nameEs} (${book.chapters} ch · ${book.movement}) — ${book.authorTraditionEn}.`,
      });
    }
  }

  // 6. Literary Genre Hermeneutics (strictly completed genres as distractors)
  if (fullData.genres.length >= 2) {
    const activeGenres: LiteraryGenre[] = activeData.genres;
    for (let i = 0; i < activeGenres.length; i++) {
      const genre = activeGenres[i];
      const distractors = seededShuffle(
        fullData.genres.filter((g) => g !== genre),
        round * 59 + i * 7
      ).slice(0, Math.min(3, fullData.genres.length - 1));
      const options = seededShuffle([genre, ...distractors], round * 61 + i * 13);
      candidates.push({
        id: `sprint-genre-${genre.toLowerCase()}`,
        tag: 'Hermeneutics',
        sessionNumber: activeScope.completedSessions[0] ?? 1,
        prompt: `Which literary genre calls for this approach? “${GENRE_ESSENTIALS[genre].coreRule}”`,
        options,
        correctIndex: options.indexOf(genre),
        insight: `Watch out: ${GENRE_ESSENTIALS[genre].keyPitfall}`,
      });
    }
  }

  return seededShuffle(candidates, round * 71 + 17).slice(0, Math.min(5, candidates.length));
}
