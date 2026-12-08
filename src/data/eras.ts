import type { BiblicalEra } from '../types';

/**
 * The 16 Biblical Eras across the 52-week Selah365 journey,
 * organized into the 7 Old Testament historical-literary movements
 * while the New Testament (260 chapters) and Psalms (150 chapters)
 * walk alongside every week.
 */
export const BIBLICAL_ERAS: BiblicalEra[] = [
  {
    id: 'era-1',
    number: 1,
    title: 'Creation & Early Humanity',
    subtitle: 'Genesis 1–11',
    movement: 'Creation & Patriarchs',
    timeframe: 'Primeval History',
    description:
      'God speaks a good, ordered world into being and entrusts humanity with His image. Human rebellion fractures Eden, spiraling from Cain to Babel—yet a promise of restoration survives.',
    keyTheme: 'Good creation, broken trust, and the seed of promise',
  },
  {
    id: 'era-2',
    number: 2,
    title: 'The Patriarchs & Covenant Promise',
    subtitle: 'Genesis 12–50',
    movement: 'Creation & Patriarchs',
    timeframe: 'c. 2100–1800 BC',
    description:
      'God chooses one flawed family—Abraham, Isaac, Jacob, and Joseph—to bless all nations. Through detours, famine, and betrayal, God quietly weaves redemption.',
    keyTheme: 'Covenant faithfulness across four generations',
  },
  {
    id: 'era-3',
    number: 3,
    title: 'Exodus & Liberation',
    subtitle: 'Exodus 1–40',
    movement: 'Exodus & Law',
    timeframe: 'c. 1446 / 1260 BC',
    description:
      'Israel cries out from slavery in Egypt. God confronts Pharaoh, parts the sea, establishes His covenant at Sinai, and designs the Tabernacle to dwell among His people.',
    keyTheme: 'Rescue from bondage to covenant presence',
  },
  {
    id: 'era-4',
    number: 4,
    title: 'Holiness & Worship at Sinai',
    subtitle: 'Leviticus 1–27',
    movement: 'Exodus & Law',
    timeframe: 'At Mount Sinai',
    description:
      'How can a holy God live safely among imperfect humans? Leviticus reveals ritual atonement, sacred festivals, and ethical justice toward neighbor and stranger.',
    keyTheme: 'Atonement, purity, and loving your neighbor',
  },
  {
    id: 'era-5',
    number: 5,
    title: 'Wilderness & Covenant Renewal',
    subtitle: 'Numbers & Deuteronomy',
    movement: 'Exodus & Law',
    timeframe: '40 Years in the Desert',
    description:
      'Forty years of desert testing expose human grumbling and divine patience. On the plains of Moab, Moses calls a new generation to love the Lord with heart, soul, and strength.',
    keyTheme: 'Testing in the wilderness & wholehearted devotion',
  },
  {
    id: 'era-6',
    number: 6,
    title: 'Conquest of the Promised Land',
    subtitle: 'Joshua 1–24',
    movement: 'Conquest & Judges',
    timeframe: 'c. 1400–1200 BC',
    description:
      'Crossing the Jordan, Israel receives the land promised to Abraham. Joshua closes with a defining choice: "Choose this day whom you will serve."',
    keyTheme: 'Fulfilled promise and covenant loyalty',
  },
  {
    id: 'era-7',
    number: 7,
    title: 'Judges & the Faithful Remnant',
    subtitle: 'Judges & Ruth',
    movement: 'Conquest & Judges',
    timeframe: 'c. 1200–1050 BC',
    description:
      'A downward spiral of tribal chaos contrasts sharply with the quiet loyal love (hesed) of Ruth, a Moabite widow woven directly into the lineage of King David.',
    keyTheme: 'Moral drift vs. loyal love in dark times',
  },
  {
    id: 'era-8',
    number: 8,
    title: 'The United Kingdom',
    subtitle: '1 & 2 Samuel, 1 Chronicles',
    movement: 'United Kingdom',
    timeframe: 'c. 1050–970 BC',
    description:
      'Israel asks for a king. Saul falters, while David—shepherd, poet, and deeply flawed leader—receives God’s covenant promise of an eternal throne.',
    keyTheme: 'The humble king and the Davidic covenant',
  },
  {
    id: 'era-9',
    number: 9,
    title: 'The Wisdom Tradition',
    subtitle: 'Job, Proverbs, Ecclesiastes, Song of Songs',
    movement: 'Wisdom',
    timeframe: 'Solomonic & Timeless',
    description:
      'Step out of linear history to wrestle with suffering (Job), practical skill for living (Proverbs), life’s fleeting mystery (Ecclesiastes), and joyful love (Song of Songs).',
    keyTheme: 'Fear of the Lord & honest reflection on life',
  },
  {
    id: 'era-10',
    number: 10,
    title: 'The Divided Kingdom',
    subtitle: '1 & 2 Kings, 2 Chronicles',
    movement: 'Divided Kingdom & Prophets',
    timeframe: 'c. 930–586 BC',
    description:
      'Solomon’s temple shines, then the kingdom splits into Northern Israel and Southern Judah. Prophets like Elijah and Elisha confront idolatrous kings until both nations fall.',
    keyTheme: 'Power, idolatry, and the call to return',
  },
  {
    id: 'era-11',
    number: 11,
    title: 'Early Prophets to Israel & the Nations',
    subtitle: 'Obadiah, Joel, Jonah, Amos, Hosea, Micah',
    movement: 'Divided Kingdom & Prophets',
    timeframe: 'c. 840–700 BC',
    description:
      'Fiery poetic voices plead for social justice, confront religious hypocrisy, reveal God’s surprising mercy for Nineveh, and portray God as a heartbroken, faithful spouse.',
    keyTheme: 'Justice, mercy, and God’s compassion for nations',
  },
  {
    id: 'era-12',
    number: 12,
    title: 'Isaiah & the Suffering Servant',
    subtitle: 'Isaiah 1–66',
    movement: 'Divided Kingdom & Prophets',
    timeframe: 'c. 740–680 BC',
    description:
      'Spanning crisis, exile, and new creation, Isaiah paints the clearest Old Testament portrait of Immanuel, the Suffering Servant, and a renewed heaven and earth.',
    keyTheme: 'Judgment purified into cosmic renewal',
  },
  {
    id: 'era-13',
    number: 13,
    title: 'Judah’s Final Warning & Lament',
    subtitle: 'Nahum, Zephaniah, Habakkuk, Jeremiah, Lamentations',
    movement: 'Divided Kingdom & Prophets',
    timeframe: 'c. 650–586 BC',
    description:
      'As Babylon closes in on Jerusalem, prophets wrestle honestly with God’s silence, weep over a ruined city, and announce a coming New Covenant written on the heart.',
    keyTheme: 'Honest grief and the promise of a New Covenant',
  },
  {
    id: 'era-14',
    number: 14,
    title: 'Visions in Babylonian Exile',
    subtitle: 'Ezekiel & Daniel',
    movement: 'Exile & Return',
    timeframe: 'c. 597–539 BC',
    description:
      'Far from the Temple, exiles discover God’s presence travels with them. Dry bones breathe again, and Daniel models courageous faith inside pagan empires.',
    keyTheme: 'God’s sovereignty and Spirit-driven resurrection',
  },
  {
    id: 'era-15',
    number: 15,
    title: 'Return, Restoration & Courage',
    subtitle: 'Ezra, Esther, Nehemiah',
    movement: 'Exile & Return',
    timeframe: 'c. 538–430 BC',
    description:
      'A remnant returns to rebuild Jerusalem’s temple and walls amid opposition, while Queen Esther risks her life in Persia to save her people.',
    keyTheme: 'Rebuilding community and hidden providence',
  },
  {
    id: 'era-16',
    number: 16,
    title: 'Final Prophets & Advent Hope',
    subtitle: 'Haggai, Zechariah, Malachi',
    movement: 'Exile & Return',
    timeframe: 'c. 520–430 BC',
    description:
      'The rebuilt temple feels smaller than past glory, yet the final prophets look forward to a humble King arriving on a donkey and the Sun of Righteousness rising with healing.',
    keyTheme: 'Unfinished promises leaning toward the Messiah',
  },
];

export const ERA_BY_ID: Record<string, BiblicalEra> = Object.fromEntries(
  BIBLICAL_ERAS.map((era) => [era.id, era])
);
