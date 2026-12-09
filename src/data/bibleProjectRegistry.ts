import type { BibleProjectVideo, LiteraryGenre, SessionPlan } from '../types';
import { BIBLE_BOOKS } from './books';
import { getFirstSessionForBook, getSessionNumberForChapter } from './scheduleEngine';

function buildSearchUrl(query: string): string {
  return `https://www.youtube.com/@bibleproject/search?query=${encodeURIComponent(query)}`;
}

/**
 * Verified official @bibleproject English YouTube IDs ONLY.
 * Anti-hallucination guarantee: Any book or theme not present here renders
 * a clean official @bibleproject search link + an editable "Attach/Verify YouTube URL"
 * control so the app NEVER renders broken or fabricated iframes.
 */
const VERIFIED_BOOK_OVERVIEW_IDS: Record<string, { youtubeId: string; title?: string; duration?: string }> = {
  genesis: {
    youtubeId: 'KOUV7mWDI34',
    title: 'Overview: Genesis 1–11 (Part 1)',
    duration: '6:12',
  },
  exodus: {
    youtubeId: 'jH_aojNJM3E',
    title: 'Overview: Exodus 1–18 (Part 1)',
    duration: '6:44',
  },
  leviticus: {
    youtubeId: 'IJ-FekWUZzE',
    title: 'Overview: Leviticus',
    duration: '8:17',
  },
  job: {
    youtubeId: 'GswSg2ohqmA',
    title: 'The Book of Job — Wisdom Series',
    duration: '11:13',
  },
  psalms: {
    youtubeId: 'j9phNEaPrv8',
    title: 'Overview: Book of Psalms',
    duration: '7:48',
  },
  proverbs: {
    youtubeId: 'AzmYV8GNAIM',
    title: 'Overview: Proverbs',
    duration: '7:57',
  },
  ecclesiastes: {
    youtubeId: 'lrsQ1tc-2wk',
    title: 'Overview: Ecclesiastes',
    duration: '7:16',
  },
  'song-of-solomon': {
    youtubeId: '4KC7xE4fgOw',
    title: 'Overview: Song of Songs',
    duration: '6:42',
  },
  esther: {
    youtubeId: 'JydNSlufRIs',
    title: 'Overview: Esther',
    duration: '8:53',
  },
  daniel: {
    youtubeId: '9cSC9uobtPM',
    title: 'Overview: Daniel',
    duration: '8:58',
  },
  zechariah: {
    youtubeId: '_106IfO6Kc0',
    title: 'Overview: Zechariah',
    duration: '8:44',
  },
  malachi: {
    youtubeId: 'HPGShWZ4Jvk',
    title: 'Overview: Malachi',
    duration: '7:20',
  },
  matthew: {
    youtubeId: '3Dv4-n6OYGI',
    title: 'Overview: Matthew 1–13 (Part 1)',
    duration: '7:54',
  },
  mark: {
    youtubeId: 'HGHqu9-DtXk',
    title: 'Overview: Gospel of Mark',
    duration: '9:39',
  },
  luke: {
    youtubeId: 'XIb_dCIxzr0',
    title: 'Overview: Luke 1–9 (Part 1)',
    duration: '7:56',
  },
  titus: {
    youtubeId: 'PUEYCVXJM3k',
    title: 'Overview: Titus',
    duration: '7:35',
  },
};

/**
 * Additional Part 2 overview videos for longer pivotal books (all verified @bibleproject IDs).
 */
