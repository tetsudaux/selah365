import type { LiteraryGenre, SessionPlan, SessionStudyGuide } from '../types';
import { BOOK_BY_ID } from './books';
import { ERA_BY_ID } from './eras';

export const GENRE_MICRO_TIPS: Record<LiteraryGenre, string> = {
  Narrative:
    'Biblical stories rarely state a moral outright. Watch repeated words, character contrasts, and how God responds faithfully even when human characters stumble.',
  Gospel:
    'The Gospels are theological biographies announcing that Israel’s long-awaited King has arrived. Notice how every story echoes Old Testament promises.',
  Poetry:
    'Hebrew poetry rhymes ideas rather than sounds. Read each pair of lines slowly—the second line usually deepens, mirrors, or contrasts the first.',
  Law:
    'Read biblical laws inside the story of Israel’s rescue—not as a cold legal code, but as wisdom showing what a community shaped by God’s presence looks like.',
  Wisdom:
    'Wisdom books invite you to ponder real-life patterns and honest tensions. Proverbs gives general principles, while Job and Ecclesiastes explore the exceptions.',
  Prophecy:
    'Prophets are covenant watchmen speaking to their own historical moment first, calling people back to justice and pointing forward to God’s future renewal.',
  Epistle:
    'Letters are half of a real conversation with an early church. Ask: what concrete struggle were these believers facing, and how does the gospel reshape it?',
  Apocalyptic:
    'Apocalyptic literature uses vivid symbolic imagery (drawn mostly from the Old Testament) to pull back the curtain on spiritual reality and give suffering believers hope.',
};

