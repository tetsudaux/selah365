import type { LiteraryGenre, StudyCard } from '../types';
import {
  BIBLICAL_CONCEPTS_BANK,
  BIBLICAL_THEOLOGY_BANK,
  GENRE_ESSENTIALS,
  OT_NT_CONNECTIONS,
} from './biblicalStudyBank';
import { BIBLE_BOOKS } from './books';
import { BIBLICAL_ERAS } from './eras';
import { SCHEDULE_260 } from './scheduleEngine';
import { GENRE_MICRO_TIPS, getStudyGuideForSession } from './studyGuides';

/**
 * Computes the first session (1..260) in which each of the 66 Protestant books appears.
 * Enables progress-aware Bible study scaffolding across the entire canon.
 */
function buildBookFirstSessionMap(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const session of SCHEDULE_260) {
    for (const ch of session.allChapters) {
      if (map[ch.bookId] === undefined) {
        map[ch.bookId] = session.sessionNumber;
      }
    }
  }
  return map;
}

export const BOOK_FIRST_SESSION_MAP: Record<string, number> = buildBookFirstSessionMap();

/**
 * 1. Biblical Concepts (Hebrew/Greek theological meaning — NOT English vocabulary translation)
 */
function buildBiblicalConceptCards(): StudyCard[] {
  return BIBLICAL_CONCEPTS_BANK.map((item) => ({
    id: item.id,
    type: 'VOCAB',
    frontPrompt: `What is the biblical meaning of ${item.conceptLabel}?`,
    frontSublabel: `Biblical Concept · ${item.scriptureRef.labelEs}`,
    backAnswer: item.biblicalMeaning,
    backExplanation: item.explanation,
    rootOrRef: item.rootAndRef,
    scriptureRef: item.scriptureRef,
    sessionNumber: item.sessionNumber,
  }));
}

/**
 * 2. Biblical Theology, Covenants & OT ↔ NT Typology cards
 */
function buildTheologyAndOtNtCards(): StudyCard[] {
  const theologyCards: StudyCard[] = BIBLICAL_THEOLOGY_BANK.map((item) => ({
    id: item.id,
    type: 'THEOLOGY',
    frontPrompt: item.prompt,
    frontSublabel: `${item.category} · ${item.scriptureRef.labelEs}`,
    backAnswer: item.answer,
    backExplanation: item.explanation,
    rootOrRef: item.scriptureRef.labelEs,
    scriptureRef: item.scriptureRef,
    sessionNumber: item.sessionNumber,
  }));

  const otNtCards: StudyCard[] = OT_NT_CONNECTIONS.map((conn) => ({
    id: `card-${conn.id}`,
    type: 'THEOLOGY',
    frontPrompt: `How does "${conn.otTitle}" (${conn.otRefEs}) point to the New Testament?`,
    frontSublabel: `OT ↔ NT · ${conn.theme}`,
    backAnswer: `${conn.ntTitle} (${conn.ntRefEs})`,
    backExplanation: conn.explanation,
    rootOrRef: `${conn.otRefEs} → ${conn.ntRefEs}`,
    scriptureRef: {
      bookId: conn.ntBookId,
      chapter: conn.ntChapter,
      labelEs: conn.ntRefEs,
    },
    sessionNumber: conn.sessionNumber,
  }));

  return [...theologyCards, ...otNtCards];
}

/**
 * 3. Big Story Recall (Session 1–10 deep comprehension + all 16 Biblical Eras)
 */