const PART_TWO_BOOK_VIDEOS: BibleProjectVideo[] = [
  {
    id: 'book-genesis-2',
    title: 'Overview: Genesis 12–50 (Part 2)',
    category: 'BOOK_OVERVIEW',
    duration: '7:34',
    description:
      'Traces God’s covenant promise through Abraham, Isaac, Jacob, and Joseph—and how God turns human betrayal into rescue for the nations.',
    youtubeId: 'F4isSyennFo',
    searchUrl: buildSearchUrl('Overview Genesis 12-50'),
    bookId: 'genesis',
    recommendedSession: getSessionNumberForChapter('genesis', 12),
  },
  {
    id: 'book-exodus-2',
    title: 'Overview: Exodus 19–40 (Part 2)',
    category: 'BOOK_OVERVIEW',
    duration: '6:52',
    description:
      'Explores Mount Sinai, the covenant laws, the golden calf crisis, and the building of the Tabernacle where God’s presence dwells.',
    youtubeId: 'oNpTha80yyE',
    searchUrl: buildSearchUrl('Overview Exodus 19-40'),
    bookId: 'exodus',
    recommendedSession: getSessionNumberForChapter('exodus', 19),
  },
  {
    id: 'book-matthew-2',
    title: 'Overview: Matthew 14–28 (Part 2)',
    category: 'BOOK_OVERVIEW',
    duration: '7:10',
    description:
      'Follows rising tension around Israel’s expectations of the Messiah through Jesus’ cross, resurrection, and Great Commission.',
    youtubeId: 'GGCF3OPWN14',
    searchUrl: buildSearchUrl('Overview Matthew 14-28'),
    bookId: 'matthew',
    recommendedSession: getSessionNumberForChapter('matthew', 14),
  },
  {
    id: 'book-luke-2',
    title: 'Overview: Luke 10–24 (Part 2)',
    category: 'BOOK_OVERVIEW',
    duration: '7:22',
    description:
      'Walks the road to Jerusalem with Jesus’ parables of mercy, His upside-down kingdom, crucifixion, and Emmaus resurrection reveal.',
    youtubeId: '26z_KhwNdD8',
    searchUrl: buildSearchUrl('Overview Luke 10-24'),
    bookId: 'luke',
    recommendedSession: getSessionNumberForChapter('luke', 10),
  },
];

/**
 * Literary genre primers ("How to Read the Bible" series) — triggered automatically
 * the first time a learner enters a new biblical literary style.
 */