const CURATED_STUDY_GUIDES: Record<number, SessionStudyGuide> = {
  1: {
    sessionNumber: 1,
    isCurated: true,
    title: 'In the Beginning & A New Genesis',
    primaryGenre: 'Narrative',
    genreTip: GENRE_MICRO_TIPS.Narrative,
    bigStoryContext: [
      'Everything begins here: God speaks order, beauty, and blessing out of dark chaos, appointing humans as His image-bearers to cultivate creation.',
      'Across the Bible, Matthew 1 deliberately opens with the Greek words "book of genesis" (genealogy), signaling that Jesus launches God’s new creation.',
    ],
    watchFor: [
      'In Genesis 1–3, track how God’s sevenfold verdict "era bueno" (it was good) fractures the moment humans choose to define good and evil on their own terms.',
      'In Matthew 1, notice the surprising inclusion of four outsider women (Tamar, Rahab, Ruth, Bathsheba) in Jesus’ family tree—grace woven into messy history from Day 1.',
    ],
    bilingualBridge: [
      {
        termEs: 'Imagen y semejanza',
        literalOrArchaismsNote: 'Gen 1:26 — classical RVR60 pairing',
        meaningEn: 'Image and likeness (royal representatives)',
        hebrewOrGreekRoot: 'Hebrew: tselem / demut',
        contextExample:
          'Ancient kings placed statues ("images") across their territory to represent their rule. Calling humans God’s imagen means every person carries sacred dignity and stewardship.',
      },
      {
        termEs: 'Emanuel',
        meaningEn: 'God with us',
        hebrewOrGreekRoot: 'Hebrew: Immanuel (Matt 1:23)',
        contextExample:
          'In Genesis 3 humanity is exiled from God’s garden presence; Matthew 1 announces that God Himself has stepped back into human history to dwell with us.',
      },
      {
        termEs: 'Bienaventurado',
        literalOrArchaismsNote: 'Archaic Spanish in RVR60 (Psalm 1:1)',
        meaningEn: 'Deeply blessed, flourishing, truly thriving',
        hebrewOrGreekRoot: 'Hebrew: ashre',
        contextExample:
          'More than fleeting luck or happiness, bienaventurado describes a life deeply rooted like a tree beside steady streams of water.',
      },
    ],
    keyTakeaway:
      'The Bible does not begin with human failure—it begins with a good Creator, a sacred human calling, and a stubborn promise that fractured communion will be healed.',
    bigStoryConnection:
      'Genesis 3:15 whispers the first promise of a future descendant who will crush the serpent’s head. Matthew 1 introduces that descendant as Jesus—Emanuel, God with us—while Psalm 1 invites you to anchor your daily rhythm in meditating on God’s word.',
    goDeeperNote:
      'In Spanish RVR60, Genesis 1:2 says the earth was "desordenada y vacía" (formless and empty). Days 1–3 solve the formlessness by creating spaces (light, sky, land), and Days 4–6 solve the emptiness by filling those spaces with inhabitants (sun/stars, birds/fish, animals/humans). The literary symmetry itself mirrors a wise, ordered Creator.',
    comprehensionCheck: {
      question:
        'How does Matthew 1 intentionally connect the birth of Jesus back to Genesis 1–3?',
      options: [
        'It retells the six days of creation verbatim.',
        'It opens with a genealogy echoing "genesis" and names Jesus "Emanuel" (God with us), reversing Eden’s exile.',
        'It lists only sinless kings to prove Israel never failed.',
        'It takes place in the Garden of Eden.',
      ],
      correctIndex: 1,
      explanation:
        'Matthew opens with "Libro de la genealogía" (Greek: biblos geneseos) and culminates in the title Emanuel ("Dios con nosotros"), revealing Jesus as the dawn of a restored relationship with God.',
    },
    reflectionPrompt:
      'Psalm 1 compares a person who meditates on Scripture to a tree planted beside flowing water. As you begin Day 1 of Selah365, what one gentle habit will help keep your roots near this stream without turning it into a stressful chore?',
    suggestedThemeVideoId: 'theme-image-of-god',
  },

  2: {
    sessionNumber: 2,
    isCurated: true,
    title: 'Fractured Brothers & the First Covenant',
    primaryGenre: 'Narrative',
    genreTip:
      'Notice how Genesis 4–6 accelerates rapidly: one small seed of resentment (Cain) spirals into systemic violence across the earth within generations.',
    bigStoryContext: [
      'Outside Eden, sin moves from a quiet bite of fruit to jealousy, murder, and a world filled with violence—grieving God’s heart deeply.',
      'Yet right inside humanity’s darkest chapter, God introduces a lifeline word for the first time in Scripture: "Pacto" (Covenant).',
    ],
    watchFor: [
      'In Genesis 4:7, notice God’s gentle warning to Cain before he acts—sin is pictured as a predator crouching at the door, yet Cain still has a choice.',
      'Compare Pharaoh-like King Herod’s violent insecurity in Matthew 2 with the humble wonder of Gentile Magi traveling far to worship a newborn King.',
    ],
    bilingualBridge: [
      {
        termEs: 'Halló gracia',
        literalOrArchaismsNote: 'Gen 6:8 — classic RVR60 idiom',
        meaningEn: 'Found grace / unmerited favor',
        hebrewOrGreekRoot: 'Hebrew: chen',
        contextExample:
          'Before Noah ever builds an ark, grace comes first. God’s rescue always starts with His compassionate initiative, not human perfection.',
      },
      {
        termEs: 'Pacto',
        meaningEn: 'Covenant (binding relational promise)',
        hebrewOrGreekRoot: 'Hebrew: berit (Gen 6:18)',
        contextExample:
          'Unlike a cold business contract, a biblical pacto is a solemn vow of lifelong loyalty—closer to marriage vows than a legal transaction.',
      },
      {
        termEs: 'Magos',
        literalOrArchaismsNote: 'Matt 2:1 — often misunderstood as "magicians"',
        meaningEn: 'Magi / Eastern wise scholars & astronomers',
        hebrewOrGreekRoot: 'Greek: magoi',
        contextExample:
          'In RVR60, "magos" does not mean stage illusionists—it refers to learned scholars from Persia/Babylon who studied the heavens and ancient royal writings.',
      },
    ],
    keyTakeaway:
      'Even when human violence breaks God’s heart (Gen 6:6), God does not walk away from creation—He steps in with covenant grace to preserve a future.',
    bigStoryConnection:
      'Just as Noah’s family survived violent chaos through God’s deliverance, Jesus survives Herod’s violence by fleeing to Egypt (Matt 2:13–15), stepping straight into Israel’s ancient story so He can redeem it from the inside.',
    goDeeperNote:
      'Genesis 6:6 uses bold human emotion to describe God: "le dolió en su corazón" (His heart was filled with pain). The Bible never portrays God as a detached, unfeeling force—sin hurts Him precisely because He loves what He made.',
    comprehensionCheck: {
      question:
        'Which foundational biblical term makes its very first appearance in Genesis 6:18?',
      options: [
        'Expiación (Atonement)',
        'Pacto (Covenant)',
        'Templo (Temple)',
        'Profeta (Prophet)',
      ],
      correctIndex: 1,
      explanation:
        'In Genesis 6:18 ("Mas estableceré mi pacto contigo"), God introduces the concept of covenant—a solemn relational commitment that will anchor the entire Bible.',
    },
    reflectionPrompt:
      'In Matthew 2, Herod responds to Jesus with fearful control while the Magi respond with costly generosity and joy. Where in your week do you feel tempted to cling to control instead of trusting God’s quiet work?',
    suggestedThemeVideoId: 'theme-messiah',
  },

  3: {
    sessionNumber: 3,
    isCurated: true,
    title: 'Through the Waters into New Creation',
    primaryGenre: 'Narrative',
    genreTip:
      'Watch for "echo patterns" in Scripture: passing through chaotic waters into dry land (Creation, Flood, Red Sea, Baptism) signals God starting fresh.',
    bigStoryContext: [
      'The flood temporarily returns the world to Genesis 1’s watery chaos before God sends a wind ("viento/ruakh") to calm the waters and restart humanity with Noah.',
      'In Matthew 3, Jesus steps down into the Jordan River—identifying with broken humanity as the Spirit descends like a dove, echoing Noah’s dove.',
    ],
    watchFor: [
      'In Genesis 9:12–16, notice the Hebrew word for rainbow ("arco") is literally a warrior’s bow—God hangs His weapon up in the clouds, pointing away from earth.',
      'In Psalm 2, notice how Israel’s kings were called God’s "anointed" (Ungido / Messiah) and "Son"—the exact voice heard from heaven at Jesus’ baptism in Matthew 3:17!',
    ],
    bilingualBridge: [
      {
        termEs: 'Pacto perpetuo',
        meaningEn: 'Everlasting covenant',
        hebrewOrGreekRoot: 'Hebrew: berit olam (Gen 9:16)',
        contextExample:
          'God binds Himself unilaterally to preserve the rhythms of seedtime and harvest for every living creature—human and animal alike.',
      },
      {
        termEs: 'Arrepentíos',
        literalOrArchaismsNote: 'RVR60 vosotros plural command (Matt 3:2)',
        meaningEn: 'Repent (re-orient your mind, heart, and direction)',
        hebrewOrGreekRoot: 'Greek: metanoeite',
        contextExample:
          'Note RVR60’s classic "vosotros" ending (-íos). Repentance isn’t self-loathing; it’s turning around to align your life with God’s arriving kingdom.',
      },
      {
        termEs: 'Ungido',
        meaningEn: 'Anointed One (Messiah / Christ)',
        hebrewOrGreekRoot: 'Hebrew: Mashiach (Psalm 2:2)',
        contextExample:
          'Kings and priests were anointed with oil to mark God’s calling. "Messiah" (Hebrew) and "Christ" (Greek) both literally mean Ungido.',
      },
    ],
    keyTakeaway:
      'God’s judgment is never His final word—He passes humanity through the waters to wash, renew, and speak blessing ("Este es mi Hijo amado").',
    bigStoryConnection:
      'Notice the breathtaking echo across all three readings today: Noah’s dove brings news of a cleansed earth (Gen 8), the Spirit descends like a dove over Jesus in the waters (Matt 3), and the Father quotes Psalm 2:7 ("Mi Hijo eres tú") over Jesus.',
    goDeeperNote:
      'In RVR60 you will frequently encounter Spanish "vosotros" verb forms (arrepentíos, fructificad, multiplicaos, mirad). Think of them as a warm plural "y’all"—they never change the core meaning, and recognizing the -ad/-ed/-id/-íos endings unlocks smooth reading fast!',
    comprehensionCheck: {
      question:
        'What striking symbol connects Genesis 8, Matthew 3, and Psalm 2 in today’s session?',
      options: [
        'A dove signaling renewal after the waters, paired with God naming His Anointed Son.',
        'The building of Solomon’s temple in Jerusalem.',
        'The giving of the Ten Commandments on stone tablets.',
        'Paul’s missionary voyage across the Mediterranean.',
      ],
      correctIndex: 0,
      explanation:
        'Matthew 3 intentionally layers Genesis’ dove-over-waters motif with Psalm 2’s royal declaration ("Este es mi Hijo amado") to announce Jesus as the true King of new creation.',
    },
    reflectionPrompt:
      'Before Jesus performs a single miracle or preaches a sermon, the Father speaks love and delight over Him (Matt 3:17). How would your pace today shift if you acted from God’s love rather than trying to earn it?',
  },

  4: {
    sessionNumber: 4,
    isCurated: true,
    title: 'The Great Hinge: From Babel to Abram’s Call',
    primaryGenre: 'Narrative',
    genreTip:
      'Genesis 11–12 is the single most important structural hinge in the Old Testament: humanity’s prideful tower scatters the nations, and God calls one family to bless them all.',
    bigStoryContext: [
      'At Babel, humans try to make a famous name for themselves and pull heaven down on their own terms—ending in confusion and scattering.',
      'Immediately in Genesis 12:1–3, God promises to give Abram a great name as a gift, so that "all families of the earth" will be blessed through him.',
    ],
    watchFor: [
      'Watch the contrast between "hagámonos un nombre" (let us make a name for ourselves, Gen 11:4) and God’s promise "engrandeceré tu nombre" (I will make your name great, Gen 12:2).',
      'In Matthew 4, notice how Jesus faces the exact wilderness testing Israel and humanity failed—and answers every temptation by trusting God’s word.',
    ],
    bilingualBridge: [
      {
        termEs: 'Serán benditas',
        meaningEn: 'Will be blessed (passive promise of abundance)',
        hebrewOrGreekRoot: 'Hebrew: barak (Gen 12:3)',
        contextExample:
          'God doesn’t bless Abram so he can hoard privilege; blessing in Scripture always flows outward to heal other families and nations.',
      },
      {
        termEs: 'Descendencia / Simiente',
        literalOrArchaismsNote: 'RVR60 uses "descendencia" or "simiente" (seed)',
        meaningEn: 'Offspring / promised lineage',
        hebrewOrGreekRoot: 'Hebrew: zera (Gen 12:7)',
        contextExample:
          'This echoes Genesis 3:15—tracing the golden thread of the promised offspring who will restore Eden’s blessing.',
      },
      {
        termEs: 'Tentado',
        meaningEn: 'Tested / tempted (Matt 4:1)',
        hebrewOrGreekRoot: 'Greek: peirazo',
        contextExample:
          'The same Greek root can mean testing to prove loyalty or tempting to stumble. In the wilderness, Jesus proves faithful where humanity fell.',
      },
    ],
    keyTakeaway:
      'Self-made ambition scatters and isolates (Babel), while trusting God’s call turns ordinary, imperfect people into channels of blessing for the world.',
    bigStoryConnection:
      'Watch the BibleProject Part 2 Genesis overview today! From Genesis 12 onward, the Bible zooms in on Abraham’s family—never forgetting the whole world, because Jesus (Matt 4:23) arrives announcing good news for Galilee of the Gentiles and every nation.',
    goDeeperNote:
      'Notice how immediately after Abram’s courageous leap of faith in Genesis 12:1–9, he panics during a famine in Egypt and lies about Sarai (12:10–20). Biblical heroes aren’t sanitized icons—God keeps His promise even through messy, fearful people.',
    comprehensionCheck: {
      question:
        'What is the ultimate purpose of God’s blessing promised to Abram in Genesis 12:2–3?',
      options: [
        'To build a taller tower than Babel.',
        'So that all the families of the earth would be blessed through him.',
        'To guarantee Abram would never experience famine or testing.',
        'To isolate Abram’s family permanently from all other nations.',
      ],
      correctIndex: 1,
      explanation:
        'Genesis 12:3 reveals God’s global mission: Abram is blessed in order to become a blessing ("y serán benditas en ti todas las familias de la tierra").',
    },
    reflectionPrompt:
      'God invites Abram to step forward without showing him the whole map first ("a la tierra que te mostraré"). What is one small faithful step you can take this week even without full certainty?',
    suggestedThemeVideoId: 'theme-covenants',
  },

  5: {
    sessionNumber: 5,
    isCurated: true,
    title: 'Counting Stars, Upside-Down Blessing & Our First "Selah"',
    primaryGenre: 'Gospel',
    genreTip:
      'When reading Jesus’ Sermon on the Mount (Matthew 5), resist treating it as an impossible checklist—hear it as a portrait of life inside God’s upside-down kingdom.',
    bigStoryContext: [
      'Abram still has no child and begins to wonder if God’s promise can survive reality. God steps him outside under the night sky and seals His promise in an unforgettable covenant ceremony (Gen 15).',
      'In Matthew 5, Jesus ascends a mountainside like a new Moses and pronounces blessing on the meek, merciful, and peacemakers—while Psalm 3 introduces the word "Selah" for the very first time in Scripture!',
    ],
    watchFor: [
      'In Genesis 15:17, notice that ONLY God (the smoking firepot and blazing torch) passes between the split sacrifice pieces—meaning God takes the full penalty of covenant-breaking upon Himself!',
      'In Psalm 3, spot the word "Selah" three times right in the middle of David’s crisis—an intentional musical pause to breathe and remember who shields you.',
    ],
    bilingualBridge: [
      {
        termEs: 'Le fue contado por justicia',
        meaningEn: 'It was credited to him as righteousness',
        hebrewOrGreekRoot: 'Hebrew: tsedaqah (Gen 15:6)',
        contextExample:
          'Abram didn’t earn right standing with God by flawless performance; trusting God’s promise itself put their relationship right. Paul will quote this verse in Romans 4!',
      },
      {
        termEs: 'Bienaventurados los mansos',
        literalOrArchaismsNote: 'Matt 5:5 — "mansos" ≠ weak',
        meaningEn: 'Blessed are the meek (strength under gentle restraint)',
        hebrewOrGreekRoot: 'Greek: praeis',
        contextExample:
          'In Spanish and Greek, mansedumbre isn’t cowardice—it is harnessed strength that refuses to bully or seize power at others’ expense.',
      },
      {
        termEs: 'Selah',
        meaningEn: 'Pause, lift up, weigh carefully',
        hebrewOrGreekRoot: 'Hebrew: selah (Psalm 3:2, 4, 8)',
        contextExample:
          'Our app’s namesake! Appearing 71 times in Psalms, Selah invites readers to stop rushing and let truth sink from head to heart.',
      },
    ],
    keyTakeaway:
      'God’s covenant rests on His unshakable faithfulness (Gen 15), freeing us to live with gentle courage, mercy, and unhurried trust (Matt 5 & Ps 3).',
    bigStoryConnection:
      'Completing Session 5 completes Week 1 of Selah365 and unlocks your Week 1 Consolidation Review! Notice how Genesis 15’s unilateral covenant foreshadows the cross, where God Himself bears the cost of human unfaithfulness.',
    goDeeperNote:
      'In the Ancient Near East, two kings sealing a covenant walked between cut animal halves to say, "May I become like these animals if I break my oath." By putting Abram into a deep sleep and passing through alone (Gen 15:12–17), God swore to uphold both sides of the promise Himself.',
    comprehensionCheck: {
      question:
        'Why is it so significant that only the smoking firepot and blazing torch pass between the sacrifice halves in Genesis 15:17?',
      options: [
        'Because Abram forgot the ritual steps.',
        'It shows God taking sole, unconditional responsibility to guarantee the covenant promise Himself.',
        'It symbolized that the covenant was canceled.',
        'It was a warning that Abram should leave Canaan immediately.',
      ],
      correctIndex: 1,
      explanation:
        'God alone passes through the covenant pieces—declaring that His promise depends on His own unbreakable faithfulness rather than Abram’s fragile track record.',
    },
    reflectionPrompt:
      'You just finished your first full week (5 sessions)! Take a real 30-second "Selah" pause right now: which verse, Spanish word, or insight from Week 1 stayed with you the most?',
  },

  6: {
    sessionNumber: 6,
    isCurated: true,
    title: 'The God Who Sees & Quiet Faithfulness',
    primaryGenre: 'Narrative',
    genreTip:
      'Pay close attention to names and dialogues in Genesis 16–18: when an enslaved Egyptian woman names God ("El Roi"), the narrator is highlighting who God notices.',
    bigStoryContext: [
      'Impatient after ten years of waiting, Sarai and Abram try to force God’s promise through Hagar—causing heartbreak. Yet God meets fleeing Hagar in the desert and hears her tears.',
      'In Matthew 6, Jesus teaches that our Father "ve en lo secreto" (sees in secret)—freeing us from performing spirituality for human applause or spiraling into anxiety.',
    ],
    watchFor: [
      'Notice the breathtaking parallel between Hagar calling God "Tú eres Dios que ve" (Gen 16:13) and Jesus promising "tu Padre que ve en lo secreto" (Matt 6:4, 6, 18).',
      'In Genesis 18:22–33, watch Abraham boldly intercede for Sodom—revealing that friendship with God includes honest questions about justice and mercy.',
    ],
    bilingualBridge: [
      {
        termEs: 'El Dios Todopoderoso',
        meaningEn: 'God Almighty (El Shaddai)',
        hebrewOrGreekRoot: 'Hebrew: El Shaddai (Gen 17:1)',
        contextExample:
          'Spoken to a 99-year-old Abram right before renaming him Abraham ("father of many nations")—inviting him to trust God’s sufficiency beyond human limits.',
      },
      {
        termEs: 'Hipócritas',
        meaningEn: 'Stage actors / performers (Matt 6:2, 5, 16)',
        hebrewOrGreekRoot: 'Greek: hypokritai',
        contextExample:
          'In ancient theater, a hypocrite wore a mask to impress spectators. Jesus invites us to drop the mask because our Father already knows and loves us.',
      },
      {
        termEs: 'En paz me acostaré',
        meaningEn: 'In peace (shalom) I will lie down and sleep',
        hebrewOrGreekRoot: 'Hebrew: shalom (Psalm 4:8)',
        contextExample:
          'Psalm 4 closes with deep, unanxious rest—a perfect partner to Jesus’ words in Matthew 6:25–34 about the birds of the air and lilies of the field.',
      },
    ],
    keyTakeaway:
      'You never have to manufacture shortcuts or perform for an audience—the God who sees Hagar in the wilderness and watches the sparrows sees you in secret.',
    bigStoryConnection:
      'Genesis 16–18 shows God renewing His covenant name (Abram → Abraham, Sarai → Sarah) while teaching Abraham the way of justice and righteousness (Gen 18:19)—the exact kingdom priorities Jesus puts at the center of the Lord’s Prayer in Matthew 6:9–13.',
    goDeeperNote:
      'Hagar is the ONLY person in the entire Bible who gives God a new name ("El Roi" — "Tú eres Dios que ve"). That a marginalized foreign servant receives this honor underscores how deeply God values those overlooked by human power.',
    comprehensionCheck: {
      question:
        'What connecting theme links Hagar’s encounter in Genesis 16 with Jesus’ teaching on prayer and generosity in Matthew 6?',
      options: [
        'Both emphasize that God sees the overlooked and meets us in quiet, unseen places.',
        'Both take place inside the Jerusalem Temple.',
        'Both focus on building military alliances.',
        'Both describe the giving of the Mosaic dietary laws.',
      ],
      correctIndex: 0,
      explanation:
        'Hagar names God "Dios que ve" (Gen 16:13), and Jesus repeats three times in Matthew 6 that "tu Padre que ve en lo secreto te recompensará."',
    },
    reflectionPrompt:
      'Read Matthew 6:26–34 alongside Psalm 4:8. What one worry can you consciously hand over to the "God who sees" before you close your day tonight?',
    suggestedThemeVideoId: 'theme-shalom',
  },

  7: {
    sessionNumber: 7,
    isCurated: true,
    title: 'Laughter Out of Impossibility & Building on Rock',
    primaryGenre: 'Narrative',
    genreTip:
      'Genesis 19–21 pairs stark tragedy (Sodom’s collapse) with surprising joy (Isaac’s birth), reminding us that God takes both human evil and human hope seriously.',
    bigStoryContext: [
      'After the sobering judgment of Sodom and Abraham’s repeated stumble in Gerar, the long-awaited child Isaac ("laughter") finally arrives—twenty-five years after the original promise!',
      'In Matthew 7, Jesus concludes the Sermon on the Mount with clear, memorable metaphors: narrow gates, good fruit, and building your life on solid rock.',
    ],
    watchFor: [
      'In Genesis 21:1–7, notice how Sarah’s skeptical laugh from chapter 18 transforms into astonished joy ("Dios me ha hecho reír").',
      'In Matthew 7:7–11, linger on Jesus’ portrait of the Father’s generosity—if flawed parents give good gifts, how much more does God delight to give good things?',
    ],
    bilingualBridge: [
      {
        termEs: 'Misericordia',
        meaningEn: 'Mercy / loyal compassion (Gen 19:19)',
        hebrewOrGreekRoot: 'Hebrew: chesed',
        contextExample:
          'Even as Lot hesitates to leave Sodom, angels literally take his family by the hand out of God’s misericordia—grace pulling reluctant people toward safety.',
      },
      {
        termEs: 'Cimiento sobre la roca',
        meaningEn: 'Foundation built on bedrock (Matt 7:24–25)',
        hebrewOrGreekRoot: 'Greek: petra',
        contextExample:
          'Notice that storms hit BOTH houses in Jesus’ parable. Wisdom doesn’t prevent storms—it anchors us so we remain standing when rains fall.',
      },
      {
        termEs: 'Viga y paja',
        literalOrArchaismsNote: 'Matt 7:3 — vivid RVR60 humor',
        meaningEn: 'Wooden plank vs. tiny speck of sawdust',
        hebrewOrGreekRoot: 'Greek: dokos / karphos',
        contextExample:
          'Jesus uses playful exaggeration to cure harsh judgmentalism: deal honestly with your own blind spots before trying to perform eye surgery on a neighbor.',
      },
    ],
    keyTakeaway:
      'God’s promises often ripen slowly—long after we think the door has closed—and true wisdom means putting Jesus’ words into steady daily practice.',
    bigStoryConnection:
      'Isaac’s miraculous birth proves that God’s covenant future isn’t powered by human ingenuity but by divine promise—preparing the way for the greater miraculous birth of Jesus, whose words in Matthew 7 form the bedrock of a resilient life.',
    goDeeperNote:
      'Notice in Genesis 21:17 that when Hagar and Ishmael run out of water in the desert, God once again hears the boy’s cry ("oyó Dios la voz del muchacho") and opens Hagar’s eyes to a well right beside her. Even outside the main covenant line, God’s care never runs dry.',
    comprehensionCheck: {
      question:
        'In Jesus’ closing parable of the Sermon on the Mount (Matthew 7:24–27), what distinguishes the wise builder from the foolish builder?',
      options: [
        'The wise builder never faces rain, floods, or wind.',
        'The wise builder both hears Jesus’ words AND puts them into practice.',
        'The wise builder chooses a larger house with more rooms.',
        'The foolish builder never heard Jesus speak.',
      ],
      correctIndex: 1,
      explanation:
        'Both builders hear Jesus’ words and both face identical storms—the difference is translating hearing into lived obedience ("cualquiera que me oye estas palabras, y las hace").',
    },
    reflectionPrompt:
      'Abraham and Sarah waited 25 years for Isaac, discovering joy they once thought impossible. Is there a long-unanswered hope in your life where you want to invite renewed patience today?',
  },

  8: {
    sessionNumber: 8,
    isCurated: true,
    title: 'The Lord Will Provide & Surprising Faith',
    primaryGenre: 'Narrative',
    genreTip:
      'Genesis 22 is written with deliberate slow motion—notice how the narrator stretches out every footstep, piece of wood, and word of dialogue to let you feel the tension.',
    bigStoryContext: [
      'On Mount Moriah, Abraham faces his deepest test of trust—and discovers that God never wanted human sacrifice; instead, God Himself provides the substitute ram.',
      'In Matthew 8, Jesus touches the untouchable (a leper), marvels at a Roman officer’s faith, and calms a raging storm with a word—proving His authority over sickness, exclusion, and chaos.',
    ],
    watchFor: [
      'In Genesis 22:8 & 14, watch the word "proveerá" (literally "will see to it" in Hebrew) — Mount Moriah will later become the exact site of Jerusalem’s temple!',
      'In Genesis 24, notice how Abraham’s servant prays for "misericordia y verdad" (loyal love & faithfulness)—and Rebekah’s radical hospitality to a stranger and ten thirsty camels fulfills it.',
    ],
    bilingualBridge: [
      {
        termEs: 'Jehová proveerá',
        literalOrArchaismsNote: 'Gen 22:14 — Hebrew: Yahweh Yireh',
        meaningEn: 'The LORD will provide / see to it',
        hebrewOrGreekRoot: 'Hebrew: YHWH Yireh',
        contextExample:
          'At the moment of crisis, God stops Abraham’s hand and supplies the ram—foreshadowing God providing His own beloved Son centuries later.',
      },
      {
        termEs: 'Misericordia y verdad',
        meaningEn: 'Loyal love and steadfast faithfulness (Gen 24:27)',
        hebrewOrGreekRoot: 'Hebrew: chesed ve-emet',
        contextExample:
          'One of the Old Testament’s favorite word pairs describing God’s character—warm covenant devotion anchored in total reliability.',
      },
      {
        termEs: 'Centurión',
        meaningEn: 'Roman military commander of ~100 soldiers (Matt 8:5)',
        hebrewOrGreekRoot: 'Greek: hekatontarches',
        contextExample:
          'A Gentile officer of an occupying army shows deeper humility and trust in Jesus’ word than Israel’s religious insiders—fulfilling Genesis 12’s blessing to the nations!',
      },
    ],
    keyTakeaway:
      'When human resources reach their end—on a mountain, in a storm, or outside society’s margins—God Himself steps in to provide and heal.',
    bigStoryConnection:
      'Genesis 22’s "tu hijo, tu único, Isaac, a quien amas" echoes directly into the Gospels’ portrait of Jesus—the beloved Son carrying His own wood up a hill near Moriah so God Himself could provide the ultimate Lamb.',
    goDeeperNote:
      'Genesis 23 (Sarah’s burial cave at Machpelah) may feel like a dry real-estate transaction at first glance, but it’s hugely meaningful: it is the very first legal plot of the Promised Land Abraham actually owns—a quiet down payment of faith.',
    comprehensionCheck: {
      question:
        'What astonished Jesus about the Roman centurion in Matthew 8:5–13?',
      options: [
        'His wealth and generous donation to the synagogue.',
        'His humble trust that Jesus needed only to speak a word from afar to heal his servant.',
        'His fluent knowledge of Hebrew poetry.',
        'His demand for a dramatic public sign.',
      ],
      correctIndex: 1,
      explanation:
        'The centurion recognized Jesus’ quiet, supreme authority ("solamente di la palabra, y mi criado sanará"), prompting Jesus to declare that people from east and west will feast with Abraham, Isaac, and Jacob!',
    },
    reflectionPrompt:
      'In Matthew 8:2–3, Jesus didn’t just heal the leper from a safe distance—He stretched out His hand and touched him first. Who around you might need a simple gesture of warmth and inclusion this week?',
    suggestedThemeVideoId: 'theme-justice',
  },

  9: {
    sessionNumber: 9,
    isCurated: true,
    title: 'Grasping Hands vs. A Merciful Physician',
    primaryGenre: 'Narrative',
    genreTip:
      'Watch character names in Genesis: "Jacob" sounds like "heel-grabber / schemer." The narrator never endorses Jacob’s deception—instead, notice how every scheme brings painful fallout.',
    bigStoryContext: [
      'Twin brothers Esau and Jacob battle from the womb. Esau trades his long-term inheritance for a bowl of stew, while Jacob deceives his blind father to steal the blessing—forcing himself into exile.',
      'In Matthew 9, religious critics frown when Jesus eats with tax collectors and sinners—prompting Jesus to quote the prophet Hosea: "Misericordia quiero, y no sacrificio."',
    ],
    watchFor: [
      'In Genesis 25–27, notice how every member of Isaac’s family plays favorites or manipulates—yet God’s larger purpose refuses to collapse under their dysfunction.',
      'In Matthew 9:36, notice the emotion that drives Jesus’ ministry when He looks at weary crowds: "tuvo compasión de ellas" (deep gut-level compassion).',
    ],
    bilingualBridge: [
      {
        termEs: 'Primogenitura',
        meaningEn: 'Birthright (firstborn inheritance & family stewardship)',
        hebrewOrGreekRoot: 'Hebrew: bekorah (Gen 25:31)',
        contextExample:
          'Esau despises his primogenitura for instant gratification—a timeless warning about trading enduring purpose for short-term appetite.',
      },
      {
        termEs: 'Publicanos',
        literalOrArchaismsNote: 'RVR60 term in Matt 9:10–11',
        meaningEn: 'Tax collectors (Roman revenue agents)',
        hebrewOrGreekRoot: 'Greek: telonai',
        contextExample:
          'Publicanos were viewed as corrupt traitors by their neighbors. Calling Matthew—a tax collector!—to be a disciple showed that no one is outside God’s grace.',
      },
      {
        termEs: 'Compasión',
        meaningEn: 'Deep, visceral compassion (Matt 9:36)',
        hebrewOrGreekRoot: 'Greek: splanchnizomai',
        contextExample:
          'The Greek verb literally refers to being moved in one’s innermost depths—Jesus sees exhausted, leaderless people and aches to shepherd them.',
      },
    ],
    keyTakeaway:
      'You don’t have to scheme like Jacob to grab blessing—Jesus comes as a Physician for the sick, welcoming imperfect people straight to His table.',
    bigStoryConnection:
      'Both Genesis 25–27 and Matthew 9 confront the myth that God only chooses polished, well-behaved people. Whether it’s scheming Jacob or tax-collector Matthew, grace meets flawed humans right where they are and begins reshaping them.',
    goDeeperNote:
      'Notice the poignant irony in Genesis 27: Jacob deceives his father Isaac using goat skins and clothing—and later in Genesis 37, Jacob’s own sons will deceive him using goat’s blood on Joseph’s coat! Biblical narrative quietly shows that deceit always circles back.',
    comprehensionCheck: {
      question:
        'How does Jesus answer the Pharisees who criticize Him for eating with tax collectors and sinners in Matthew 9:12–13?',
      options: [
        'He promises to dine only with religious scholars from then on.',
        'He says the healthy don’t need a doctor—the sick do—and quotes "Misericordia quiero, y no sacrificio."',
        'He argues that tax collectors never committed any wrongs.',
        'He leaves the dinner table silently without answering.',
      ],
      correctIndex: 1,
      explanation:
        'Jesus frames His mission as healing mercy ("No he venido a llamar a justos, sino a pecadores"), echoing Hosea 6:6.',
    },
    reflectionPrompt:
      'Jacob tried to seize security by scheming, while Esau traded away what mattered most for an impulse. Where do you feel tempted to rush or shortcut something that really calls for patient trust?',
    suggestedThemeVideoId: 'theme-law',
  },

  10: {
    sessionNumber: 10,
    isCurated: true,
    title: 'The Gate of Heaven & Sent Into the World',
    primaryGenre: 'Narrative',
    genreTip:
      'Watch how God meets Jacob not in a grand temple, but asleep on a stone pillow in the middle of nowhere—showing that sacred space happens wherever heaven meets earth.',
    bigStoryContext: [
      'Fleeing his brother’s anger with nothing but a walking staff, Jacob dreams of a stairway linking heaven and earth—and wakes amazed: "Ciertamente Jehová está en este lugar, y yo no lo sabía!"',
      'In Matthew 10, Jesus names and sends twelve ordinary apostles into the towns of Israel—echoing the twelve tribes of Jacob’s growing family in Genesis 29–30.',
    ],
    watchFor: [
      'In Genesis 28:12–17, remember Jacob’s stairway ("escalera")—later in John 1:51 Jesus will say He Himself is that living stairway reuniting heaven and earth!',
      'In Genesis 29:31–35, watch how God sees unloved Leah ("vio Jehová que Lea era menospreciada")—and chooses her son Judah as the royal tribe from which King David and Jesus come.',
    ],
    bilingualBridge: [
      {
        termEs: 'Bet-el',
        meaningEn: 'House of God (Gen 28:19)',
        hebrewOrGreekRoot: 'Hebrew: Beth-El',
        contextExample:
          'Jacob names an ordinary roadside clearing "House of God" and "Gate of Heaven" once he realizes God’s presence didn’t stay behind in his parents’ house.',
      },
      {
        termEs: 'Apóstoles',
        meaningEn: 'Sent ones / commissioned ambassadors (Matt 10:2)',
        hebrewOrGreekRoot: 'Greek: apostoloi',
        contextExample:
          'Just as Jacob’s twelve sons formed the twelve tribes of Israel, Jesus forms a renewed community of twelve sent ones to share healing and peace.',
      },
      {
        termEs: 'Por tu misericordia',
        meaningEn: 'Because of Your steadfast, loyal love (Psalm 6:4)',
        hebrewOrGreekRoot: 'Hebrew: chesed',
        contextExample:
          'In Psalm 6—the first deeply vulnerable lament psalm—David doesn’t appeal to his own record; he appeals purely to God’s faithful chesed.',
      },
    ],
    keyTakeaway:
      'God often meets us on the run with a stone for a pillow, notices the overlooked (Leah), and commissions flawed followers to carry His peace into ordinary towns.',
    bigStoryConnection:
      'Finishing Session 10 completes Week 2 (10 sessions, 46 chapters read!) and unlocks your Week 2 Consolidation Review. Notice the poetic symmetry: Genesis 29–30 introduces the birth of Israel’s twelve tribes, while Matthew 10 commissions the twelve apostles of God’s renewed kingdom.',
    goDeeperNote:
      'Psalm 6 is traditionally counted as the first of the seven "Penitential Psalms." Notice how honest David is ("mis huesos se estremecen... mi alma está muy turbada")—yet by verse 9, grief opens into quiet certainty that the Lord has heard his weeping.',
    comprehensionCheck: {
      question:
        'Why did Jesus deliberately choose twelve apostles in Matthew 10?',
      options: [
        'Because twelve was the maximum group size allowed by Roman law.',
        'It symbolically echoed the twelve tribes of Israel (begun in Jacob’s family), signaling God’s renewal of His people.',
        'Because only twelve people in Galilee could read.',
        'So each apostle could write exactly one Gospel.',
      ],
      correctIndex: 1,
      explanation:
        'Choosing twelve apostles intentionally mirrors the twelve sons of Jacob (Israel), revealing Jesus as the one gathering and renewing God’s covenant family.',
    },
    reflectionPrompt:
      'Jacob woke up realizing "Surely the Lord is in this place, and I didn’t even know it" (Gen 28:16). Looking back over Week 2, where did you notice an unexpected trace of God’s kindness in an ordinary moment?',
    suggestedThemeVideoId: 'theme-hesed',
  },
};

