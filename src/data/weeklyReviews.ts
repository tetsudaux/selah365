import type { WeeklyReviewData } from '../types';
import { ERA_BY_ID } from './eras';
import { formatSessionSummaryEn, getSessionsForWeek } from './scheduleEngine';

const CURATED_WEEKLY_REVIEWS: Record<number, WeeklyReviewData> = {
  1: {
    weekNumber: 1,
    title: 'Week 1 Consolidation: Creation, Covenant & Kingdom Dawn',
    isCurated: true,
    storyRecap:
      'In your opening week (Genesis 1–15, Matthew 1–5, Psalms 1–3), you traced the grand arc from Eden’s "very good" creation through humanity’s spiral of violence, flood, and Babel—right to the turning point of the entire Old Testament: God’s covenant promise to bless every nation through Abraham. Alongside Genesis, you watched Matthew introduce Jesus as Emanuel, pass through the Jordan’s waters, overcome wilderness testing, and proclaim the upside-down blessings of the Sermon on the Mount.',
    bigStoryThread:
      'Eden’s exile (Genesis 3) asks: "How can heaven and earth ever be reunited?" Week 1 gives the three-part answer: God promises a rescuer (Gen 3:15), swears a unilateral covenant with Abraham (Gen 12 & 15), and steps into history Himself as Emanuel—"Dios con nosotros" (Matt 1:23).',
    spanishSpotlight: {
      termEs: 'Pacto • Bienaventurado • Selah',
      meaningEn: 'Covenant • Deeply Flourishing • Pause & Weigh',
      takeaway:
        'Three anchor words from Week 1 that will echo all year in RVR60: God binds Himself by pacto, invites us into the flourishing life of bienaventuranza, and calls us to unhurried Selah pauses.',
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
    title: 'Week 2 Consolidation: The God Who Sees, Provides & Sends',
    isCurated: true,
    storyRecap:
      'Week 2 (Genesis 16–30, Matthew 6–10, Psalms 4–6) followed Abraham, Sarah, Hagar, Isaac, Rebekah, and Jacob through twenty-five years of waiting, laughter, testing on Mount Moriah, family rivalry, and a startling stairway dream at Bethel. In Matthew 6–10, Jesus taught unanxious trust in the Father who sees in secret, built lives on solid rock, healed the untouchable, dined with outsiders, and commissioned twelve apostles—mirroring Jacob’s growing twelve-tribe family.',
    bigStoryThread:
      'Throughout Week 2, human shortcuts and scheming (Hagar’s mistreatment, Jacob’s stolen blessing) keep threatening the promise—yet God refuses to abandon messy people. He meets the overlooked (Hagar and Leah), provides the substitute ram on Moriah (Yahweh Yireh), and comes as a Physician for the sick in Matthew 9.',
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
};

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

  return {
    weekNumber,
    title: `Week ${weekNumber} Consolidation: ${era.title}`,
    isCurated: false,
    storyRecap: `Across Sessions ${firstSession.sessionNumber}–${lastSession.sessionNumber}, you walked through ${otRangeSummary} in the Old Testament, ${ntRangeSummary} in the New Testament, and prayed through ${psalmSummary}.`,
    bigStoryThread: `This week lives inside Era ${era.number} (${era.title} — ${era.timeframe}), highlighting "${era.keyTheme}." Watch how your Old Testament reading sets up longings and promises that ${firstNt.bookNameEn} illuminates in Christ.`,
    spanishSpotlight: {
      termEs: `${firstOt.bookNameEs} & ${firstNt.bookNameEs}`,
      meaningEn: `${firstOt.bookNameEn} & ${firstNt.bookNameEn}`,
      takeaway: `Review any unfamiliar Spanish RVR60 expressions you jotted down this week—even 2 retained words per week builds over 100 biblical terms in a year.`,
    },
    questions: [
      {
        id: `w${weekNumber}-q1`,
        question: `Which Biblical Era anchored your Old Testament reading during Week ${weekNumber}?`,
        options: [
          `Era ${era.number}: ${era.title}`,
          era.number === 1 ? 'Era 8: The United Kingdom' : 'Era 1: Creation & Early Humanity',
          era.number === 14 ? 'Era 6: Conquest of the Promised Land' : 'Era 14: Visions in Babylonian Exile',
          era.number === 16 ? 'Era 3: Exodus & Liberation' : 'Era 16: Final Prophets & Advent Hope',
        ],
        correctIndex: 0,
        explanation: `Week ${weekNumber} sits inside Era ${era.number} (${era.title} — ${era.movement}), focusing on "${era.keyTheme}."`,
      },
      {
        id: `w${weekNumber}-q2`,
        question: `Which New Testament anchor passages accompanied your Old Testament readings in Week ${weekNumber}?`,
        options: [
          ntRangeSummary,
          firstNt.bookId === 'revelation' ? 'Matthew 1–5' : 'Revelation 18–22',
          firstNt.bookId === 'acts' ? 'Romans 1–5' : 'Acts 1–5',
          firstNt.bookId === 'john' ? 'James 1–5' : 'John 1–5',
        ],
        correctIndex: 0,
        explanation: `Your daily New Testament chapter rhythm moved steadily through ${ntRangeSummary} across Sessions ${firstSession.sessionNumber}–${lastSession.sessionNumber}.`,
      },
      {
        id: `w${weekNumber}-q3`,
        question: `Which of the following matches Session ${firstSession.sessionNumber}’s reading combination?`,
        options: [
          formatSessionSummaryEn(firstSession),
          'Genesis 1–3 • Matthew 1 • Psalms 1',
          'Malachi 3–4 • Revelation 22',
          'Exodus 1–3 • Mark 1 • Psalms 23',
        ].map((opt, idx) =>
          idx > 0 && opt === formatSessionSummaryEn(firstSession)
            ? 'Joshua 1–3 • Luke 1 • Psalms 42'
            : opt
        ),
        correctIndex: 0,
        explanation: `Session ${firstSession.sessionNumber} opened Week ${weekNumber} with ${formatSessionSummaryEn(firstSession)}.`,
      },
    ],
  };
}