export const HOW_TO_READ_VIDEOS: BibleProjectVideo[] = [
  {
    id: 'htr-story',
    title: 'The Story of the Bible',
    category: 'HOW_TO_READ',
    duration: '5:48',
    description:
      'See how 66 ancient books weave one unified story of God rescuing and renewing creation through Jesus.',
    youtubeId: '7_CGP-12AE0',
    searchUrl: buildSearchUrl('The Story of the Bible'),
    recommendedSession: 1,
  },
  {
    id: 'htr-literary-styles',
    title: 'Literary Styles in the Bible',
    category: 'HOW_TO_READ',
    duration: '4:44',
    description:
      'Why the Bible blends Narrative, Poetry, and Prose Discourse—and how spotting the style unlocks meaning.',
    youtubeId: 'oUXJ8Owes8E',
    searchUrl: buildSearchUrl('Literary Styles in the Bible'),
    recommendedSession: 1,
  },
  {
    id: 'htr-narrative',
    title: 'Plot in Biblical Narrative',
    category: 'HOW_TO_READ',
    duration: '5:21',
    description:
      'Learn how biblical storytellers layer conflict, repetition, and resolution so every scene connects to the larger plot.',
    youtubeId: 'dLFCE8z__hw',
    searchUrl: buildSearchUrl('Plot in Biblical Narrative'),
    genre: 'Narrative',
    recommendedSession: 1,
  },
  {
    id: 'htr-character',
    title: 'Character in Biblical Narrative',
    category: 'HOW_TO_READ',
    duration: '5:17',
    description:
      'Why biblical heroes are portrayed with unflinching honesty—not as flawless role models, but as mirrors of human need and divine grace.',
    youtubeId: '0EQDGax19xk',
    searchUrl: buildSearchUrl('Character in Biblical Narrative'),
    genre: 'Narrative',
    recommendedSession: 5,
  },
  {
    id: 'htr-setting',
    title: 'Setting in Biblical Narrative',
    category: 'HOW_TO_READ',
    duration: '5:22',
    description:
      'Discover how gardens, deserts, mountains, and Egypt act as recurring symbolic landscapes across Scripture.',
    youtubeId: '7FuT8WtoAK0',
    searchUrl: buildSearchUrl('Setting in Biblical Narrative'),
    genre: 'Narrative',
    recommendedSession: 7,
  },
  {
    id: 'htr-gospel',
    title: 'How to Read the Gospel',
    category: 'HOW_TO_READ',
    duration: '5:45',
    description:
      'Why four different authors wrote ancient biographies announcing the royal "good news" of Jesus’ kingdom.',
    youtubeId: 'xrzq_X1NNaA',
    searchUrl: buildSearchUrl('How to Read the Bible The Gospel'),
    genre: 'Gospel',
    recommendedSession: 1,
  },
  {
    id: 'htr-poetry',
    title: 'The Art of Biblical Poetry',
    category: 'HOW_TO_READ',
    duration: '5:12',
    description:
      'Hebrew poetry rhymes ideas rather than sounds—learn how paired lines (parallelism) slow us down to savor meaning.',
    youtubeId: 'q9yp1ZXbsEg',
    searchUrl: buildSearchUrl('The Art of Biblical Poetry'),
    genre: 'Poetry',
    recommendedSession: 1,
  },
  {
    id: 'htr-metaphor',
    title: 'Metaphor in Biblical Poetry',
    category: 'HOW_TO_READ',
    duration: '6:07',
    description:
      'How poetic imagery like shepherd, rock, and living water trains our imagination to experience God’s character.',
    youtubeId: 'L9W5afjndtU',
    searchUrl: buildSearchUrl('Metaphor in Biblical Poetry'),
    genre: 'Poetry',
    recommendedSession: 6,
  },
  {
    id: 'htr-law',
    title: 'How to Read Biblical Law',
    category: 'HOW_TO_READ',
    duration: '6:05',
    description:
      'Read the Torah’s commands not as a detached rulebook, but as wisdom embedded inside Israel’s rescue story.',
    youtubeId: 'Sew1kBIe-W0',
    searchUrl: buildSearchUrl('How to Read the Bible Biblical Law'),
    genre: 'Law',
    recommendedSession: 31,
  },
  {
    id: 'htr-wisdom',
    title: 'How to Read Wisdom Literature (Job, Proverbs, Ecclesiastes)',
    category: 'HOW_TO_READ',
    duration: '6:00',
    description:
      'Why Proverbs, Job, and Ecclesiastes must be read in conversation with each other to gain balanced wisdom.',
    youtubeId: null,
    searchUrl: buildSearchUrl('How to Read Wisdom Literature'),
    genre: 'Wisdom',
    recommendedSession: 108,
  },
  {
    id: 'htr-prophecy',
    title: 'How to Read the 15 Prophetic Books',
    category: 'HOW_TO_READ',
    duration: '5:34',
    description:
      'Understand the prophets as covenant watchmen calling Israel back to justice, faithfulness, and future hope.',
    youtubeId: 'edcqUu_BtN0',
    searchUrl: buildSearchUrl('How to Read the 15 Prophetic Books'),
    genre: 'Prophecy',
    recommendedSession: 167,
  },
  {
    id: 'htr-epistle',
    title: 'New Testament Letters: Historical Context',
    category: 'HOW_TO_READ',
    duration: '5:40',
    description:
      'Read Paul’s and the apostles’ epistles as pastoral letters written to real first-century communities.',
    youtubeId: 'GZuceW7eh5M',
    searchUrl: buildSearchUrl('New Testament Letters Historical Context'),
    genre: 'Epistle',
    recommendedSession: 118,
  },
  {
    id: 'htr-epistle-literary',
    title: 'New Testament Letters: Literary Context',
    category: 'HOW_TO_READ',
    duration: '4:21',
    description:
      'Trace paragraph flow and transition words ("therefore", "so that") to follow an apostle’s complete argument.',
    youtubeId: 'ZPZ2uABVMKA',
    searchUrl: buildSearchUrl('New Testament Letters Literary Context'),
    genre: 'Epistle',
    recommendedSession: 120,
  },
  {
    id: 'htr-apocalyptic',
    title: 'How to Read Apocalyptic Literature',
    category: 'HOW_TO_READ',
    duration: '6:58',
    description:
      'Apocalypse means "unveiling," not mere doom—decode the Old Testament symbols behind Daniel and Revelation.',
    youtubeId: 'UNDX4tUdj1Y',
    searchUrl: buildSearchUrl('How to Read Apocalyptic Literature'),
    genre: 'Apocalyptic',
    recommendedSession: 239,
  },
];

