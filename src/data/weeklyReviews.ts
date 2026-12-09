import type { LiteraryGenre, WeeklyQuizQuestion, WeeklyReviewData } from '../types';
import { GENRE_ESSENTIALS, OT_NT_CONNECTIONS } from './biblicalStudyBank';
import { BIBLE_BOOKS, BOOK_BY_ID } from './books';
import { ERA_BY_ID } from './eras';
import { getSessionsForWeek } from './scheduleEngine';

function seededShuffle<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = (seed + 1) * 9301 + 49297;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildShuffledQuestion(
  id: string,
  question: string,
  correctOption: string,
  distractors: string[],
  explanation: string,
  seed: number
): WeeklyQuizQuestion {
  const uniqueDistractors = Array.from(
    new Set(distractors.filter((d) => d && d !== correctOption))
  ).slice(0, 3);
  const options = seededShuffle([correctOption, ...uniqueDistractors], seed);
  return {
    id,
    question,
    options,
    correctIndex: options.indexOf(correctOption),
    explanation,
  };
}

const CURATED_WEEKLY_REVIEWS: Record<number, WeeklyReviewData> = {
  1: {
    weekNumber: 1,
    title: 'Week 1: Creation, Covenant & Kingdom Dawn',
    isCurated: true,
    storyRecap:
      'In Genesis 1–15, Matthew 1–5, and Psalms 1–3, you traced the arc from Eden’s "very good" creation through humanity’s spiral of violence, flood, and Babel—right to the turning point of the Old Testament: God’s covenant promise to bless every nation through Abraham. Alongside Genesis, Matthew introduces Jesus as Emanuel, passes Him through Jordan’s waters, and opens the upside-down blessings of the Sermon on the Mount.',
    bigStoryThread:
      'Eden’s exile (Genesis 3) asks: "How can heaven and earth ever be reunited?" Week 1 gives the three-part answer: God promises a rescuer (Gen 3:15), swears a unilateral covenant with Abraham (Gen 12 & 15), and steps into history Himself as Emanuel—"Dios con nosotros" (Matt 1:23).',
    spanishSpotlight: {
      termEs: 'Pacto • Bienaventurado • Selah',
      meaningEn: 'Covenant • Deeply Flourishing • Pause & Weigh',
      takeaway:
        'Three anchor words from Week 1 that echo all year in RVR60: God binds Himself by pacto, invites us into bienaventuranza, and calls us to unhurried Selah pauses.',
    },
    questions: [
      {
        id: 'w1-q1',
        question:
          'What structural contrast connects the Tower of Babel (Genesis 11) with the call of Abram (Genesis 12)?',
        options: [
          'Babel seeks to make a name through human pride and ends in scattering; God freely gives Abram a name so all nations will be blessed.',
          'Both stories celebrate building cities to reach the sky.',
          'Abram was the chief architect of Babel who later repented.',
          'Babel takes place after Abraham’s death in Egypt.',
        ],
        correctIndex: 0,
        explanation:
          'Genesis 11–12 is the major hinge of the book: self-made empire fractures humanity, whereas trusting God’s covenant promise initiates blessing for all families of the earth.',
      },
      {
        id: 'w1-q2',
        question:
          'In Genesis 15:17, why did only God (represented by the smoking firepot and flaming torch) pass between the split sacrifice pieces?',
        options: [
          'Because the sun had set before Abram woke up.',
          'To signify that God Himself unconditionally guarantees the covenant and absorbs the cost of faithfulness.',
          'Because covenants in ancient Mesopotamia never involved human witnesses.',
          'To show that Abram was disqualified from the promise.',
        ],
        correctIndex: 1,
        explanation:
          'By walking through alone while Abram slept, God bound Himself to fulfill the covenant promise by His own faithfulness.',
      },
      {
        id: 'w1-q3',
        question:
          'How does Jesus’ baptism in Matthew 3 intentionally echo both Genesis 8 and Psalm 2?',
        options: [
          'The Spirit descends like a dove over the waters (new creation) and the Father declares "Este es mi Hijo amado" (echoing Psalm 2’s royal Anointed Son).',
          'Jesus builds a wooden boat on the Jordan River.',
          'John the Baptist crowns Jesus with gold in Jerusalem.',
          'It repeats the ten plagues of Egypt.',
        ],
        correctIndex: 0,
        explanation:
          'Matthew layers Noah’s dove (new creation emerging from water) with Psalm 2:7’s messianic coronation to reveal Jesus’ identity and mission.',
      },
    ],
  },

  2: {
    weekNumber: 2,
    title: 'Week 2: The God Who Sees, Provides & Sends',
    isCurated: true,
    storyRecap:
      'Week 2 (Genesis 16–30, Matthew 6–10, Psalms 4–6) followed Abraham, Sarah, Hagar, Isaac, Rebekah, and Jacob through waiting, laughter, testing on Mount Moriah, family rivalry, and a stairway dream at Bethel. In Matthew 6–10, Jesus taught unanxious trust in the Father who sees in secret, healed the untouchable, dined with outsiders, and commissioned twelve apostles—mirroring Jacob’s growing twelve-tribe family.',
    bigStoryThread:
      'Human shortcuts keep threatening the promise—yet God refuses to abandon messy people. He meets the overlooked (Hagar and Leah), provides the substitute ram on Moriah (Yahweh Yireh), and comes as a Physician for the sick in Matthew 9.',
    spanishSpotlight: {
      termEs: 'Jehová proveerá • Misericordia (Hesed) • Bet-el',
      meaningEn: 'The LORD Will Provide • Loyal Covenant Love • House of God',
      takeaway:
        'Recognizing RVR60’s rich use of "misericordia" for Hebrew chesed unlocks hundreds of passages across the Psalms, Prophets, and Gospels.',
    },
    questions: [
      {
        id: 'w2-q1',
        question:
          'Who is the only person in Scripture to give God a new name ("Tú eres Dios que ve" / El Roi), and how does Matthew 6 echo it?',
        options: [
          'Pharaoh; echoed in Jesus’ warnings about money.',
          'Hagar in the wilderness (Gen 16:13); echoed in Jesus teaching that "tu Padre que ve en lo secreto" knows and rewards unseen faithfulness.',
          'Laban in Haran; echoed in the Lord’s Prayer.',
          'Esau after selling his birthright; echoed in Matthew 7.',
        ],
        correctIndex: 1,
        explanation:
          'God hears and sees Hagar, an enslaved foreign woman, in Genesis 16—the exact attentive Father Jesus reveals in Matthew 6.',
      },
      {
        id: 'w2-q2',
        question:
          'What does Mount Moriah ("Jehová proveerá" in Genesis 22) foreshadow in the larger storyline of the Bible?',
        options: [
          'That God demands human sacrifices to prove loyalty.',
          'That God Himself provides the substitute sacrifice—pointing forward to the temple mount and ultimately to Jesus.',
          'That Abraham was meant to leave the Promised Land permanently.',
          'That Isaac would never marry.',
        ],
        correctIndex: 1,
        explanation:
          'God halts the knife and provides the ram Himself, establishing the pattern of substitutionary provision that culminates in Christ.',
      },
      {
        id: 'w2-q3',
        question:
          'What Old Testament story from Week 2 illuminates why Jesus chose exactly twelve apostles in Matthew 10?',
        options: [
          'The twelve sons of Jacob (Israel’s twelve tribes) beginning to be born in Genesis 29–30.',
          'The twelve days of creation.',
          'The twelve towers built at Babel.',
          'The twelve years Noah spent building the ark.',
        ],
        correctIndex: 0,
        explanation:
          'Jesus’ twelve apostles symbolically reconstitute the twelve tribes of Israel around Himself as the Messiah.',
      },
    ],
  },

  3: {
    weekNumber: 3,
    title: 'Week 3: Wrestling With God & Providence in Egypt',
    isCurated: true,
    storyRecap:
      'Across Genesis 31–45, Matthew 11–15, and Psalms 7–9, Jacob wrestles with God and receives a new name—Israel—before reconciling with Esau. Then Joseph’s story unfolds through betrayal, slavery, false accusation, and quiet integrity until God positions him to rescue both Egypt and his estranged brothers from famine.',
    bigStoryThread:
      'Joseph’s story teaches one of Scripture’s deepest truths: human evil cannot derail God’s redemptive purpose. In Matthew 11–15, Jesus invites the weary to rest, reveals the hidden growth of the Kingdom in parables, and feeds the hungry multitudes.',
    spanishSpotlight: {
      termEs: 'Israel • Providencia • Parábola',
      meaningEn: 'Wrestles With God • Sovereign Care • Kingdom Story',
      takeaway:
        'Israel’s very name honors honest wrestling with God—not spotless perfection—while Matthew’s parables invite humble listeners to see God’s quiet work.',
    },
    questions: [
      {
        id: 'w3-q1',
        question:
          'What does Jacob’s new name "Israel" (Genesis 32:28) reveal about walking with God?',
        options: [
          'God only blesses people who never question or struggle.',
          'God transforms honest wrestlers who cling to Him for blessing, leaving them humble yet renewed.',
          'Jacob defeated Esau in military battle.',
          'Jacob moved permanently to Babylon.',
        ],
        correctIndex: 1,
        explanation:
          'Jacob leaves Peniel limping—no longer relying on manipulation, but bearing a covenant identity marked by dependence on God.',
      },
      {
        id: 'w3-q2',
        question:
          'How does Joseph interpret his brothers’ betrayal when he reveals himself in Genesis 45:5–8?',
        options: [
          'He demands equal retaliation before giving them grain.',
          'He pretends the betrayal never hurt him.',
          'He recognizes that God overruled their evil and sent him ahead to preserve life.',
          'He refuses to speak to Judah or Benjamin.',
        ],
        correctIndex: 2,
        explanation:
          'Joseph holds both human responsibility and divine sovereignty together—foreshadowing how God uses the cross itself to save the world.',
      },
      {
        id: 'w3-q3',
        question:
          'In Matthew 13, what do the Parables of the Mustard Seed and Yeast teach about God’s Kingdom?',
        options: [
          'The Kingdom arrives only through sudden military conquest.',
          'God’s Kingdom begins small and seemingly hidden, yet grows irresistibly to transform everything.',
          'Only wealthy scribes can understand Jesus’ parables.',
          'God’s Kingdom is strictly limited to Galilee.',
        ],
        correctIndex: 1,
        explanation:
          'Jesus resets expectations: rather than violent revolution, God’s reign quietly takes root and expands worldwide.',
      },
    ],
  },

  4: {
    weekNumber: 4,
    title: 'Week 4: From Genesis’ Grave to Exodus’ Burning Bush',
    isCurated: true,
    storyRecap:
      'Genesis closes in faith ("Vosotros pensasteis mal contra mí, mas Dios lo encaminó a bien", Gen 50:20) and transitions straight into Exodus 1–10: four centuries later, a fearful Pharaoh enslaves Israel, courageous midwives resist tyranny, and God reveals His personal covenant name ("YO SOY EL QUE SOY") to Moses at the burning bush.',
    bigStoryThread:
      'God’s plagues in Exodus 7–10 are not random displays of power; they dismantle Egypt’s false gods of Nile, sun, and empire so Pharaoh and Israel both know "que yo soy Jehová." In Matthew 16–20, Peter confesses Jesus as Messiah—and Jesus immediately defines His kingship through the cross and servanthood.',
    spanishSpotlight: {
      termEs: 'YO SOY (YHWH) • Redención • Siervo',
      meaningEn: 'I AM (Self-Existent Covenant God) • Buying Back Freedom • Servant',
      takeaway:
        'Whenever RVR60 prints "Jehová," it represents God’s personal Exodus 3 name (YHWH)—the faithful God who hears the cries of the oppressed.',
    },
    questions: [
      {
        id: 'w4-q1',
        question:
          'Why does God reveal Himself to Moses as "YO SOY EL QUE SOY" (Exodus 3:14)?',
        options: [
          'To hide His identity so Moses could not pray to Him.',
          'To declare His self-existent, faithful presence—the God who was, is, and will be with His people to rescue them.',
          'Because Pharaoh used that exact title.',
          'To signal that God only lived on Mount Sinai.',
        ],
        correctIndex: 1,
        explanation:
          'God’s name YHWH anchors Israel’s confidence: His faithfulness does not depend on human power or shifting empires.',
      },
      {
        id: 'w4-q2',
        question:
          'What is the theological purpose of the ten signs/plagues in Exodus 7–12?',
        options: [
          'They directly confront Egypt’s idols and Pharaoh’s false claim to divinity, showing YHWH alone is Lord of creation.',
          'They were accidental seasonal weather events.',
          'They punished Israel for moving to Goshen.',
          'They convinced Moses to stay in Midian.',
        ],
        correctIndex: 0,
        explanation:
          'Exodus 12:12 explicitly notes that God executes judgment on all the gods of Egypt, liberating Israel to worship the true Creator.',
      },
      {
        id: 'w4-q3',
        question:
          'Right after Peter confesses Jesus as Messiah in Matthew 16, how does Jesus redefine messianic greatness (Matt 16–20)?',
        options: [
          'By promising His disciples high seats in Rome.',
          'By teaching that the Son of Man came not to be served, but to serve and give His life as a ransom for many.',
          'By instructing them to avoid Jerusalem altogether.',
          'By replacing the Old Testament Scriptures.',
        ],
        correctIndex: 1,
        explanation:
          'Matthew 20:28 echoes Exodus’ ransom imagery and Isaiah’s Suffering Servant: true greatness in God’s Kingdom looks like sacrificial love.',
      },
    ],
  },
};

