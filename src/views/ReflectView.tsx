import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookHeart,
  BookOpen,
  Check,
  CheckCircle2,
  ExternalLink,
  Feather,
  Heart,
  Layers,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { PrayerCategory, StudyCard } from '../types';
import {
  SCHEDULE_260,
  formatSessionSummaryEn,
  formatSessionSummaryEs,
  getSessionByNumber,
} from '../data/scheduleEngine';
import { getStudyGuideForSession } from '../data/studyGuides';
import {
  buildBibleGatewayRvr60Url,
  buildYouVersionRvr60Url,
} from '../lib/rvr60Links';
import { useApp } from '../context/useApp';
import { LanguagePill } from '../components/LanguagePill';

type ReflectTab = 'meditate' | 'prayers' | 'archive';
type ReflectSource = 'today' | 'review';
type PrayerPosture = 'adoration' | 'gratitude' | 'guidance' | 'lament';
type PrayerFilter = 'all' | 'active' | 'answered' | PrayerCategory;

const CATEGORY_META: Record<PrayerCategory, { label: string }> = {
  adoration: { label: 'Praise & Adoration' },
  gratitude: { label: 'Thanksgiving' },
  guidance: { label: 'Guidance & Obedience' },
  intercession: { label: 'Intercession' },
  lament: { label: 'Honest Lament' },
};

const PRAYER_POSTURES: Array<{
  id: PrayerPosture;
  label: string;
  cue: string;
}> = [
  {
    id: 'adoration',
    label: 'Praise God’s Character',
    cue: 'Respond to who God reveals Himself to be in this passage.',
  },
  {
    id: 'gratitude',
    label: 'Give Thanks',
    cue: 'Thank God for a promise, grace, or truth you noticed today.',
  },
  {
    id: 'guidance',
    label: 'Live It Out',
    cue: 'Ask the Spirit for one concrete step of obedience or love.',
  },
  {
    id: 'lament',
    label: 'Bring Honest Need',
    cue: 'Like the Psalms, bring a question, burden, or confession honestly.',
  },
];