/**
 * Core biblical themes & word studies surfaced contextually throughout the year.
 */
export const THEME_WORD_STUDY_VIDEOS: BibleProjectVideo[] = [
  {
    id: 'theme-image-of-god',
    title: 'Image of God (Tselem)',
    category: 'THEME_WORD_STUDY',
    duration: '6:17',
    description:
      'What it means that every human is created as God’s royal representative (imagen y semejanza) to care for creation.',
    youtubeId: 'YbipxLDtY8c',
    searchUrl: buildSearchUrl('Image of God'),
    themeTag: 'Creation & Identity',
    recommendedSession: 1,
  },
  {
    id: 'theme-covenants',
    title: 'The Covenants (Pacto / Berit)',
    category: 'THEME_WORD_STUDY',
    duration: '5:38',
    description:
      'Traces God’s solemn partnership promises from Noah and Abraham to Sinai, David, and the New Covenant in Jesus.',
    youtubeId: null,
    searchUrl: buildSearchUrl('The Covenants BibleProject'),
    themeTag: 'Covenant',
    recommendedSession: 4,
  },
  {
    id: 'theme-shalom',
    title: 'Shalom — Biblical Peace',
    category: 'THEME_WORD_STUDY',
    duration: '3:49',
    description:
      'Peace in Scripture is far richer than the absence of conflict—it means wholeness, restoration, and flourishing.',
    youtubeId: 'oLYORLZOaZE',
    searchUrl: buildSearchUrl('Shalom Peace'),
    themeTag: 'Shalom / Peace',
    recommendedSession: 6,
  },
  {
    id: 'theme-justice',
    title: 'Justice (Mishpat & Tzedakah)',
    category: 'THEME_WORD_STUDY',
    duration: '6:18',
    description:
      'Biblical justice is not mere revenge—it is right relationships and proactive advocacy for the vulnerable.',
    youtubeId: 'A14THPoc4-4',
    searchUrl: buildSearchUrl('Justice BibleProject'),
    themeTag: 'Justice',
    recommendedSession: 8,
  },
  {
    id: 'theme-law',
    title: 'The Law (Torah)',
    category: 'THEME_WORD_STUDY',
    duration: '5:53',
    description:
      'Traces the story of the Torah across Scripture and how Jesus fulfills its heart: love God and love your neighbor.',
    youtubeId: '3BGO9Mmd_cU',
    searchUrl: buildSearchUrl('The Law BibleProject'),
    themeTag: 'Law / Torah',
    recommendedSession: 9,
  },
  {
    id: 'theme-messiah',
    title: 'The Messiah (Anointed King)',
    category: 'THEME_WORD_STUDY',
    duration: '5:40',
    description:
      'Follows the ancient expectation of an anointed rescuer from Genesis 3:15 through David to Jesus of Nazareth.',
    youtubeId: null,
    searchUrl: buildSearchUrl('Messiah BibleProject'),
    themeTag: 'Messiah',
    recommendedSession: 2,
  },
  {
    id: 'theme-hesed',
    title: 'Loyal Love (Hesed / Misericordia)',
    category: 'THEME_WORD_STUDY',
    duration: '5:30',
    description:
      'Unpacks the rich Hebrew word often translated "misericordia" in RVR60—God’s faithful, covenant-keeping love.',
    youtubeId: null,
    searchUrl: buildSearchUrl('Loyal Love Hesed'),
    themeTag: 'Loyal Love',
    recommendedSession: 10,
  },
  {
    id: 'theme-holiness',
    title: 'Holiness (Qadosh / Santidad)',
    category: 'THEME_WORD_STUDY',
    duration: '6:26',
    description:
      'Explores God’s radiant, dangerous goodness—like the sun—and how Jesus brings healing holiness to us.',
    youtubeId: null,
    searchUrl: buildSearchUrl('Holiness BibleProject'),
    themeTag: 'Holiness',
    recommendedSession: 31,
  },
  {
    id: 'theme-sacrifice-atonement',
    title: 'Sacrifice & Atonement (Expiación)',
    category: 'THEME_WORD_STUDY',
    duration: '6:40',
    description:
      'Demystifies Old Testament animal sacrifices and explains how atonement covers sin and restores life with God.',
    youtubeId: null,
    searchUrl: buildSearchUrl('Sacrifice and Atonement'),
    themeTag: 'Atonement',
    recommendedSession: 32,
  },
  {
    id: 'theme-ot-overview',
    title: 'Old Testament / TaNaK Complete Overview',
    category: 'THEME_WORD_STUDY',
    duration: '12:44',
    description:
      'A bird’s-eye tour of the entire Hebrew Bible showing how Torah, Prophets, and Writings form one unified design.',
    youtubeId: 'ALsluAKBZ-c',
    searchUrl: buildSearchUrl('Old Testament Summary Complete Animated Overview'),
    themeTag: 'Big Story',
    recommendedSession: 1,
  },
];

