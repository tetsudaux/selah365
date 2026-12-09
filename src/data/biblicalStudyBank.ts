import type { LiteraryGenre, OtNtConnection, ScriptureAnchorRef } from '../types';
import { getSessionNumberForChapter } from './scheduleEngine';

/**
 * Single Source of Truth for Deep Biblical Pedagogy in Selah365.
 * 100% focused on learning the Bible—covenants, biblical theology, OT↔NT typology,
 * Hebrew/Greek theological concepts (never language-translation trivia), and hermeneutics.
 * Every sessionNumber is deterministically derived from SCHEDULE_260 so Review items
 * unlock strictly when their corresponding session has been completed.
 */

export const GENRE_ESSENTIALS: Record<
  LiteraryGenre,
  { coreRule: string; keyPitfall: string }
> = {
  Narrative: {
    coreRule: 'Follow plot, character contrast, and God’s covenant faithfulness—description is not always prescription.',
    keyPitfall: 'Avoid isolating single events as moral rules without asking how the author evaluates the character.',
  },
  Law: {
    coreRule: 'Read as Israel’s covenant charter showing God’s holiness, justice, and care for the vulnerable.',
    keyPitfall: 'Do not read Torah commands as earning salvation; God rescued Israel from Egypt before giving Sinai’s law.',
  },
  Poetry: {
    coreRule: 'Savor paired lines (parallelism) and vivid metaphors meant to form honest prayer and emotion.',
    keyPitfall: 'Avoid forcing poetic imagery (like "God’s wings") into flat literal prose.',
  },
  Wisdom: {
    coreRule: 'Read Proverbs as general principles of godly skill, balanced by Job and Ecclesiastes’ real-life complexity.',
    keyPitfall: 'Do not treat Proverbs as unconditional mechanical guarantees—read Job, Proverbs, and Ecclesiastes in dialogue.',
  },
  Prophecy: {
    coreRule: 'Hear covenant prosecutors confronting injustice and idolatry while announcing hope beyond exile.',
    keyPitfall: 'Prophecy is far more about covenant faithfulness in the prophet’s day than secret timeline decoding.',
  },
  Gospel: {
    coreRule: 'Read as theological biography announcing that Israel’s whole story reaches its climax in King Jesus.',
    keyPitfall: 'Notice each Gospel writer’s distinct portrait (Matthew: King/Torah; Mark: Servant; Luke: Outsiders; John: Divine Word).',
  },
  Epistle: {
    coreRule: 'Trace the letter’s full argument from grace (who Christ made you) to ethics (how to live).',
    keyPitfall: 'Never pull one sentence out of its paragraph—remember every letter addressed a real first-century church.',
  },
  Apocalyptic: {
    coreRule: 'Decode symbolic visions through Old Testament imagery (Daniel, Ezekiel, Exodus) to endure with hope.',
    keyPitfall: 'Symbols communicate cosmic spiritual reality and Christ’s victory—not literal sci-fi blueprints.',
  },
};

/**
 * Core Biblical Theology: 5 Biblical Covenants + Foundational Doctrines & Biblical Concepts.
 */
export interface BiblicalTheologyEntry {
  id: string;
  category: 'Covenant' | 'Biblical Theology' | 'Biblical Concept';
  prompt: string;
  answer: string;
  explanation: string;
  scriptureRef: ScriptureAnchorRef;
  sessionNumber: number;
}