/**
 * Curated RVR60 vocabulary bank keyed by literary genre for dynamic study guides (Sessions 11–260).
 */
const GENRE_BILINGUAL_DEFAULTS: Record<LiteraryGenre, SessionStudyGuide['bilingualBridge']> = {
  Narrative: [
    {
      termEs: 'Pacto',
      meaningEn: 'Covenant (binding relational vow)',
      hebrewOrGreekRoot: 'Hebrew: berit',
      contextExample: 'Tracks God’s enduring promise even when human characters falter.',
    },
    {
      termEs: 'Aconteció que',
      literalOrArchaismsNote: 'Frequent RVR60 narrative transition',
      meaningEn: 'And it came to pass / Now it happened that',
      hebrewOrGreekRoot: 'Hebrew: vayehi',
      contextExample: 'A classic marker signaling a fresh scene or turning point in Hebrew storytelling.',
    },
    {
      termEs: 'Misericordia',
      meaningEn: 'Loyal love / steadfast covenant kindness',
      hebrewOrGreekRoot: 'Hebrew: chesed',
      contextExample: 'Far deeper than pity—God’s faithful devotion to His people.',
    },
  ],
  Law: [
    {
      termEs: 'Expiación',
      meaningEn: 'Atonement (covering sin & restoring communion)',
      hebrewOrGreekRoot: 'Hebrew: kippur',
      contextExample: 'Describes how God provides a ritual way to cleanse corruption so He can dwell among Israel.',
    },
    {
      termEs: 'Santidad / Santo',
      meaningEn: 'Holiness / set apart as wholly good and radiant',
      hebrewOrGreekRoot: 'Hebrew: qadosh',
      contextExample: 'Calling Israel to mirror God’s distinct justice, purity, and care for the vulnerable.',
    },
    {
      termEs: 'Estatutos y decretos',
      meaningEn: 'Statutes and ordinances (wise covenant instructions)',
      hebrewOrGreekRoot: 'Hebrew: chuqqim / mishpatim',
      contextExample: 'Shared community practices designed to cultivate shalom and fairness.',
    },
  ],
  Poetry: [
    {
      termEs: 'Selah',
      meaningEn: 'Pause, reflect, lift up',
      hebrewOrGreekRoot: 'Hebrew: selah',
      contextExample: 'A liturgical breath mark inviting your heart to catch up with your eyes.',
    },
    {
      termEs: 'Bienaventurado',
      meaningEn: 'Blessed / deeply flourishing',
      hebrewOrGreekRoot: 'Hebrew: ashre',
      contextExample: 'Celebrates the deep steadiness of trusting God.',
    },
    {
      termEs: 'Clamor / Súplica',
      meaningEn: 'Outcry / earnest plea',
      hebrewOrGreekRoot: 'Hebrew: shavah / tachanun',
      contextExample: 'Psalms teach us that bringing raw honesty to God is an act of faith, not doubt.',
    },
  ],
  Wisdom: [
    {
      termEs: 'Temor de Jehová',
      meaningEn: 'Reverent awe of the Lord (not terror)',
      hebrewOrGreekRoot: 'Hebrew: yirat YHWH',
      contextExample: 'The beginning of wisdom—acknowledging that God, not ourselves, defines what is truly good.',
    },
    {
      termEs: 'Necio / Insensato',
      meaningEn: 'Foolish (morally stubborn, not merely uninformed)',
      hebrewOrGreekRoot: 'Hebrew: kesil',
      contextExample: 'In Wisdom books, folly is refusing to listen to wise counsel or live in reality.',
    },
    {
      termEs: 'Vanidad',
      literalOrArchaismsNote: 'Key RVR60 word in Ecclesiastes',
      meaningEn: 'Vapor, breath, fleeting smoke (hevel)',
      hebrewOrGreekRoot: 'Hebrew: hevel',
      contextExample: 'Means elusive and temporary—reminding us to savor God’s gifts without trying to control life.',
    },
  ],
  Prophecy: [
    {
      termEs: 'Juicio y justicia',
      meaningEn: 'Justice and right relationships',
      hebrewOrGreekRoot: 'Hebrew: mishpat & tsedaqah',
      contextExample: 'Prophets measure national faithfulness by how society treats widows, orphans, and immigrants.',
    },
    {
      termEs: 'Remanente',
      meaningEn: 'Faithful remnant (surviving seed of renewal)',
      hebrewOrGreekRoot: 'Hebrew: shear',
      contextExample: 'Even after exile, God preserves a humble core through whom renewal will sprout.',
    },
    {
      termEs: 'Volveos',
      literalOrArchaismsNote: 'RVR60 vosotros imperative',
      meaningEn: 'Turn back / return (repent)',
      hebrewOrGreekRoot: 'Hebrew: shuv',
      contextExample: 'Prophetic warnings always carry an open door of invitation to return home to God.',
    },
  ],
  Gospel: [
    {
      termEs: 'Reino de los cielos / de Dios',
      meaningEn: 'Kingdom of Heaven / God’s restorative reign',
      hebrewOrGreekRoot: 'Greek: basileia',
      contextExample: 'Not merely an afterlife destination, but God’s healing rule breaking into earth through Jesus.',
    },
    {
      termEs: 'Evangelio',
      meaningEn: 'Good News (royal announcement)',
      hebrewOrGreekRoot: 'Greek: euangelion',
      contextExample: 'In the Roman world, heralds proclaimed an euangelion when a new king ascended the throne.',
    },
    {
      termEs: 'Discípulo',
      meaningEn: 'Apprentice / learner walking closely with a rabbi',
      hebrewOrGreekRoot: 'Greek: mathetes',
      contextExample: 'Being a disciple means practicing Jesus’ way of life, not merely memorizing facts.',
    },
  ],
  Epistle: [
    {
      termEs: 'Gracia y paz',
      meaningEn: 'Grace and peace (standard apostolic greeting)',
      hebrewOrGreekRoot: 'Greek: charis & eirene',
      contextExample: 'Unites the Greek greeting (grace/favor) with Hebrew shalom (wholeness).',
    },
    {
      termEs: 'Justificación',
      meaningEn: 'Declared right with God / restored to covenant standing',
      hebrewOrGreekRoot: 'Greek: dikaiosyne',
      contextExample: 'A gift received through trusting Jesus, creating one unified family of Jew and Gentile.',
    },
    {
      termEs: 'Por tanto',
      meaningEn: 'Therefore (crucial logical hinge)',
      hebrewOrGreekRoot: 'Greek: oun',
      contextExample: 'Whenever you see "Por tanto" in an epistle, notice how theology turns into practical daily love.',
    },
  ],
  Apocalyptic: [
    {
      termEs: 'Apocalipsis / Revelación',
      meaningEn: 'Unveiling / pulling back the curtain',
      hebrewOrGreekRoot: 'Greek: apokalypsis',
      contextExample: 'Reveals the hidden spiritual reality behind earthly empires so believers stay hopeful.',
    },
    {
      termEs: 'Cordero inmolado',
      meaningEn: 'The slain Lamb',
      hebrewOrGreekRoot: 'Greek: arnion',
      contextExample: 'Shows that God conquers evil not through imperial violence, but through self-giving love.',
    },
    {
      termEs: 'Bienaventurado el que lee',
      meaningEn: 'Blessed is the one who reads aloud and takes to heart',
      hebrewOrGreekRoot: 'Greek: makarios',
      contextExample: 'Revelation was written to be read aloud as encouragement to suffering churches.',
    },
  ],
};