/**
 * Generates BOOK_OVERVIEW entries for all 66 canonical books + Part 2 overviews.
 */
export const BOOK_OVERVIEW_VIDEOS: BibleProjectVideo[] = [
  ...BIBLE_BOOKS.map((book) => {
    const verified = VERIFIED_BOOK_OVERVIEW_IDS[book.id];
    return {
      id: `book-${book.id}`,
      title: verified?.title ?? `Overview: ${book.nameEn}`,
      category: 'BOOK_OVERVIEW' as const,
      duration: verified?.duration ?? '~7 min',
      description: book.shortSummaryEn,
      youtubeId: verified?.youtubeId ?? null,
      searchUrl: buildSearchUrl(`Overview ${book.nameEn}`),
      bookId: book.id,
      recommendedSession: getFirstSessionForBook(book.id),
    };
  }),
  ...PART_TWO_BOOK_VIDEOS,
];

export const ALL_BIBLE_PROJECT_VIDEOS: BibleProjectVideo[] = [
  ...HOW_TO_READ_VIDEOS,
  ...THEME_WORD_STUDY_VIDEOS,
  ...BOOK_OVERVIEW_VIDEOS,
];

export const VIDEO_BY_ID: Record<string, BibleProjectVideo> = Object.fromEntries(
  ALL_BIBLE_PROJECT_VIDEOS.map((v) => [v.id, v])
);

export const PRIMARY_GENRE_VIDEO_ID: Record<LiteraryGenre, string> = {
  Narrative: 'htr-narrative',
  Gospel: 'htr-gospel',
  Poetry: 'htr-poetry',
  Law: 'htr-law',
  Wisdom: 'htr-wisdom',
  Prophecy: 'htr-prophecy',
  Epistle: 'htr-epistle',
  Apocalyptic: 'htr-apocalyptic',
};

/**
 * Returns the contextual BibleProject videos for a given session:
 * 1. Automatic BOOK_OVERVIEW videos for any new OT/NT book or mid-book Part 2 hinge.
 * 2. Automatic HOW_TO_READ genre primers when entering a new literary style.
 * 3. Optional contextual THEME_WORD_STUDY video if suggested for the session.
 */
export function getVideosForSession(
  session: SessionPlan,
  suggestedThemeVideoId?: string
): BibleProjectVideo[] {
  const results: BibleProjectVideo[] = [];
  const seen = new Set<string>();

  const pushIfNew = (id: string) => {
    if (seen.has(id)) return;
    const v = VIDEO_BY_ID[id];
    if (v) {
      seen.add(id);
      results.push(v);
    }
  };

  for (const bookId of session.newBookIds) {
    pushIfNew(`book-${bookId}`);
  }
  for (const specialId of session.specialVideoIds) {
    pushIfNew(specialId);
  }
  for (const genre of session.newGenres) {
    pushIfNew(PRIMARY_GENRE_VIDEO_ID[genre]);
  }
  if (suggestedThemeVideoId) {
    pushIfNew(suggestedThemeVideoId);
  }

  return results;
}

/**
 * Safely parses a pasted YouTube URL or 11-character ID into a clean video ID, or null if invalid.
 */
export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Bare 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const candidate = url.pathname.replace(/^\//, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }
      const embedMatch = url.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
      if (embedMatch) {
        return embedMatch[1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function buildNoCookieEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`;
}