const RAW_THEOLOGY_ENTRIES: Array<Omit<BiblicalTheologyEntry, 'sessionNumber'>> = [
  // === THE 5 BIBLICAL COVENANTS ===
  {
    id: 'theo-cov-noah',
    category: 'Covenant',
    prompt: 'What is the Noahic Covenant (Génesis 9) and what does the rainbow signify?',
    answer: 'God’s universal promise to sustain creation’s order—hanging His warrior bow in the clouds as a sign of peace.',
    explanation:
      'Rather than giving up on a violent world after the flood, God commits to preserve earth’s seasons as the stage for future redemption.',
    scriptureRef: { bookId: 'genesis', chapter: 9, labelEs: 'Génesis 9' },
  },
  {
    id: 'theo-cov-abraham',
    category: 'Covenant',
    prompt: 'What 3 promises form the Abrahamic Covenant (Génesis 12 & 15)?',
    answer: 'Land, a great family (descendencia), and blessing reaching every nation on earth.',
    explanation:
      'Right after Babel scatters humanity, God chooses one flawed family not for exclusive privilege, but to mediate blessing to all nations—fulfilled in Christ (Gálatas 3:8).',
    scriptureRef: { bookId: 'genesis', chapter: 12, labelEs: 'Génesis 12' },
  },
  {
    id: 'theo-cov-sinai',
    category: 'Covenant',
    prompt: 'What was Israel’s calling in the Sinai Covenant (Éxodo 19–24)?',
    answer: 'To live as a "kingdom of priests and a holy nation" displaying God’s justice and mercy to the world.',
    explanation:
      'God rescued Israel from Egypt first, then gave the Law at Sinai—showing that biblical obedience is always a response to grace, never its price.',
    scriptureRef: { bookId: 'exodus', chapter: 19, labelEs: 'Éxodo 19' },
  },
  {
    id: 'theo-cov-david',
    category: 'Covenant',
    prompt: 'What did God promise King David in the Davidic Covenant (2 Samuel 7)?',
    answer: 'An everlasting dynasty—a future Son of David whose kingdom of justice and peace will never end.',
    explanation:
      'When David offers to build God a temple ("casa"), God flips the offer and promises to build David an eternal royal "house"—fulfilled in Jesus (Lucas 1:32–33).',
    scriptureRef: { bookId: '2-samuel', chapter: 7, labelEs: '2 Samuel 7' },
  },
  {
    id: 'theo-cov-new',
    category: 'Covenant',
    prompt: 'What makes the New Covenant (Jeremías 31:31–34) fundamentally "new"?',
    answer: 'God writes His law inside human hearts by His Spirit and forgives sin completely.',
    explanation:
      'Promised amid Judah’s exile (Jeremías 31; Ezequiel 36:26), Jesus seals the New Covenant at the Last Supper ("esta copa es el nuevo pacto en mi sangre", Lucas 22:20).',
    scriptureRef: { bookId: 'jeremiah', chapter: 31, labelEs: 'Jeremías 31' },
  },

  // === CORE BIBLICAL THEOLOGY ===
  {
    id: 'theo-image-of-god',
    category: 'Biblical Theology',
    prompt: 'What does being made in the "Image of God" (Génesis 1:26–27) mean in ancient context?',
    answer: 'Every human bears royal dignity as God’s representative steward to cultivate and reflect His goodness.',
    explanation:
      'In surrounding ancient empires, only kings were called a god’s "image." Genesis gives royal worth to every man and woman—restored fully in Jesus (Colosenses 1:15).',
    scriptureRef: { bookId: 'genesis', chapter: 1, labelEs: 'Génesis 1' },
  },
  {
    id: 'theo-temple-presence',
    category: 'Biblical Theology',
    prompt: 'How does the theme of God’s Dwelling Place unfold from Genesis to Revelation?',
    answer: 'Eden → Tabernacle → Temple → Jesus ("habitó entre nosotros") → Church by the Spirit → New Creation.',
    explanation:
      'Scripture’s climax is not escaping earth for heaven, but heaven and earth reuniting so God dwells directly with His people (Apocalipsis 21:3).',
    scriptureRef: { bookId: 'john', chapter: 1, labelEs: 'Juan 1' },
  },
  {
    id: 'theo-kingdom-of-god',
    category: 'Biblical Theology',
    prompt: 'What is the "Kingdom of God" (Reino de Dios) that Jesus proclaims?',
    answer: 'God’s restorative reign breaking into the present world—already launched in Jesus, not yet fully consummated.',
    explanation:
      'Jesus’ healings, meals with outcasts, and Sermon on the Mount demonstrate what human life looks like where God’s will is done on earth as in heaven (Mateo 6:10).',
    scriptureRef: { bookId: 'matthew', chapter: 5, labelEs: 'Mateo 5' },
  },
  {
    id: 'theo-psalms-five-books',
    category: 'Biblical Theology',
    prompt: 'How is the Book of Psalms (Salmos) arranged as a unified book?',
    answer: 'Five books mirroring the five books of Torah—moving from honest lament through crisis toward five closing Hallelujah psalms.',
    explanation:
      'Psalms 1–2 form the gateway (Torah meditation + Messianic King), Books 1–3 carry raw laments of exile, and Books 4–5 crescendo into praise (Salmos 146–150).',
    scriptureRef: { bookId: 'psalms', chapter: 1, labelEs: 'Salmos 1' },
  },
  {
    id: 'theo-exile-return',
    category: 'Biblical Theology',
    prompt: 'Why is "Exile & Return" a recurring storyline across the entire Bible?',
    answer: 'It traces humanity’s alienation from Eden and God’s promise to lead His people home in a greater Exodus.',
    explanation:
      'From Eden’s east gate to Babylon, physical exile symbolizes spiritual separation—answered when Jesus brings humanity back into God’s presence (Isaías 40; Lucas 9:31).',
    scriptureRef: { bookId: 'isaiah', chapter: 40, labelEs: 'Isaías 40' },
  },
  {
    id: 'theo-day-of-lord',
    category: 'Biblical Theology',
    prompt: 'What do the Prophets mean by "The Day of the Lord" (El Día de Jehová)?',
    answer: 'God’s decisive arrival to confront human injustice and purify creation into lasting peace.',
    explanation:
      'Amos, Joel, and Zephaniah warn that the Day of the Lord challenges Israel’s complacency too—ultimately fulfilled through Christ’s cross, resurrection, and return.',
    scriptureRef: { bookId: 'joel', chapter: 2, labelEs: 'Joel 2' },
  },
  {
    id: 'theo-justification-grace',
    category: 'Biblical Theology',
    prompt: 'In Paul’s letters, how do Grace, Faith, and Good Works relate?',
    answer: 'God welcomes us freely by grace through faith alone—and that security empowers genuine love and obedience.',
    explanation:
      'Efesios 2:8–10 and Romanos 3–8 teach that good works never buy God’s favor; they are the natural fruit of belonging to God’s renewed family.',
    scriptureRef: { bookId: 'ephesians', chapter: 2, labelEs: 'Efesios 2' },
  },
  {
    id: 'theo-covenant-vs-contract',
    category: 'Biblical Concept',
    prompt: 'How is a biblical Covenant (Berit / Pacto) different from a legal contract?',
    answer: 'A contract trades goods with an exit clause; a biblical covenant binds persons in lifelong loyal family commitment.',
    explanation:
      'In Genesis 15:17, God walks between the sacrifice pieces alone—taking the full responsibility of covenant faithfulness upon Himself.',
    scriptureRef: { bookId: 'genesis', chapter: 15, labelEs: 'Génesis 15' },
  },
  {
    id: 'theo-atonement-kippur',
    category: 'Biblical Concept',
    prompt: 'What does Atonement (Heb. Kippur / Expiación in Levítico 16) accomplish?',
    answer: 'It covers sin and purifies sacred space so a holy God can dwell safely among imperfect people.',
    explanation:
      'Rather than bribing an angry deity, Leviticus presents sacrifice as God’s own gracious gift of life (Levítico 17:11) pointing forward to Christ’s once-for-all offering (Hebreos 9).',
    scriptureRef: { bookId: 'leviticus', chapter: 16, labelEs: 'Levítico 16' },
  },
];