function buildBigStoryCards(): StudyCard[] {
  const sessionCards: StudyCard[] = [];
  for (let sessionNum = 1; sessionNum <= 10; sessionNum++) {
    const session = SCHEDULE_260[sessionNum - 1];
    const guide = getStudyGuideForSession(session);
    const primaryOt = session.otPassages[0];

    sessionCards.push({
      id: `story-s${sessionNum}`,
      type: 'BIG_STORY',
      frontPrompt: guide.comprehensionCheck.question,
      frontSublabel: `Big Story · Session ${sessionNum}`,
      backAnswer: guide.comprehensionCheck.options[guide.comprehensionCheck.correctIndex],
      backExplanation: guide.comprehensionCheck.explanation,
      rootOrRef: `${primaryOt.labelEs} · ${session.ntPassage.labelEs}`,
      scriptureRef: {
        bookId: primaryOt.bookId,
        chapter: primaryOt.chapters[0].chapter,
        labelEs: primaryOt.labelEs,
      },
      sessionNumber: sessionNum,
    });
  }

  const eraCards: StudyCard[] = BIBLICAL_ERAS.map((era) => {
    const firstSession = SCHEDULE_260.find((s) => s.eraId === era.id)?.sessionNumber ?? 1;
    return {
      id: `era-card-${era.id}`,
      type: 'BIG_STORY',
      frontPrompt: `Era ${era.number}: ${era.title} (${era.subtitle})`,
      frontSublabel: `16 Biblical Eras · ${era.timeframe}`,
      backAnswer: era.keyTheme,
      backExplanation: era.description,
      rootOrRef: era.movement,
      sessionNumber: firstSession,
    };
  });

  return [...sessionCards, ...eraCards];
}

/**
 * 4. All 66 Books of the Bible (Core message, genre, movement & authorship context)
 */
function buildAll66BookCards(): StudyCard[] {
  return BIBLE_BOOKS.map((book) => ({
    id: `book-card-${book.id}`,
    type: 'BOOK',
    frontPrompt: `What is the core message of ${book.nameEs} (${book.nameEn})?`,
    frontSublabel: `${book.testament === 'OT' ? 'Old Testament' : 'New Testament'} · ${book.genre} · ${book.chapters} ch`,
    backAnswer: book.shortSummaryEn,
    backExplanation: `${book.movement} — ${book.authorTraditionEn}.`,
    rootOrRef: `${book.nameEs} 1`,
    scriptureRef: {
      bookId: book.id,
      chapter: 1,
      labelEs: `${book.nameEs} 1`,
    },
    sessionNumber: BOOK_FIRST_SESSION_MAP[book.id] ?? 1,
  }));
}

/**
 * 5. Literary Genre Hermeneutics (all 8 biblical literary genres)
 */
function buildGenreCards(): StudyCard[] {
  const genres: LiteraryGenre[] = [
    'Narrative',
    'Gospel',
    'Poetry',
    'Law',
    'Wisdom',
    'Prophecy',
    'Epistle',
    'Apocalyptic',
  ];

  return genres.map((genre) => ({
    id: `genre-${genre.toLowerCase()}`,
    type: 'GENRE',
    frontPrompt: `How should you read Biblical ${genre}?`,
    frontSublabel: 'Biblical Hermeneutics',
    backAnswer: GENRE_ESSENTIALS[genre].coreRule,
    backExplanation: `${GENRE_MICRO_TIPS[genre]} Pitfall to avoid: ${GENRE_ESSENTIALS[genre].keyPitfall}`,
    rootOrRef: `Genre · ${genre}`,
    sessionNumber: 1,
  }));
}

export const BUILTIN_STUDY_CARDS: StudyCard[] = [
  ...buildTheologyAndOtNtCards(),
  ...buildBiblicalConceptCards(),
  ...buildBigStoryCards(),
  ...buildGenreCards(),
  ...buildAll66BookCards(),
];

/**
 * Returns true if a card belongs to the learner's current reading journey
 * (reached sessions + foundational hermeneutics & custom cards).
 */
export function isCardInJourneyScope(card: StudyCard, maxSessionReached: number): boolean {
  if (card.isCustom || card.type === 'GENRE') return true;
  if (card.sessionNumber === undefined) return true;
  return card.sessionNumber <= Math.max(1, maxSessionReached);
}