/**
 * Returns the rich curated guide for Sessions 1–10 (Weeks 1–2), or generates
 * structured, context-aware dynamic study notes for Sessions 11–260.
 */
export function getStudyGuideForSession(session: SessionPlan): SessionStudyGuide {
  const curated = CURATED_STUDY_GUIDES[session.sessionNumber];
  if (curated) {
    return curated;
  }

  const primaryOt = session.otPassages[0];
  const otBook = BOOK_BY_ID[primaryOt.bookId];
  const ntBook = BOOK_BY_ID[session.ntPassage.bookId];
  const era = ERA_BY_ID[session.eraId];
  const primaryGenre = otBook.genre;

  const otLabels = session.otPassages.map((p) => p.labelEn).join(' & ');
  const ntLabel = session.ntPassage.labelEn;
  const psalmLabel = session.psalmPassage ? ` + ${session.psalmPassage.labelEn}` : '';

  const bridgeTerms = [
    ...GENRE_BILINGUAL_DEFAULTS[primaryGenre].slice(0, 2),
    GENRE_BILINGUAL_DEFAULTS[ntBook.genre][0],
  ];

  // Deduplicate bridge terms by termEs
  const uniqueBridge = bridgeTerms.filter(
    (item, idx, arr) => arr.findIndex((x) => x.termEs === item.termEs) === idx
  );

  return {
    sessionNumber: session.sessionNumber,
    isCurated: false,
    title: `${otLabels} with ${ntLabel}`,
    primaryGenre,
    genreTip: GENRE_MICRO_TIPS[primaryGenre],
    bigStoryContext: [
      `Era ${era.number} — ${era.title} (${era.timeframe}): ${era.description}`,
      `Meanwhile, your New Testament anchor continues in ${ntLabel}: ${ntBook.shortSummaryEn}`,
    ],
    watchFor: [
      `In ${otLabels} (${otBook.genre}), notice how ${otBook.nameEn} develops the era’s core theme: "${era.keyTheme}."`,
      `In ${ntLabel} (${ntBook.genre}), watch how ${ntBook.nameEn} echoes, fulfills, or contrasts with what you just read in ${otBook.nameEn}${psalmLabel}.`,
    ],
    bilingualBridge: uniqueBridge,
    keyTakeaway: `Today’s reading pairs ${otLabels} (${era.title}) with ${ntLabel}, tracing how God’s covenant purpose steadily moves forward across centuries.`,
    bigStoryConnection: `${otBook.nameEn} (${otBook.movement}) and ${ntBook.nameEn} (${ntBook.movement}) belong to one unified storyline. Notice the promises or tensions raised in ${otLabels} and how ${ntLabel} sheds fresh light on God’s character.`,
    goDeeperNote: `${otBook.nameEn} (${otBook.authorTraditionEn}): ${otBook.shortSummaryEn} Want a full chapter-by-chapter beginner commentary for Session ${session.sessionNumber}? Use the "Generate Deep Study Guide" button to copy a ready-to-use prompt or generate notes with your optional Gemini key.`,
    comprehensionCheck: {
      question: `Where does ${otBook.nameEn} fit within the 16 Biblical Eras of the Big Story?`,
      options: [
        `Era ${era.number}: ${era.title} (${era.movement})`,
        era.number === 1
          ? 'Era 14: Visions in Babylonian Exile'
          : 'Era 1: Creation & Early Humanity',
        era.number === 9
          ? 'Era 3: Exodus & Liberation'
          : 'Era 9: The Wisdom Tradition',
        era.number === 16
          ? 'Era 6: Conquest of the Promised Land'
          : 'Era 16: Final Prophets & Advent Hope',
      ],
      correctIndex: 0,
      explanation: `${otBook.nameEn} sits in Era ${era.number} (${era.title} — ${era.timeframe}), highlighting "${era.keyTheme}."`,
    },
    reflectionPrompt: `What single phrase or image from ${otLabels} or ${ntLabel} caught your attention in Spanish (RVR60) today, and how does it invite you to trust God or love someone around you?`,
  };
}