export const BIBLICAL_THEOLOGY_BANK: BiblicalTheologyEntry[] = RAW_THEOLOGY_ENTRIES.map(
  (entry) => ({
    ...entry,
    sessionNumber: getSessionNumberForChapter(
      entry.scriptureRef.bookId,
      entry.scriptureRef.chapter
    ),
  })
);

/**
 * 17 Deep Hebrew & Greek Biblical Concepts (Exegesis & Theology — NEVER simple translation!).
 * Powers BOTH the "Concepts" Interactive Drill AND Biblical Concept flashcards.
 * Starts from Session 1 (3 concepts) and expands organically as sessions are completed.
 */
export interface BiblicalConceptEntry {
  id: string;
  conceptLabel: string;
  biblicalMeaning: string;
  rootAndRef: string;
  explanation: string;
  scriptureRef: ScriptureAnchorRef;
  sessionNumber: number;
}

const RAW_CONCEPT_ENTRIES: Array<Omit<BiblicalConceptEntry, 'sessionNumber'>> = [
  {
    id: 'concept-tselem',
    conceptLabel: 'Tselem (Imagen de Dios)',
    biblicalMeaning: 'Royal representative dignity calling every human to reflect God’s wisdom and care',
    rootAndRef: 'Hebrew: tselem · Génesis 1:26–27',
    explanation:
      'In the ancient Near East, only kings were called a god’s "image." Genesis bestows royal vocation and sacred worth on every man and woman.',
    scriptureRef: { bookId: 'genesis', chapter: 1, labelEs: 'Génesis 1' },
  },
  {
    id: 'concept-emanuel',
    conceptLabel: 'Emanuel (Dios con nosotros)',
    biblicalMeaning: 'God stepping personally into human history to restore Eden’s lost communion',
    rootAndRef: 'Hebrew: Immanuel · Mateo 1:23 · Isaías 7:14',
    explanation:
      'Matthew brackets his whole Gospel with God’s presence—opening with Emanuel (1:23) and closing with "he aquí yo estoy con vosotros todos los días" (28:20).',
    scriptureRef: { bookId: 'matthew', chapter: 1, labelEs: 'Mateo 1' },
  },
  {
    id: 'concept-ashre',
    conceptLabel: 'Ashre (Bienaventurado)',
    biblicalMeaning: 'Deeply rooted spiritual flourishing anchored in God’s Word—far beyond fleeting luck',
    rootAndRef: 'Hebrew: ashre · Salmos 1:1',
    explanation:
      'Psalm 1 pictures the bienaventurado life as a tree planted beside living streams—resilient and fruitful even in dry seasons.',
    scriptureRef: { bookId: 'psalms', chapter: 1, labelEs: 'Salmos 1' },
  },
  {
    id: 'concept-berit',
    conceptLabel: 'Berit (Pacto)',
    biblicalMeaning: 'Solemn relational vow binding God and His people in lifelong family loyalty',
    rootAndRef: 'Hebrew: berit · Génesis 6:18 · Génesis 15',
    explanation:
      'Introduced for the first time in Genesis 6:18, covenant—not cold legal contract—is the relational backbone of the entire Bible.',
    scriptureRef: { bookId: 'genesis', chapter: 6, labelEs: 'Génesis 6' },
  },
  {
    id: 'concept-mashiach',
    conceptLabel: 'Mashiach (Ungido / Mesías)',
    biblicalMeaning: 'God’s anointed royal rescuer appointed to bring justice, healing, and peace',
    rootAndRef: 'Hebrew: mashiach · Greek: christos · Salmos 2:2',
    explanation:
      'Israel’s kings were anointed with oil to mark God’s calling; Psalm 2 points forward to the ultimate Anointed Son fulfilled in Jesus.',
    scriptureRef: { bookId: 'psalms', chapter: 2, labelEs: 'Salmos 2' },
  },
  {
    id: 'concept-metanoia',
    conceptLabel: 'Metanoia / Shuv (Arrepentimiento)',
    biblicalMeaning: 'A complete reorientation of mind and life—turning homeward to God',
    rootAndRef: 'Greek: metanoia · Hebrew: shuv · Mateo 3:2 · Marcos 1:15',
    explanation:
      'Far beyond temporary guilt, repentance in both Testaments means leaving a destructive path and returning to God’s embrace.',
    scriptureRef: { bookId: 'matthew', chapter: 3, labelEs: 'Mateo 3' },
  },
  {
    id: 'concept-selah',
    conceptLabel: 'Selah (Salmos)',
    biblicalMeaning: 'A sacred musical pause inviting the reader to stop, weigh, and absorb a truth',
    rootAndRef: 'Hebrew: selah · 71 times in Salmos',
    explanation:
      'Built directly into Israel’s prayerbook to resist rushing—reminding us Scripture is meant to be savored, not merely skimmed.',
    scriptureRef: { bookId: 'psalms', chapter: 3, labelEs: 'Salmos 3' },
  },
  {
    id: 'concept-chesed',
    conceptLabel: 'Chesed (Misericordia)',
    biblicalMeaning: 'Unbreakable covenant loyalty & active faithfulness even when people fail',
    rootAndRef: 'Hebrew: chesed · Salmos 6:4 · Éxodo 34:6',
    explanation:
      'More than brief pity, chesed describes God’s stubborn commitment to keep His covenant promises across generations.',
    scriptureRef: { bookId: 'psalms', chapter: 6, labelEs: 'Salmos 6' },
  },
  {
    id: 'concept-euangelion',
    conceptLabel: 'Euangelion (Evangelio)',
    biblicalMeaning: 'Royal herald announcement that a new King has won victory and taken the throne',
    rootAndRef: 'Greek: euangelion · Isaías 52:7 · Marcos 1:1',
    explanation:
      'In the Roman world, euangelion announced an emperor’s victory; the Gospels subvert empire by proclaiming crucified-and-risen Jesus as true Lord.',
    scriptureRef: { bookId: 'mark', chapter: 1, labelEs: 'Marcos 1' },
  },
  {
    id: 'concept-shalom',
    conceptLabel: 'Shalom (Paz)',
    biblicalMeaning: 'Wholeness, flourishing & restored harmony with God, others, and creation',
    rootAndRef: 'Hebrew: shalom · Números 6:26 · Isaías 9:6',
    explanation:
      'Biblical peace is far richer than the absence of war—it means everything made whole and working as the Creator intended.',
    scriptureRef: { bookId: 'numbers', chapter: 6, labelEs: 'Números 6' },
  },
  {
    id: 'concept-shema',
    conceptLabel: 'Shemá (Oye, Israel)',
    biblicalMeaning: 'Listening so deeply to God that hearing automatically produces loving action',
    rootAndRef: 'Hebrew: shema · Deuteronomio 6:4–5',
    explanation:
      'Hebrew has no separate word for "obey"—to truly hear God (shema) is to trust and respond with heart, soul, and strength.',
    scriptureRef: { bookId: 'deuteronomy', chapter: 6, labelEs: 'Deuteronomio 6' },
  },
  {
    id: 'concept-koinonia',
    conceptLabel: 'Koinonía (Comunión)',
    biblicalMeaning: 'Deep shared partnership, Spirit-formed unity, and sacrificial generosity',
    rootAndRef: 'Greek: koinonia · Hechos 2:42 · Filipenses 1:5',
    explanation:
      'In Acts and Paul’s letters, koinonia means sharing life, resources, suffering, and mission together as one body in Christ.',
    scriptureRef: { bookId: 'acts', chapter: 2, labelEs: 'Hechos 2' },
  },
  {
    id: 'concept-yirat-yhwh',
    conceptLabel: 'Temor de Jehová',
    biblicalMeaning: 'Reverent awe that lets God—not human ego—define good and evil',
    rootAndRef: 'Hebrew: yirat YHWH · Proverbios 1:7 · Job 28:28',
    explanation:
      'Not terrified dread, but humble wonder before the Creator that anchors true wisdom in Proverbs, Job, and Psalms.',
    scriptureRef: { bookId: 'proverbs', chapter: 1, labelEs: 'Proverbios 1' },
  },
  {
    id: 'concept-hevel',
    conceptLabel: 'Hevel (Vanidad en Eclesiastés)',
    biblicalMeaning: 'Fleeting vapor or smoke—life is brief and impossible to control',
    rootAndRef: 'Hebrew: hevel · Eclesiastés 1:2',
    explanation:
      'Ecclesiastes does not claim life is worthless; it exposes the illusion of total control and calls us to receive each day as God’s gift.',
    scriptureRef: { bookId: 'ecclesiastes', chapter: 1, labelEs: 'Eclesiastés 1' },
  },
  {
    id: 'concept-mishpat',
    conceptLabel: 'Mishpat & Tsedeqah (Juicio y Justicia)',
    biblicalMeaning: 'Actively restoring right relationships & defending the vulnerable in society',
    rootAndRef: 'Hebrew · Génesis 18:19 · Amós 5:24',
    explanation:
      'In the Prophets, justice is not merely punishing wrongs; it is generously lifting up the poor, orphan, widow, and immigrant.',
    scriptureRef: { bookId: 'amos', chapter: 5, labelEs: 'Amós 5' },
  },
  {
    id: 'concept-qadosh',
    conceptLabel: 'Qadosh (Santidad)',
    biblicalMeaning: 'Set apart in radiant moral purity & creative goodness unlike anything else',
    rootAndRef: 'Hebrew: qadosh · Levítico 19:2 · Isaías 6:3',
    explanation:
      'Like the sun’s intense energy, God’s holiness is both awesome and life-giving—purifying what it touches rather than merely imposing rules.',
    scriptureRef: { bookId: 'isaiah', chapter: 6, labelEs: 'Isaías 6' },
  },
  {
    id: 'concept-remanente',
    conceptLabel: 'Remanente (Shear)',
    biblicalMeaning: 'A humble surviving core preserved by God to launch renewal after crisis',
    rootAndRef: 'Hebrew: shear · Isaías 10–11 · Romanos 11:5',
    explanation:
      'Even when kingdoms collapse into exile, God preserves a faithful seed through whom His covenant promises sprout anew.',
    scriptureRef: { bookId: 'isaiah', chapter: 11, labelEs: 'Isaías 11' },
  },
];