export function ReflectView() {
  const {
    state,
    activeSessionNumber,
    allStudyCards,
    reflectCardId,
    setReflectCardId,
    addPrayer,
    togglePrayerAnswered,
    deletePrayer,
    logLectioSession,
    jumpToSession,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<ReflectTab>('meditate');
  const [manualSource, setManualSource] = useState<ReflectSource | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string>(
    () => reflectCardId ?? allStudyCards[0]?.id ?? ''
  );

  // If user jumped here from a specific Study Card in Review, open in 'review' mode cleanly
  const source: ReflectSource = manualSource ?? (reflectCardId ? 'review' : 'today');
  const effectiveCardId = reflectCardId ?? selectedCardId;

  const session = useMemo(() => getSessionByNumber(activeSessionNumber), [activeSessionNumber]);
  const guide = useMemo(() => getStudyGuideForSession(session), [session]);

  // Cards prioritized for review-based meditation: recently reviewed cards first, then today's session vocab
  const reviewCandidates = useMemo(() => {
    const reviewedIds = Object.entries(state.cardMastery)
      .filter(([, m]) => m.reviewsCount > 0)
      .sort((a, b) => (b[1].lastReviewedAt ?? '').localeCompare(a[1].lastReviewedAt ?? ''))
      .map(([id]) => id);

    const byId = new Map(allStudyCards.map((c) => [c.id, c]));
    const prioritized: StudyCard[] = [];
    const seen = new Set<string>();

    for (const id of reviewedIds) {
      const card = byId.get(id);
      if (card && !seen.has(card.id)) {
        seen.add(card.id);
        prioritized.push(card);
      }
    }
    for (const card of allStudyCards) {
      if (!seen.has(card.id)) {
        seen.add(card.id);
        prioritized.push(card);
      }
      if (prioritized.length >= 24) break;
    }
    return prioritized;
  }, [allStudyCards, state.cardMastery]);

  const activeReviewCard: StudyCard | null = useMemo(() => {
    return (
      allStudyCards.find((c) => c.id === effectiveCardId) ??
      reviewCandidates[0] ??
      null
    );
  }, [allStudyCards, effectiveCardId, reviewCandidates]);

  // Active Scripture context derived from either Today's Study or the chosen Review Card
  const anchorSummaryEs =
    source === 'today'
      ? formatSessionSummaryEs(session)
      : activeReviewCard?.frontPrompt ?? formatSessionSummaryEs(session);

  const anchorSummaryEn =
    source === 'today'
      ? formatSessionSummaryEn(session)
      : activeReviewCard?.backAnswer ?? formatSessionSummaryEn(session);

  const anchorExplanation =
    source === 'today'
      ? guide.keyTakeaway
      : activeReviewCard?.backExplanation ?? guide.keyTakeaway;

  // Meditation & Prayer draft states
  const [customAnchorPhrase, setCustomAnchorPhrase] = useState('');
  const [meditationNote, setMeditationNote] = useState('');
  const [posture, setPosture] = useState<PrayerPosture>('adoration');
  const [prayerText, setPrayerText] = useState('');
  const [alsoAddPrayer, setAlsoAddPrayer] = useState(true);
  const [savedBanner, setSavedBanner] = useState(false);

  // Prayer Notebook composer & filters
  const [prayerTitle, setPrayerTitle] = useState('');
  const [prayerPassageInput, setPrayerPassageInput] = useState('');
  const [prayerBody, setPrayerBody] = useState('');
  const [prayerCategory, setPrayerCategory] = useState<PrayerCategory>('gratitude');
  const [prayerFilter, setPrayerFilter] = useState<PrayerFilter>('all');

  // Archive search
  const [archiveQuery, setArchiveQuery] = useState('');

  const effectiveAnchorPhrase =
    customAnchorPhrase.trim() ||
    (source === 'today'
      ? guide.bilingualBridge[0]?.termEs ?? session.otPassages[0].labelEs
      : activeReviewCard?.frontPrompt ?? 'Selah');

  // Dynamic Scripture-anchored meditation questions tied directly to Today's Study or Review Card
  const meditationPrompts = useMemo(() => {
    if (source === 'review' && activeReviewCard) {
      return [
        {
          label: 'Meaning in Scripture',
          question: `Why does “${activeReviewCard.frontPrompt}” (${activeReviewCard.backAnswer}) matter in the Big Story?`,
        },
        {
          label: 'God’s Character',
          question: `What does this study card reveal about God’s faithfulness, mercy, or wisdom?`,
        },
        {
          label: 'Today’s Application',
          question: `How can remembering “${activeReviewCard.frontPrompt}” shape one conversation or decision today?`,
        },
      ];
    }

    return [
      {
        label: 'God’s Character',
        question: `In ${formatSessionSummaryEs(session)}, what stands out about who God is and how He treats people?`,
      },
      {
        label: 'Head → Heart',
        question: guide.reflectionPrompt,
      },
      {
        label: 'Gospel Connection',
        question: `How does ${session.ntPassage.labelEs} (${session.ntPassage.labelEn}) deepen or fulfill what you read in ${session.otPassages[0].labelEs}?`,
      },
    ];
  }, [activeReviewCard, guide.reflectionPrompt, session, source]);

  // Text-anchored prayer starter tailored to the selected posture + Scripture anchor
  const prayerStarter = useMemo(() => {
    const focus = effectiveAnchorPhrase;
    if (posture === 'adoration') {
      return `Lord, through ${anchorSummaryEs} (“${focus}”), I praise You because You are... `;
    }
    if (posture === 'gratitude') {
      return `Father, thank You for reminding me in ${anchorSummaryEs} (“${focus}”) that... `;
    }
    if (posture === 'guidance') {
      return `Spirit, help me carry “${focus}” from ${anchorSummaryEs} into my day by... `;
    }
    return `Lord, as I meditate on ${anchorSummaryEs} (“${focus}”), I bring You honestly... `;
  }, [anchorSummaryEs, effectiveAnchorPhrase, posture]);

  const handleSaveMeditationAndPrayer = () => {
    if (!prayerText.trim() && !meditationNote.trim()) return;
    const finalPrayer = prayerText.trim() || meditationNote.trim();
    const refLabel =
      source === 'today'
        ? `Session ${session.sessionNumber} · ${formatSessionSummaryEs(session)}`
        : `Review Card · ${activeReviewCard?.frontPrompt ?? 'Study Deck'}`;

    logLectioSession({
      sessionNumber: source === 'today' ? session.sessionNumber : activeReviewCard?.sessionNumber ?? session.sessionNumber,
      passageRef: refLabel,
      anchorWord: effectiveAnchorPhrase,
      meditationNote: meditationNote.trim() || undefined,
      prayerText: finalPrayer,
      sourceKind: source,
    });

    if (alsoAddPrayer) {
      addPrayer({
        title: `${CATEGORY_META[posture].label} · ${effectiveAnchorPhrase}`,
        body: meditationNote.trim()
          ? `${finalPrayer}\n\nMeditation note: ${meditationNote.trim()}`
          : finalPrayer,
        category: posture,
        sessionNumber: session.sessionNumber,
        passageRef: refLabel,
      });
    }

    setMeditationNote('');
    setPrayerText('');
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 3500);
  };

  const handleAddStandalonePrayer = () => {
    if (!prayerBody.trim()) return;
    addPrayer({
      title: prayerTitle.trim() || `${CATEGORY_META[prayerCategory].label}`,
      body: prayerBody,
      category: prayerCategory,
      sessionNumber: session.sessionNumber,
      passageRef:
        prayerPassageInput.trim() ||
        `Session ${session.sessionNumber} · ${formatSessionSummaryEs(session)}`,
    });
    setPrayerTitle('');
    setPrayerPassageInput('');
    setPrayerBody('');
  };

  const filteredPrayers = useMemo(() => {
    return state.prayers.filter((p) => {
      if (prayerFilter === 'all') return true;
      if (prayerFilter === 'active') return !p.answered;
      if (prayerFilter === 'answered') return p.answered;
      return p.category === prayerFilter;
    });
  }, [prayerFilter, state.prayers]);

  const compiledJournal = useMemo(() => {
    const q = archiveQuery.trim().toLowerCase();
    const entries: Array<{
      id: string;
      kind: 'session' | 'lectio';
      sessionNumber: number;
      title: string;
      subtitle: string;
      meditationNote?: string;
      body: string;
    }> = [];

    for (const log of state.lectioLogs) {
      entries.push({
        id: log.id,
        kind: 'lectio',
        sessionNumber: log.sessionNumber,
        title: `Word Prayer · “${log.anchorWord}”`,
        subtitle: `${log.dateIso} · ${log.passageRef || `Session ${log.sessionNumber}`}`,
        meditationNote: log.meditationNote,
        body: log.prayerText,
      });
    }

    for (const s of SCHEDULE_260) {
      const text = state.sessions[s.sessionNumber]?.reflectionText?.trim();
      if (text) {
        entries.push({
          id: `journal-s${s.sessionNumber}`,
          kind: 'session',
          sessionNumber: s.sessionNumber,
          title: `Session ${s.sessionNumber} Reflection · ${formatSessionSummaryEs(s)}`,
          subtitle: `Week ${s.weekNumber} · ${formatSessionSummaryEn(s)}`,
          body: text,
        });
      }
    }

    if (!q) return entries;
    return entries.filter((e) =>
      `${e.title} ${e.subtitle} ${e.meditationNote ?? ''} ${e.body}`
        .toLowerCase()
        .includes(q)
    );
  }, [archiveQuery, state.lectioLogs, state.sessions]);

  const primaryOt = session.otPassages[0];
  const latestLectio = state.lectioLogs[0] ?? null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--sage-strong)] font-semibold">
              Orar y Meditar la Palabra
            </span>
            <LanguagePill lang="es" label="Scripture-Rooted Prayer" />
          </div>
          <span className="font-mono-meta text-xs text-[var(--ink-secondary)]">
            {state.lectioLogs.length} Word Meditations · {state.prayers.length} Prayers
          </span>
        </div>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
          Reflect &amp; Pray the Word
        </h1>
        <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] prose-editorial">
          Meditate slowly on <strong>today’s Scripture study</strong> or on a{' '}
          <strong>concept from your Review deck</strong>, and turn what God spoke in His Word
          directly into personal prayer.
        </p>

        {/* Sub-Tab Selector */}
        <div className="inline-flex flex-wrap rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1 gap-1">
          {(
            [
              { value: 'meditate', label: 'Meditate & Pray the Word', icon: Feather },
              {
                value: 'prayers',
                label: `Scripture Prayer Journal (${state.prayers.length})`,
                icon: Heart,
              },
              {
                value: 'archive',
                label: `Reflections Archive (${compiledJournal.length})`,
                icon: BookHeart,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.value;
            return (
              <button
                key={item.value}
                id={`reflect-tab-${item.value}`}
                type="button"
                onClick={() => setTab(item.value)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--sage-soft)] text-[var(--sage-strong)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* =================================================================
          TAB 1: SCRIPTURE-ROOTED MEDITATION & PRAYER (TODAY OR REVIEW)
         ================================================================= */}
      {tab === 'meditate' && (
        <section className="space-y-5 animate-fade-in">
          {/* Anchor Source Switcher: Today's Study vs. From My Review */}
          <div className="editorial-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono-meta text-[10px] uppercase tracking-widest text-[var(--sage-strong)] font-semibold">
                  01 · Choose Your Scripture Anchor
                </span>
                <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)] mt-0.5">
                  What Part of the Word Are You Meditating On?
                </h2>
              </div>

              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1">
                <button
                  id="reflect-source-today"
                  type="button"
                  onClick={() => {
                    setManualSource('today');
                    setReflectCardId(null);
                    setCustomAnchorPhrase('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    source === 'today'
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Today’s Study (S{session.sessionNumber})
                </button>
                <button
                  id="reflect-source-review"
                  type="button"
                  onClick={() => {
                    setManualSource('review');
                    setCustomAnchorPhrase('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    source === 'review'
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5 text-[var(--sage)]" />
                  From Review Deck
                </button>
              </div>
            </div>

            {/* SOURCE A: TODAY'S READING & STUDY ANCHOR */}
            {source === 'today' && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <LanguagePill lang="es" label="ES RVR60 Passages" alwaysShow />
                      <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                        Week {session.weekNumber} · Session {session.sessionNumber}
                      </span>
                    </div>
                    <h3 className="font-serif-editorial text-2xl font-medium text-[var(--ink)] mt-1.5">
                      {formatSessionSummaryEs(session)}
                    </h3>
                    <p className="font-mono-meta text-xs text-[var(--ink-secondary)]">
                      {guide.title} ({formatSessionSummaryEn(session)})
                    </p>
                  </div>

                  {/* Direct RVR60 Re-read Links while meditating */}
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={buildYouVersionRvr60Url(
                        session.psalmPassage?.bookId ?? primaryOt.bookId,
                        session.psalmPassage?.chapters[0].chapter ?? primaryOt.chapters[0].chapter
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: 'var(--sage)' }}
                    >
                      Re-read {session.psalmPassage ? session.psalmPassage.labelEs : primaryOt.labelEs}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <a
                      href={buildBibleGatewayRvr60Url(session.ntPassage.labelEs)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)]"
                    >
                      {session.ntPassage.labelEs} (BG)
                      <ExternalLink className="h-3 w-3 text-[var(--ink-muted)]" />
                    </a>
                  </div>
                </div>

                <blockquote
                  className="border-l-2 pl-3.5 py-0.5 text-sm text-[var(--ink-secondary)] prose-editorial"
                  style={{ borderColor: 'var(--accent)' }}
                >
                  <strong className="text-[var(--ink)]">Today’s Takeaway:</strong> “{guide.keyTakeaway}”
                </blockquote>

                {/* Tap a Spanish RVR60 word/term from Today's Bilingual Bridge to savor */}
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-medium text-[var(--ink-secondary)]">
                    Tap a word from today’s reading to savor (or type a specific verse like{' '}
                    <span className="font-mono-meta">Salmos 1:2-3</span>):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {guide.bilingualBridge.map((term) => {
                      const active = effectiveAnchorPhrase === term.termEs;
                      return (
                        <button
                          key={term.termEs}
                          type="button"
                          onClick={() => setCustomAnchorPhrase(term.termEs)}
                          className="rounded-full border px-3 py-1.5 text-xs transition-colors cursor-pointer"
                          style={{
                            backgroundColor: active ? 'var(--sage-soft)' : 'var(--surface)',
                            borderColor: active ? 'var(--sage)' : 'var(--border)',
                            color: active ? 'var(--sage-strong)' : 'var(--ink)',
                          }}
                        >
                          <span className="font-serif-editorial italic font-semibold">
                            {term.termEs}
                          </span>{' '}
                          <span className="text-[var(--ink-secondary)]">
                            — {term.meaningEn.split('(')[0].trim()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* SOURCE B: REVIEW DECK CARD ANCHOR */}
            {source === 'review' && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label
                    htmlFor="reflect-review-card-select"
                    className="text-xs font-semibold text-[var(--ink)]"
                  >
                    Select a Study Card or Spanish RVR60 Concept from Your Review Hub:
                  </label>
                  <button
                    type="button"
                    onClick={() => navigate('review', { reviewTab: 'cards' })}
                    className="inline-flex items-center gap-1 text-xs text-[var(--accent-strong)] hover:underline cursor-pointer"
                  >
                    Open Study Deck <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                <select
                  id="reflect-review-card-select"
                  value={activeReviewCard?.id ?? ''}
                  onChange={(e) => {
                    setSelectedCardId(e.target.value);
                    setReflectCardId(e.target.value);
                    setCustomAnchorPhrase('');
                  }}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
                >
                  {reviewCandidates.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.frontPrompt} — {card.backAnswer}
                    </option>
                  ))}
                </select>

                {activeReviewCard && (
                  <div className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)]/50 p-4 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif-editorial italic text-xl font-semibold text-[var(--sage-strong)]">
                        {activeReviewCard.frontPrompt}
                      </h3>
                      {activeReviewCard.rootOrRef && (
                        <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                          {activeReviewCard.rootOrRef}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {activeReviewCard.backAnswer}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] prose-editorial">
                      {activeReviewCard.backExplanation}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Custom Verse / Anchor Phrase Field */}
            <div>
              <label
                htmlFor="lectio-anchor-word-input"
                className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
              >
                Verse, phrase, or RVR60 word you are holding in meditation:
              </label>
              <input
                id="lectio-anchor-word-input"
                type="text"
                value={customAnchorPhrase}
                onChange={(e) => setCustomAnchorPhrase(e.target.value)}
                placeholder={effectiveAnchorPhrase}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm font-serif-editorial italic text-[var(--ink)]"
              />
            </div>
          </div>

          {/* STEP 2: MEDITATE ON THE WORD (HEAD -> HEART) */}
          <div className="editorial-card p-6 space-y-4">
            <div>
              <span className="font-mono-meta text-[10px] uppercase tracking-widest text-[var(--accent-strong)] font-semibold">
                02 · Meditate on the Word (Head → Heart)
              </span>
              <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)] mt-0.5">
                Ponder What God Revealed Today
              </h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                Tap any prompt below to carry it into your meditation note.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {meditationPrompts.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setMeditationNote((prev) =>
                      prev.trim() ? `${prev}\n\n${item.label}: ` : `${item.label} — `
                    )
                  }
                  className="text-left rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]/40 p-3.5 transition-colors cursor-pointer space-y-1"
                >
                  <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
                    {item.label}
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    {item.question}
                  </p>
                </button>
              ))}
            </div>

            <textarea
              id="meditation-note-textarea"
              rows={3}
              value={meditationNote}
              onChange={(e) => setMeditationNote(e.target.value)}
              placeholder={`What truth from ${anchorSummaryEs} (“${effectiveAnchorPhrase}”) do you want to sink deeply into your heart today?`}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] leading-relaxed"
            />
          </div>

          {/* STEP 3: PRAY THE WORD BACK TO GOD */}
          <div className="editorial-card p-6 space-y-4">
            <div>
              <span className="font-mono-meta text-[10px] uppercase tracking-widest text-[var(--sage-strong)] font-semibold">
                03 · Pray the Word Back to God
              </span>
              <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)] mt-0.5">
                Turn Today’s Scripture Into Prayer
              </h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                Choose a biblical prayer posture—tap “Use starter” if you’d like a gentle opening line anchored in{' '}
                <strong className="text-[var(--ink)]">{anchorSummaryEs}</strong>.
              </p>
            </div>

            {/* 4 Biblical Prayer Postures */}
            <div className="flex flex-wrap gap-2">
              {PRAYER_POSTURES.map((p) => {
                const active = posture === p.id;
                return (
                  <button
                    key={p.id}
                    id={`prayer-posture-${p.id}`}
                    type="button"
                    onClick={() => setPosture(p.id)}
                    className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--sage-soft)' : 'var(--bg)',
                      borderColor: active ? 'var(--sage)' : 'var(--border)',
                      color: active ? 'var(--sage-strong)' : 'var(--ink-secondary)',
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="editorial-card-subtle px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="font-serif-editorial italic text-[var(--ink-secondary)]">
                “{prayerStarter}”
              </span>
              <button
                id="use-prayer-starter-btn"
                type="button"
                onClick={() => setPrayerText(prayerStarter)}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-3 py-1 font-medium text-[var(--ink)] shrink-0 cursor-pointer"
              >
                Use starter
              </button>
            </div>

            <textarea
              id="lectio-prayer-textarea"
              rows={4}
              value={prayerText}
              onChange={(e) => setPrayerText(e.target.value)}
              placeholder={`Pray in response to ${anchorSummaryEs} (${anchorSummaryEn})...`}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] leading-relaxed"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--ink-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={alsoAddPrayer}
                  onChange={(e) => setAlsoAddPrayer(e.target.checked)}
                  className="h-4 w-4 accent-[var(--sage)] cursor-pointer"
                />
                Also track in my Scripture Prayer Journal
              </label>

              <button
                id="complete-lectio-btn"
                type="button"
                disabled={!prayerText.trim() && !meditationNote.trim()}
                onClick={handleSaveMeditationAndPrayer}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-45"
                style={{ backgroundColor: 'var(--sage)' }}
              >
                <Feather className="h-3.5 w-3.5" />
                Save Word Meditation &amp; Prayer (+25 XP)
              </button>
            </div>

            {savedBanner && (
              <div
                id="lectio-saved-banner"
                className="rounded-xl border px-4 py-2.5 text-xs flex items-center gap-2 animate-fade-in"
                style={{
                  backgroundColor: 'var(--sage-soft)',
                  borderColor: 'var(--sage-border)',
                  color: 'var(--sage-strong)',
                }}
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>
                  Saved quietly alongside <strong>{anchorSummaryEs}</strong>. Carry this Word with
                  you today.
                </span>
              </div>
            )}
          </div>

          {/* Carry With You Card (most recent Word meditation) */}
          {latestLectio && (
            <div className="editorial-card-subtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
                  Latest Word Carried · {latestLectio.passageRef}
                </div>
                <p className="font-serif-editorial italic text-base text-[var(--ink)] mt-0.5">
                  “{latestLectio.anchorWord}” — {latestLectio.prayerText}
                </p>
              </div>
              <span className="font-mono-meta text-[11px] text-[var(--ink-muted)] shrink-0">
                {latestLectio.dateIso}
              </span>
            </div>
          )}

          {/* Subtle Anchor Explanation Reminder */}
          <p className="text-xs text-[var(--ink-muted)] text-center prose-editorial mx-auto">
            “{anchorExplanation}”
          </p>
        </section>
      )}

      {/* =================================================================
          TAB 2: SCRIPTURE PRAYER JOURNAL
         ================================================================= */}
      {tab === 'prayers' && (
        <section className="space-y-5 animate-fade-in">
          <div className="editorial-card p-6 space-y-4">
            <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
              Record a Scripture-Rooted Prayer
            </h2>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(CATEGORY_META) as PrayerCategory[]).map((cat) => {
                const active = prayerCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPrayerCategory(cat)}
                    className="rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--sage-soft)' : 'var(--bg)',
                      borderColor: active ? 'var(--sage)' : 'var(--border)',
                      color: active ? 'var(--sage-strong)' : 'var(--ink-secondary)',
                    }}
                  >
                    {CATEGORY_META[cat].label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                id="prayer-title-input"
                type="text"
                value={prayerTitle}
                onChange={(e) => setPrayerTitle(e.target.value)}
                placeholder="Prayer title (e.g., Walking in Psalm 1 wisdom)"
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
              />
              <input
                id="prayer-passage-input"
                type="text"
                value={prayerPassageInput}
                onChange={(e) => setPrayerPassageInput(e.target.value)}
                placeholder={`Scripture anchor (default: ${formatSessionSummaryEs(session)})`}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm font-mono-meta text-[var(--ink)]"
              />
            </div>

            <textarea
              id="prayer-body-input"
              rows={3}
              value={prayerBody}
              onChange={(e) => setPrayerBody(e.target.value)}
              placeholder="Write your prayer responding to God’s Word..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)] leading-relaxed"
            />
            <div className="flex justify-end">
              <button
                id="save-prayer-btn"
                type="button"
                disabled={!prayerBody.trim()}
                onClick={handleAddStandalonePrayer}
                className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-45"
                style={{ backgroundColor: 'var(--sage)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                Save Prayer (+15 XP)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { value: 'all', label: 'All' },
                { value: 'active', label: 'Praying' },
                { value: 'answered', label: 'Answered' },
                { value: 'adoration', label: 'Praise' },
                { value: 'gratitude', label: 'Thanksgiving' },
                { value: 'guidance', label: 'Guidance' },
                { value: 'lament', label: 'Lament' },
              ] as const
            ).map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setPrayerFilter(f.value)}
                className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                  prayerFilter === f.value
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)] font-semibold'
                    : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredPrayers.length === 0 ? (
            <div className="editorial-card p-8 text-center space-y-2">
              <Heart className="h-7 w-7 mx-auto text-[var(--ink-muted)]" />
              <p className="font-serif-editorial text-lg text-[var(--ink)]">
                No prayers recorded yet.
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Meditate on today’s reading in the first tab or record a Scripture-anchored prayer above.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPrayers.map((prayer) => (
                <article
                  key={prayer.id}
                  className="editorial-card p-5 space-y-2.5"
                  style={{
                    borderColor: prayer.answered ? 'var(--sage-border)' : undefined,
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-mono-meta font-semibold border"
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            color: 'var(--ink-secondary)',
                            borderColor: 'var(--border)',
                          }}
                        >
                          {CATEGORY_META[prayer.category]?.label ?? prayer.category}
                        </span>
                        {prayer.passageRef && (
                          <span className="font-mono-meta text-[11px] text-[var(--accent-strong)] font-medium">
                            {prayer.passageRef}
                          </span>
                        )}
                        <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                          {new Date(prayer.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        {prayer.answered && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono-meta font-semibold"
                            style={{
                              backgroundColor: 'var(--sage-soft)',
                              color: 'var(--sage-strong)',
                            }}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Answered
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif-editorial text-lg font-medium text-[var(--ink)]">
                        {prayer.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => togglePrayerAnswered(prayer.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5 text-[var(--sage)]" />
                        {prayer.answered ? 'Reopen' : 'Mark Answered'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePrayer(prayer.id)}
                        className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                        aria-label="Delete prayer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)] whitespace-pre-wrap prose-editorial">
                    {prayer.body}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =================================================================
          TAB 3: COMPILED STUDY REFLECTIONS & WORD MEDITATIONS ARCHIVE
         ================================================================= */}
      {tab === 'archive' && (
        <section className="space-y-4 animate-fade-in">
          <div className="relative">
            <Search className="h-4 w-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={archiveQuery}
              onChange={(e) => setArchiveQuery(e.target.value)}
              placeholder="Search past Scripture meditations, session reflections, or RVR60 terms..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          {compiledJournal.length === 0 ? (
            <div className="editorial-card p-8 text-center space-y-2">
              <BookHeart className="h-7 w-7 mx-auto text-[var(--ink-muted)]" />
              <p className="font-serif-editorial text-lg text-[var(--ink)]">
                Your Scripture reflection journal will gather here automatically.
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Save a Word Meditation &amp; Prayer above or write a Heart Reflection during Today’s Reading.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {compiledJournal.map((entry) => (
                <article key={entry.id} className="editorial-card p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-strong)]">
                        {entry.title}
                      </span>
                      <div className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                        {entry.subtitle}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToSession(entry.sessionNumber)}
                      className="text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] underline underline-offset-2 cursor-pointer"
                    >
                      Open Session {entry.sessionNumber}
                    </button>
                  </div>
                  {entry.meditationNote && (
                    <p className="text-xs text-[var(--ink-secondary)] italic border-l-2 border-[var(--accent-border)] pl-3">
                      {entry.meditationNote}
                    </p>
                  )}
                  <p className="text-sm text-[var(--ink)] whitespace-pre-wrap prose-editorial">
                    {entry.body}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