/**
 * Generates genuine, deterministically shuffled Biblical Study quizzes for Weeks 5–52
 * (zero schedule trivia, zero fixed correctIndex=0 — tests real Bible books, themes, and hermeneutics).
 */
export function getWeeklyReviewData(weekNumber: number): WeeklyReviewData {
  const curated = CURATED_WEEKLY_REVIEWS[weekNumber];
  if (curated) {
    return curated;
  }

  const sessions = getSessionsForWeek(weekNumber);
  const firstSession = sessions[0];
  const lastSession = sessions[sessions.length - 1];
  const era = ERA_BY_ID[firstSession.eraId];

  const firstOt = firstSession.otPassages[0];
  const lastOt = lastSession.otPassages[lastSession.otPassages.length - 1];
  const firstNt = firstSession.ntPassage;
  const lastNt = lastSession.ntPassage;

  const otBook = BOOK_BY_ID[firstOt.bookId];
  const ntBook = BOOK_BY_ID[firstNt.bookId];

  const otRangeSummary =
    firstOt.bookId === lastOt.bookId
      ? `${firstOt.bookNameEn} ${firstOt.chapters[0].chapter}–${lastOt.chapters[lastOt.chapters.length - 1].chapter}`
      : `${firstOt.labelEn} through ${lastOt.labelEn}`;

  const ntRangeSummary =
    firstNt.bookId === lastNt.bookId
      ? `${firstNt.bookNameEn} ${firstNt.chapters[0].chapter}–${lastNt.chapters[0].chapter}`
      : `${firstNt.labelEn} – ${lastNt.labelEn}`;

  const psalmNums = sessions
    .map((s) => s.psalmPassage?.chapters[0]?.chapter)
    .filter((n): n is number => typeof n === 'number');
  const psalmSummary =
    psalmNums.length > 0
      ? `Psalms ${psalmNums[0]}–${psalmNums[psalmNums.length - 1]}`
      : 'a Selah contemplative pause';

  // Q1: Genuine OT Book message & theology question (from real 66-book metadata)
  const otDistractors = seededShuffle(
    BIBLE_BOOKS.filter((b) => b.testament === 'OT' && b.id !== otBook.id),
    weekNumber * 17 + 3
  )
    .slice(0, 3)
    .map((b) => b.shortSummaryEn);

  const q1 = buildShuffledQuestion(
    `w${weekNumber}-q1`,
    `What is the core message of ${otBook.nameEn} (${otBook.nameEs}), which you studied this week?`,
    otBook.shortSummaryEn,
    otDistractors,
    `${otBook.nameEn} (${otBook.nameEs}, ${otBook.chapters} chapters · ${otBook.genre}) sits inside Era ${era.number}: ${era.title} — "${era.keyTheme}."`,
    weekNumber * 31 + 1
  );

  // Q2: Genuine NT Book message & purpose question
  const ntDistractors = seededShuffle(
    BIBLE_BOOKS.filter((b) => b.testament === 'NT' && b.id !== ntBook.id),
    weekNumber * 23 + 7
  )
    .slice(0, 3)
    .map((b) => b.shortSummaryEn);

  const q2 = buildShuffledQuestion(
    `w${weekNumber}-q2`,
    `What is the central focus of ${ntBook.nameEn} (${ntBook.nameEs}), your New Testament book this week?`,
    ntBook.shortSummaryEn,
    ntDistractors,
    `${ntBook.nameEn} (${ntBook.nameEs}) is a ${ntBook.genre} (${ntBook.authorTraditionEn}) — read alongside ${otRangeSummary} to trace how Christ fulfills Scripture.`,
    weekNumber * 37 + 5
  );

  // Q3: Genuine Biblical Hermeneutics OR OT↔NT Typology question tied to this week's books/genre
  const matchingOtNt = OT_NT_CONNECTIONS.find(
    (c) =>
      c.otBookId === otBook.id ||
      c.ntBookId === ntBook.id ||
      (c.sessionNumber >= firstSession.sessionNumber &&
        c.sessionNumber <= lastSession.sessionNumber)
  );

  let q3: WeeklyQuizQuestion;
  if (matchingOtNt && weekNumber % 2 === 1) {
    const otherConnDistractors = seededShuffle(
      OT_NT_CONNECTIONS.filter((c) => c.id !== matchingOtNt.id),
      weekNumber * 41 + 9
    )
      .slice(0, 3)
      .map((c) => `${c.ntTitle} (${c.ntRefEs})`);

    q3 = buildShuffledQuestion(
      `w${weekNumber}-q3`,
      `How does the New Testament echo "${matchingOtNt.otTitle}" (${matchingOtNt.otRefEs})?`,
      `${matchingOtNt.ntTitle} (${matchingOtNt.ntRefEs})`,
      otherConnDistractors,
      matchingOtNt.explanation,
      weekNumber * 43 + 11
    );
  } else {
    const targetGenre: LiteraryGenre =
      weekNumber % 3 === 0 ? ntBook.genre : otBook.genre;
    const allGenres: LiteraryGenre[] = [
      'Narrative',
      'Law',
      'Poetry',
      'Wisdom',
      'Prophecy',
      'Gospel',
      'Epistle',
      'Apocalyptic',
    ];
    const genreDistractors = seededShuffle(
      allGenres.filter((g) => g !== targetGenre),
      weekNumber * 47 + 13
    )
      .slice(0, 3)
      .map((g) => GENRE_ESSENTIALS[g].coreRule);

    q3 = buildShuffledQuestion(
      `w${weekNumber}-q3`,
      `Which reading strategy best fits Biblical ${targetGenre} (like ${
        targetGenre === ntBook.genre ? ntBook.nameEn : otBook.nameEn
      })?`,
      GENRE_ESSENTIALS[targetGenre].coreRule,
      genreDistractors,
      `${GENRE_ESSENTIALS[targetGenre].coreRule} Pitfall to avoid: ${GENRE_ESSENTIALS[targetGenre].keyPitfall}`,
      weekNumber * 53 + 17
    );
  }

  return {
    weekNumber,
    title: `Week ${weekNumber}: ${era.title}`,
    isCurated: false,
    storyRecap: `Across Sessions ${firstSession.sessionNumber}–${lastSession.sessionNumber}, you studied ${otRangeSummary} (${otBook.genre}) alongside ${ntRangeSummary} (${ntBook.genre}) and ${psalmSummary}.`,
    bigStoryThread: `Era ${era.number} (${era.title} — ${era.timeframe}) centers on "${era.keyTheme}." Notice how ${otBook.nameEn} raises covenant hopes that ${ntBook.nameEn} brings into sharper focus in Christ.`,
    spanishSpotlight: {
      termEs: `${otBook.nameEs} · ${ntBook.nameEs}`,
      meaningEn: `${otBook.nameEn} (${otBook.genre}) · ${ntBook.nameEn} (${ntBook.genre})`,
      takeaway: `Tip for ${otBook.genre}: ${GENRE_ESSENTIALS[otBook.genre].coreRule}`,
    },
    questions: [q1, q2, q3],
  };
}