export const BIBLICAL_CONCEPTS_BANK: BiblicalConceptEntry[] = RAW_CONCEPT_ENTRIES.map(
  (entry) => ({
    ...entry,
    sessionNumber: getSessionNumberForChapter(
      entry.scriptureRef.bookId,
      entry.scriptureRef.chapter
    ),
  })
);

/**
 * 21 Canonical Old Testament ↔ New Testament Typology & Fulfillment Connections.
 * Powers BOTH the "OT ↔ NT" Interactive Drill AND Theology flashcards.
 * Starts from Session 1 (2 connections) and expands strictly as sessions are completed.
 */
interface RawOtNtConnection extends Omit<OtNtConnection, 'sessionNumber'> {
  /** Anchor chapter determining the exact completed session that unlocks this connection */
  unlockAnchor: 'ot' | 'nt';
}

const RAW_OT_NT_CONNECTIONS: RawOtNtConnection[] = [
  {
    id: 'otnt-new-genesis',
    otTitle: '“En el principio creó Dios...” (First Creation)',
    otRefEs: 'Génesis 1:1',
    otBookId: 'genesis',
    otChapter: 1,
    ntTitle: '“Libro de la genealogía (genesis) de Jesucristo”',
    ntRefEs: 'Mateo 1:1',
    ntBookId: 'matthew',
    ntChapter: 1,
    explanation:
      'Matthew intentionally opens with the Greek phrase biblos geneseos ("book of genesis") to announce that Jesus launches God’s new creation.',
    theme: 'New Creation',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-eden-emanuel',
    otTitle: 'Eden’s exile & the Seed of Promise',
    otRefEs: 'Génesis 3:15, 24',
    otBookId: 'genesis',
    otChapter: 3,
    ntTitle: 'Emanuel: “Dios con nosotros” saves His people',
    ntRefEs: 'Mateo 1:21–23',
    ntBookId: 'matthew',
    ntChapter: 1,
    explanation:
      'Genesis 3 ends with humanity exiled from God’s garden presence; Matthew 1 announces God stepping back into human history to dwell with us.',
    theme: 'God’s Presence',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-rescue-egypt',
    otTitle: 'God’s covenant shields Noah’s family through crisis',
    otRefEs: 'Génesis 6:8, 18',
    otBookId: 'genesis',
    otChapter: 6,
    ntTitle: 'God shields newborn Jesus from Herod in Egypt',
    ntRefEs: 'Mateo 2:13–15',
    ntBookId: 'matthew',
    ntChapter: 2,
    explanation:
      'Even amid violent rulers, God faithfully preserves His promised line—leading Jesus into Egypt so He steps directly into Israel’s story.',
    theme: 'Divine Protection',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-flood-baptism',
    otTitle: 'Noah’s dove over the waters & Psalm 2’s Royal Son',
    otRefEs: 'Génesis 8:8–11 · Salmos 2:7',
    otBookId: 'genesis',
    otChapter: 8,
    ntTitle: 'Spirit descends like a dove: “Este es mi Hijo amado”',
    ntRefEs: 'Mateo 3:16–17',
    ntBookId: 'matthew',
    ntChapter: 3,
    explanation:
      'At the Jordan, Matthew layers Noah’s dove (new creation emerging from water) with Psalm 2:7’s messianic coronation over Jesus.',
    theme: 'Anointed Son',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-abraham-blessing',
    otTitle: 'Call of Abraham: blessing for every nation',
    otRefEs: 'Génesis 12:1–3',
    otBookId: 'genesis',
    otChapter: 12,
    ntTitle: 'Light dawns in “Galilea de los gentiles”',
    ntRefEs: 'Mateo 4:15–17',
    ntBookId: 'matthew',
    ntChapter: 4,
    explanation:
      'God’s covenant with Abraham was always meant for all nations—echoed when Jesus launches His kingdom ministry in Galilee of the Gentiles.',
    theme: 'Blessing the Nations',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-melchizedek',
    otTitle: 'Melchizedek, Priest-King of Salem',
    otRefEs: 'Génesis 14:18 · Salmos 110:4',
    otBookId: 'genesis',
    otChapter: 14,
    ntTitle: 'Jesus, eternal High Priest after Melchizedek',
    ntRefEs: 'Hebreos 7:1–17',
    ntBookId: 'hebrews',
    ntChapter: 7,
    explanation:
      'Hebrews draws on Genesis 14 and Psalm 110 to show Jesus unites both royal kingship and permanent priesthood forever.',
    theme: 'Priesthood & Kingship',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-moriah',
    otTitle: 'God provides the ram on Mount Moriah',
    otRefEs: 'Génesis 22:8–14',
    otBookId: 'genesis',
    otChapter: 22,
    ntTitle: 'God did not spare His own Son for us',
    ntRefEs: 'Romanos 8:32 · Hebreos 11:17–19',
    ntBookId: 'romans',
    ntChapter: 8,
    explanation:
      'Abraham named the mountain "Jehová proveerá" when God supplied a substitute sacrifice—foreshadowing God providing His own beloved Son.',
    theme: 'Substitution',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-bethel-ladder',
    otTitle: 'Jacob’s stairway connecting heaven & earth',
    otRefEs: 'Génesis 28:12–17',
    otBookId: 'genesis',
    otChapter: 28,
    ntTitle: 'Angels ascending & descending on the Son of Man',
    ntRefEs: 'Juan 1:51',
    ntBookId: 'john',
    ntChapter: 1,
    explanation:
      'Jesus tells Nathanael that He Himself is the living Bethel—the meeting point where heaven opens directly onto earth.',
    theme: 'Heaven Meets Earth',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-passover',
    otTitle: 'Passover Lamb’s blood rescues Israel',
    otRefEs: 'Éxodo 12:1–13',
    otBookId: 'exodus',
    otChapter: 12,
    ntTitle: 'Jesus, “el Cordero de Dios” & our Passover',
    ntRefEs: 'Juan 1:29 · 1 Corintios 5:7',
    ntBookId: 'john',
    ntChapter: 1,
    explanation:
      'Just as the spotless lamb’s blood shielded Israel from judgment and launched the Exodus, Christ’s sacrifice liberates humanity from sin and death.',
    theme: 'Redemption & Sacrifice',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-manna',
    otTitle: 'Daily Manna from heaven in the desert',
    otRefEs: 'Éxodo 16:4–15',
    otBookId: 'exodus',
    otChapter: 16,
    ntTitle: '“Yo soy el pan de vida” from heaven',
    ntRefEs: 'Juan 6:31–35',
    ntBookId: 'john',
    ntChapter: 6,
    explanation:
      'Manna sustained Israel day by day in the wilderness; Jesus reveals Himself as the true bread from heaven giving eternal life.',
    theme: 'Provision',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-tabernacle',
    otTitle: 'God’s glory fills the Tabernacle tent',
    otRefEs: 'Éxodo 40:34–38',
    otBookId: 'exodus',
    otChapter: 40,
    ntTitle: 'The Word became flesh & “tabernacled” among us',
    ntRefEs: 'Juan 1:14',
    ntBookId: 'john',
    ntChapter: 1,
    explanation:
      'John deliberately uses the Greek verb eskenosen ("pitched his tent") so readers recognize Jesus as the living Tabernacle where God meets humanity.',
    theme: 'God’s Presence',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-jubilee',
    otTitle: 'Year of Jubilee: debts cancelled & captives freed',
    otRefEs: 'Levítico 25:8–17 · Isaías 61:1–2',
    otBookId: 'leviticus',
    otChapter: 25,
    ntTitle: 'Jesus proclaims “el año agradable del Señor”',
    ntRefEs: 'Lucas 4:18–21',
    ntBookId: 'luke',
    ntChapter: 4,
    explanation:
      'In Nazareth’s synagogue, Jesus announces that Israel’s ultimate Jubilee of spiritual and social liberation has arrived in Him.',
    theme: 'Liberation & Grace',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-bronze-serpent',
    otTitle: 'Bronze serpent lifted on a pole for healing',
    otRefEs: 'Números 21:8–9',
    otBookId: 'numbers',
    otChapter: 21,
    ntTitle: 'Son of Man lifted up so believers live',
    ntRefEs: 'Juan 3:14–16',
    ntBookId: 'john',
    ntChapter: 3,
    explanation:
      'Jesus cites Numbers 21 to explain to Nicodemus that looking in trust to the crucified Messiah brings healing from sin’s venom.',
    theme: 'Cross & Healing',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-david-throne',
    otTitle: 'Promise of David’s everlasting kingdom',
    otRefEs: '2 Samuel 7:12–16',
    otBookId: '2-samuel',
    otChapter: 7,
    ntTitle: 'Gabriel: “El Señor le dará el trono de David”',
    ntRefEs: 'Lucas 1:32–33',
    ntBookId: 'luke',
    ntChapter: 1,
    explanation:
      'Luke opens his Gospel by grounding Jesus’ birth directly in God’s covenant oath to David a thousand years earlier.',
    theme: 'Messianic Kingdom',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-jonah',
    otTitle: 'Jonah 3 days in the belly of the fish',
    otRefEs: 'Jonás 1:17',
    otBookId: 'jonah',
    otChapter: 1,
    ntTitle: 'The Sign of Jonah: 3 days in the heart of the earth',
    ntRefEs: 'Mateo 12:39–41',
    ntBookId: 'matthew',
    ntChapter: 12,
    explanation:
      'Jesus contrasts reluctant Jonah with Himself—the greater prophet who enters death willingly to bring mercy to all nations.',
    theme: 'Resurrection & Mission',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-suffering-servant',
    otTitle: 'Suffering Servant wounded for our transgressions',
    otRefEs: 'Isaías 53:4–7',
    otBookId: 'isaiah',
    otChapter: 53,
    ntTitle: 'Philip preaches Jesus from Isaiah 53',
    ntRefEs: 'Hechos 8:32–35 · 1 Pedro 2:24',
    ntBookId: 'acts',
    ntChapter: 8,
    explanation:
      'The earliest Christians read Isaiah 53 as the clearest Old Testament portrait of Jesus’ sacrificial love and vindication.',
    theme: 'Atonement',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-new-covenant',
    otTitle: 'New Covenant written on human hearts',
    otRefEs: 'Jeremías 31:31–34',
    otBookId: 'jeremiah',
    otChapter: 31,
    ntTitle: '“Esta copa es el nuevo pacto en mi sangre”',
    ntRefEs: 'Lucas 22:20 · Hebreos 8:8–13',
    ntBookId: 'luke',
    ntChapter: 22,
    explanation:
      'Jeremiah’s exile promise of inward renewal and full forgiveness is sealed by Jesus’ death and poured out by the Spirit.',
    theme: 'New Covenant',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-shepherd',
    otTitle: 'God promises to shepherd His scattered flock Himself',
    otRefEs: 'Ezequiel 34:11–16 · Salmos 23',
    otBookId: 'ezekiel',
    otChapter: 34,
    ntTitle: '“Yo soy el buen pastor” who lays down His life',
    ntRefEs: 'Juan 10:11–16',
    ntBookId: 'john',
    ntChapter: 10,
    explanation:
      'After Israel’s corrupt kings failed as shepherds in Ezekiel 34, God pledged to come shepherd His sheep personally—fulfilled in Jesus.',
    theme: 'Shepherd King',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-dry-bones',
    otTitle: 'Spirit breathes life into the Valley of Dry Bones',
    otRefEs: 'Ezequiel 37:1–14',
    otBookId: 'ezekiel',
    otChapter: 37,
    ntTitle: 'The Spirit gives resurrection life to mortal bodies',
    ntRefEs: 'Romanos 8:11 · Juan 20:22',
    ntBookId: 'romans',
    ntChapter: 8,
    explanation:
      'God’s ruach (breath/Spirit) re-animates dead exiles in Ezekiel 37—echoed when the risen Jesus breathes the Holy Spirit on His disciples.',
    theme: 'Holy Spirit & New Life',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-son-of-man',
    otTitle: '“Uno como un hijo de hombre” on heaven’s clouds',
    otRefEs: 'Daniel 7:13–14',
    otBookId: 'daniel',
    otChapter: 7,
    ntTitle: 'Jesus’ favorite self-title & trial declaration',
    ntRefEs: 'Marcos 14:62',
    ntBookId: 'mark',
    ntChapter: 14,
    explanation:
      'When Jesus calls Himself "Hijo del Hombre," He evokes Daniel 7’s exalted human ruler who receives everlasting dominion over all nations.',
    theme: 'Messianic Identity',
    unlockAnchor: 'ot',
  },
  {
    id: 'otnt-tree-of-life',
    otTitle: 'Eden’s River & Tree of Life lost in Genesis',
    otRefEs: 'Génesis 2:9–10',
    otBookId: 'genesis',
    otChapter: 2,
    ntTitle: 'River & Tree of Life healing the nations',
    ntRefEs: 'Apocalipsis 22:1–3',
    ntBookId: 'revelation',
    ntChapter: 22,
    explanation:
      'The Bible closes by restoring and surpassing its opening garden: Eden becomes a healed garden-city where the curse is no more.',
    theme: 'New Creation',
    unlockAnchor: 'nt',
  },
];

export const OT_NT_CONNECTIONS: OtNtConnection[] = RAW_OT_NT_CONNECTIONS.map(
  ({ unlockAnchor, ...conn }) => ({
    ...conn,
    sessionNumber:
      unlockAnchor === 'nt'
        ? getSessionNumberForChapter(conn.ntBookId, conn.ntChapter)
        : getSessionNumberForChapter(conn.otBookId, conn.otChapter),
  })
);
