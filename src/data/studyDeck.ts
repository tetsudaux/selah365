import type { LiteraryGenre, StudyCard } from '../types';
import { BIBLICAL_ERAS } from './eras';
import { SCHEDULE_260 } from './scheduleEngine';
import { GENRE_MICRO_TIPS, getStudyGuideForSession } from './studyGuides';

/**
 * Curated RVR60 Bilingual Bridge flashcards harvested from Weeks 1–2 (Sessions 1–10)
 * plus foundational Spanish RVR60 terms encountered across the full 1-year plan.
 */
function buildCuratedVocabAndConceptCards(): StudyCard[] {
  const cards: StudyCard[] = [];
  const seenVocab = new Set<string>();

  // Harvest all Bilingual Bridge terms & Comprehension Checks from Curated Sessions 1–10
  for (let sessionNum = 1; sessionNum <= 10; sessionNum++) {
    const session = SCHEDULE_260[sessionNum - 1];
    const guide = getStudyGuideForSession(session);

    for (const term of guide.bilingualBridge) {
      const normalized = term.termEs.toLowerCase();
      if (seenVocab.has(normalized)) continue;
      seenVocab.add(normalized);

      cards.push({
        id: `vocab-s${sessionNum}-${normalized.replace(/[^a-z0-9]+/g, '-')}`,
        type: 'VOCAB',
        frontPrompt: term.termEs,
        frontSublabel: `Spanish RVR60 · Session ${sessionNum}`,
        backAnswer: term.meaningEn,
        backExplanation: term.contextExample,
        rootOrRef: term.hebrewOrGreekRoot ?? term.literalOrArchaismsNote,
        sessionNumber: sessionNum,
      });
    }

    // Active-recall Big Story card for each curated session
    cards.push({
      id: `story-s${sessionNum}`,
      type: 'BIG_STORY',
      frontPrompt: guide.comprehensionCheck.question,
      frontSublabel: `Big Story Recall · Session ${sessionNum} (${guide.title})`,
      backAnswer: guide.comprehensionCheck.options[guide.comprehensionCheck.correctIndex],
      backExplanation: guide.comprehensionCheck.explanation,
      rootOrRef: `Week ${session.weekNumber} · Session ${sessionNum}`,
      sessionNumber: sessionNum,
    });
  }

  // Foundational Spanish RVR60 terms for scaling across the year (Weeks 3–52)
  const yearVocab: Array<{
    id: string;
    termEs: string;
    meaningEn: string;
    root: string;
    explanation: string;
    sessionNumber: number;
  }> = [
    {
      id: 'vocab-expiacion',
      termEs: 'Expiación',
      meaningEn: 'Atonement (covering sin & restoring presence)',
      root: 'Hebrew: kippur (Leviticus 16)',
      explanation:
        'Explains how ritual sacrifice covers human corruption so a holy God can dwell peacefully among His people.',
      sessionNumber: 31,
    },
    {
      id: 'vocab-tabernaculo',
      termEs: 'Tabernáculo',
      meaningEn: 'Dwelling Tent (portable Eden where heaven meets earth)',
      root: 'Hebrew: mishkan (Exodus 25–40)',
      explanation:
        'Later echoed in John 1:14 ("habitó entre nosotros" — literally "tabernacled among us").',
      sessionNumber: 25,
    },
    {
      id: 'vocab-temor-de-jehova',
      termEs: 'Temor de Jehová',
      meaningEn: 'Reverent awe & humble trust in the Lord (not terror)',
      root: 'Hebrew: yirat YHWH (Proverbs 1:7)',
      explanation:
        'The starting point of biblical wisdom: acknowledging God defines true good and evil.',
      sessionNumber: 122,
    },
    {
      id: 'vocab-vanidad-hevel',
      termEs: 'Vanidad (Eclesiastés)',
      meaningEn: 'Vapor, smoke, fleeting breath (not mere vanity)',
      root: 'Hebrew: hevel (Ecclesiastes 1:2)',
      explanation:
        'In RVR60, "vanidad" captures how elusive and brief life is—inviting us to savor God’s daily gifts rather than grasping for control.',
      sessionNumber: 132,
    },
    {
      id: 'vocab-justificacion',
      termEs: 'Justificación',
      meaningEn: 'Declared right with God & welcomed into His covenant family',
      root: 'Greek: dikaiosyne (Romans 3–5)',
      explanation:
        'A gift of grace received through faith in Christ, uniting Jew and Gentile into one renewed humanity.',
      sessionNumber: 118,
    },
    {
      id: 'vocab-evangelio',
      termEs: 'Evangelio',
      meaningEn: 'Good News (royal herald announcement of King Jesus)',
      root: 'Greek: euangelion (Mark 1:1)',
      explanation:
        'Announces that God’s healing reign has broken into history through Jesus’ life, cross, and resurrection.',
      sessionNumber: 29,
    },
    {
      id: 'vocab-remanente',
      termEs: 'Remanente',
      meaningEn: 'Faithful remnant (surviving seed of renewal)',
      root: 'Hebrew: shear (Isaiah 10–11)',
      explanation:
        'Even after exile and failure, God preserves a humble core through whom hope sprouts anew.',
      sessionNumber: 182,
    },
    {
      id: 'vocab-cordero-inmolado',
      termEs: 'Cordero inmolado',
      meaningEn: 'The slain Lamb who conquers by self-giving love',
      root: 'Greek: arnion (Revelation 5:6)',
      explanation:
        'In Revelation’s climax, the promised Lion of Judah turns out to look like a Lamb bearing scars.',
      sessionNumber: 243,
    },
  ];

  for (const item of yearVocab) {
    cards.push({
      id: item.id,
      type: 'VOCAB',
      frontPrompt: item.termEs,
      frontSublabel: `Spanish RVR60 · Session ${item.sessionNumber}`,
      backAnswer: item.meaningEn,
      backExplanation: item.explanation,
      rootOrRef: item.root,
      sessionNumber: item.sessionNumber,
    });
  }

  return cards;
}

/**
 * Literary Genre mastery cards (all 8 biblical genres).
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
    frontPrompt: `How do you read Biblical ${genre}?`,
    frontSublabel: 'Literary Genre Lens · EN Study',
    backAnswer: `Read ${genre} on its own literary terms`,
    backExplanation: GENRE_MICRO_TIPS[genre],
    rootOrRef: `Genre: ${genre}`,
    sessionNumber: 1,
  }));
}

/**
 * 16 Biblical Era milestone cards so learners retain the full 1-year storyline.
 */
function buildEraCards(): StudyCard[] {
  return BIBLICAL_ERAS.map((era) => ({
    id: `era-card-${era.id}`,
    type: 'BIG_STORY',
    frontPrompt: `Era ${era.number}: ${era.title} (${era.subtitle})`,
    frontSublabel: `16 Biblical Eras · ${era.timeframe}`,
    backAnswer: era.keyTheme,
    backExplanation: era.description,
    rootOrRef: `Movement: ${era.movement}`,
    sessionNumber: 1,
  }));
}

export const BUILTIN_STUDY_CARDS: StudyCard[] = [
  ...buildCuratedVocabAndConceptCards(),
  ...buildGenreCards(),
  ...buildEraCards(),
];

export const BILINGUAL_MATCH_BANK: Array<{
  id: string;
  termEs: string;
  meaningEn: string;
  root: string;
}> = BUILTIN_STUDY_CARDS.filter((c) => c.type === 'VOCAB').map((c) => ({
  id: c.id,
  termEs: c.frontPrompt,
  meaningEn: c.backAnswer,
  root: c.rootOrRef ?? 'RVR60',
}));
