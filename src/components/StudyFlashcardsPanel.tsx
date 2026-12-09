import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Feather,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { RecallRating, StudyCardType } from '../types';
import { isCardInJourneyScope } from '../data/studyDeck';
import { buildYouVersionRvr60Url } from '../lib/rvr60Links';
import {
  BOX_LABELS,
  computeDeckStats,
  isCardDue,
} from '../lib/spacedRepetition';
import { useApp } from '../context/useApp';

type DeckScope = 'journey' | 'all_bible';
type DeckFilter = 'DUE' | 'ALL' | StudyCardType;

const CARD_BADGE_LABELS: Record<StudyCardType, string> = {
  THEOLOGY: 'Theology & OT↔NT',
  VOCAB: 'Biblical Concept',
  BIG_STORY: 'Big Story & Eras',
  BOOK: '66 Books',
  GENRE: 'Hermeneutics',
  CUSTOM: 'Personal Note',
};

export function StudyFlashcardsPanel() {
  const {
    state,
    allStudyCards,
    nextUncompletedSessionNumber,
    activeSessionNumber,
    reviewStudyCard,
    addCustomStudyCard,
    deleteCustomStudyCard,
    openReflectWithCard,
  } = useApp();

  const [scope, setScope] = useState<DeckScope>('journey');
  const [filter, setFilter] = useState<DeckFilter>('DUE');
  const [flipped, setFlipped] = useState(false);
  const [cursorIndex, setCursorIndex] = useState(0);
  const [lastXpToast, setLastXpToast] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  // Custom card form state
  const [frontDraft, setFrontDraft] = useState('');
  const [backDraft, setBackDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [refDraft, setRefDraft] = useState('');

  // Highest session the learner has reached (at least 1, plus any higher active/completed session)
  const maxSessionReached = useMemo(() => {
    let highest = Math.max(1, activeSessionNumber, nextUncompletedSessionNumber);
    for (const [k, sp] of Object.entries(state.sessions)) {
      if (sp.completed) {
        const num = Number(k);
        if (num > highest) highest = num;
      }
    }
    return highest;
  }, [activeSessionNumber, nextUncompletedSessionNumber, state.sessions]);

  const scopedCards = useMemo(() => {
    if (scope === 'all_bible') return allStudyCards;
    return allStudyCards.filter((card) => isCardInJourneyScope(card, maxSessionReached));
  }, [allStudyCards, maxSessionReached, scope]);

  const scopedStats = useMemo(
    () => computeDeckStats(scopedCards, state.cardMastery),
    [scopedCards, state.cardMastery]
  );

  const filteredDeck = useMemo(() => {
    const base = scopedCards.filter((card) => {
      if (filter === 'DUE') {
        return isCardDue(state.cardMastery[card.id]);
      }
      if (filter === 'ALL') return true;
      return card.type === filter;
    });

    // Prioritize lower Leitner boxes first (highest spaced-repetition ROI)
    return [...base].sort((a, b) => {
      const boxA = state.cardMastery[a.id]?.box ?? 1;
      const boxB = state.cardMastery[b.id]?.box ?? 1;
      return boxA - boxB;
    });
  }, [scopedCards, filter, state.cardMastery]);

  const activeCard =
    filteredDeck.length > 0 ? filteredDeck[cursorIndex % filteredDeck.length] : null;
  const activeMastery = activeCard ? state.cardMastery[activeCard.id] : undefined;
  const currentBox = activeMastery?.box ?? 1;

  const handleRate = useCallback(
    (rating: RecallRating) => {
      if (!activeCard) return;
      const xp = reviewStudyCard(activeCard.id, rating);
      const label =
        rating === 'again'
          ? `Box 1 · Review sooner (+${xp} XP)`
          : rating === 'good'
          ? `Promoted in spacing (+${xp} XP)`
          : `Fast-tracked toward mastery (+${xp} XP)`;
      setLastXpToast(label);
      setFlipped(false);
      if (filter !== 'DUE') {
        setCursorIndex((prev) => prev + 1);
      } else {
        setCursorIndex(0);
      }
    },
    [activeCard, filter, reviewStudyCard]
  );

  // Clean keyboard ergonomics for desktop study sessions (Space = reveal, 1/2/3 = rate)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (composerOpen || !activeCard) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space' && !flipped) {
        e.preventDefault();
        setFlipped(true);
      } else if (flipped && e.key === '1') {
        e.preventDefault();
        handleRate('again');
      } else if (flipped && e.key === '2') {
        e.preventDefault();
        handleRate('good');
      } else if (flipped && e.key === '3') {
        e.preventDefault();
        handleRate('easy');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCard, composerOpen, flipped, handleRate]);

  const handleCreateCustomCard = () => {
    if (!frontDraft.trim() || !backDraft.trim()) return;
    addCustomStudyCard({
      frontPrompt: frontDraft,
      backAnswer: backDraft,
      backExplanation: noteDraft,
      rootOrRef: refDraft,
      sessionNumber: state.activeSessionNumber,
    });
    setFrontDraft('');
    setBackDraft('');
    setNoteDraft('');
    setRefDraft('');
    setComposerOpen(false);
    setFilter('CUSTOM');
    setCursorIndex(0);
    setFlipped(false);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Scope Row (My Journey vs Full Bible) + Add Card */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5">
          <button
            id="deck-scope-journey"
            type="button"
            onClick={() => {
              setScope('journey');
              setCursorIndex(0);
              setFlipped(false);
            }}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              scope === 'journey'
                ? 'bg-[var(--surface)] text-[var(--ink)] font-semibold shadow-xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            My Journey (S1–S{maxSessionReached})
          </button>
          <button
            id="deck-scope-all"
            type="button"
            onClick={() => {
              setScope('all_bible');
              setCursorIndex(0);
              setFlipped(false);
            }}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              scope === 'all_bible'
                ? 'bg-[var(--surface)] text-[var(--ink)] font-semibold shadow-xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            Full Bible ({allStudyCards.length})
          </button>
        </div>

        <button
          id="open-custom-card-btn"
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--ink)] cursor-pointer shrink-0"
        >
          {composerOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {composerOpen ? 'Close' : 'New card'}
        </button>
      </div>

      {/* Category Filter Chips (100% Biblical Study Categories) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { value: 'DUE', label: `Due (${scopedStats.dueToday})` },
            { value: 'THEOLOGY', label: 'Theology & OT↔NT' },
            { value: 'VOCAB', label: 'Concepts' },
            { value: 'BIG_STORY', label: 'Story & Eras' },
            { value: 'BOOK', label: '66 Books' },
            { value: 'GENRE', label: 'Genres' },
            { value: 'CUSTOM', label: `Mine (${state.customCards.length})` },
            { value: 'ALL', label: `All (${scopedStats.total})` },
          ] as const
        ).map((chip) => (
          <button
            key={chip.value}
            id={`deck-filter-${chip.value.toLowerCase()}`}
            type="button"
            onClick={() => {
              setFilter(chip.value);
              setCursorIndex(0);
              setFlipped(false);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              filter === chip.value
                ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)] font-semibold'
                : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Custom Card Composer */}
      {composerOpen && (
        <div className="editorial-card p-4 space-y-3 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              id="custom-card-front"
              type="text"
              value={frontDraft}
              onChange={(e) => setFrontDraft(e.target.value)}
              placeholder="Question or biblical truth (e.g. Why did David refuse to harm Saul?)"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)]"
            />
            <input
              id="custom-card-back"
              type="text"
              value={backDraft}
              onChange={(e) => setBackDraft(e.target.value)}
              placeholder="Core answer or takeaway"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              id="custom-card-note"
              type="text"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Context or application note (optional)"
              className="sm:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)]"
            />
            <input
              id="custom-card-root"
              type="text"
              value={refDraft}
              onChange={(e) => setRefDraft(e.target.value)}
              placeholder="Passage ref (e.g. 1 Samuel 24)"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-mono-meta text-[var(--ink)]"
            />
          </div>
          <div className="flex justify-end">
            <button
              id="save-custom-card-btn"
              type="button"
              disabled={!frontDraft.trim() || !backDraft.trim()}
              onClick={handleCreateCustomCard}
              className="rounded-xl px-4 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-45"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              Save Card
            </button>
          </div>
        </div>
      )}

      {/* Quiet Inline Leitner Summary */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-meta text-[11px] text-[var(--ink-muted)] px-0.5">
        <span>New {scopedStats.boxCounts[1]}</span>
        <span>·</span>
        <span>Familiar {scopedStats.boxCounts[2]}</span>
        <span>·</span>
        <span>Strong {scopedStats.boxCounts[3]}</span>
        <span>·</span>
        <span className="text-[var(--sage-strong)]">Mastered {scopedStats.boxCounts[4]}</span>
      </div>

      {/* Feedback Toast */}
      {lastXpToast && (
        <div
          id="flashcard-xp-toast"
          className="rounded-xl border px-3.5 py-2 text-xs flex items-center justify-between gap-2 animate-fade-in"
          style={{
            backgroundColor: 'var(--sage-soft)',
            borderColor: 'var(--sage-border)',
            color: 'var(--sage-strong)',
          }}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="h-3.5 w-3.5" />
            {lastXpToast}
          </span>
          <button
            type="button"
            onClick={() => setLastXpToast(null)}
            className="text-[11px] underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active Interactive Flashcard Stage */}
      {!activeCard ? (
        <div className="editorial-card p-8 text-center space-y-3">
          <CheckCircle2 className="h-8 w-8 mx-auto text-[var(--sage)]" />
          <h3 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
            {filter === 'DUE'
              ? 'All caught up in this scope'
              : filter === 'CUSTOM'
              ? 'No personal cards yet'
              : 'No cards in this filter'}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
            {scope === 'journey'
              ? 'Switch to Full Bible to study ahead across all 66 books, covenants, and OT↔NT connections.'
              : 'Browse all cards or create a personal study card from today’s reading.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {scope === 'journey' && (
              <button
                type="button"
                onClick={() => {
                  setScope('all_bible');
                  setFilter('DUE');
                  setCursorIndex(0);
                }}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--sage)' }}
              >
                Explore Full Bible ({allStudyCards.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setFilter('ALL');
                setCursorIndex(0);
              }}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-4 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              Browse All
            </button>
          </div>
        </div>
      ) : (
        <div className="editorial-card p-6 sm:p-8 space-y-6">
          {/* Card Header Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono-meta text-[10px] font-semibold"
                style={{
                  backgroundColor:
                    activeCard.type === 'THEOLOGY' || activeCard.type === 'VOCAB'
                      ? 'var(--sage-soft)'
                      : 'var(--accent-soft)',
                  borderColor:
                    activeCard.type === 'THEOLOGY' || activeCard.type === 'VOCAB'
                      ? 'var(--sage-border)'
                      : 'var(--accent-border)',
                  color:
                    activeCard.type === 'THEOLOGY' || activeCard.type === 'VOCAB'
                      ? 'var(--sage-strong)'
                      : 'var(--accent-strong)',
                }}
              >
                {CARD_BADGE_LABELS[activeCard.type]}
              </span>
              <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                {BOX_LABELS[currentBox]}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono-meta text-xs text-[var(--ink-muted)]">
                {(cursorIndex % filteredDeck.length) + 1} / {filteredDeck.length}
              </span>
              {activeCard.isCustom && (
                <button
                  type="button"
                  onClick={() => deleteCustomStudyCard(activeCard.id)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  aria-label="Delete custom card"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Front Prompt Area */}
          <div className="py-3 text-center space-y-2 max-w-xl mx-auto">
            <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              {activeCard.frontSublabel}
            </p>
            <h3
              id="active-flashcard-front"
              className="font-serif-editorial text-xl sm:text-3xl font-medium text-[var(--ink)] leading-snug"
            >
              {activeCard.frontPrompt}
            </h3>
          </div>

          {/* Reveal Button OR Back Answer + Spaced Repetition Controls */}
          {!flipped ? (
            <div className="flex flex-col items-center gap-2.5 pt-1">
              <button
                id="flashcard-reveal-btn"
                type="button"
                onClick={() => setFlipped(true)}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white dark:text-[#111214] transition-opacity hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-strong)' }}
              >
                <Eye className="h-4 w-4" />
                Reveal Answer
              </button>
              <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
                <button
                  type="button"
                  onClick={() => {
                    setCursorIndex((c) => c + 1);
                    setFlipped(false);
                  }}
                  className="hover:text-[var(--ink)] cursor-pointer"
                >
                  Skip →
                </button>
                <span className="hidden sm:inline font-mono-meta text-[10px]">
                  Space to reveal
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-5 animate-fade-in">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 space-y-2.5 text-center max-w-xl mx-auto">
                <p
                  id="active-flashcard-back"
                  className="text-base sm:text-lg font-semibold text-[var(--ink)] leading-snug"
                >
                  {activeCard.backAnswer}
                </p>
                {activeCard.rootOrRef && (
                  <p className="font-mono-meta text-[11px] text-[var(--accent-strong)]">
                    {activeCard.rootOrRef}
                  </p>
                )}
                <p className="text-sm text-[var(--ink-secondary)] prose-editorial mx-auto">
                  {activeCard.backExplanation}
                </p>

                {/* Scripture Grounding & Prayer Handoff */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                  {activeCard.scriptureRef && (
                    <a
                      href={buildYouVersionRvr60Url(
                        activeCard.scriptureRef.bookId,
                        activeCard.scriptureRef.chapter
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-medium text-[var(--ink)]"
                    >
                      Read {activeCard.scriptureRef.labelEs}
                      <ExternalLink className="h-3 w-3 text-[var(--ink-muted)]" />
                    </a>
                  )}
                  <button
                    id="flashcard-reflect-btn"
                    type="button"
                    onClick={() => openReflectWithCard(activeCard.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sage-border)] bg-[var(--sage-soft)] px-3 py-1 text-[11px] font-medium text-[var(--sage-strong)] hover:opacity-90 cursor-pointer"
                  >
                    <Feather className="h-3 w-3" />
                    Meditate &amp; Pray →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 max-w-lg mx-auto">
                <button
                  id="flashcard-rate-again"
                  type="button"
                  onClick={() => handleRate('again')}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3 py-2.5 text-center transition-colors cursor-pointer"
                >
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)]">
                    <RotateCcw className="h-3.5 w-3.5" />
                    Again
                  </div>
                  <div className="font-mono-meta text-[10px] text-[var(--ink-muted)] mt-0.5">
                    Today · +5 XP
                  </div>
                </button>

                <button
                  id="flashcard-rate-good"
                  type="button"
                  onClick={() => handleRate('good')}
                  className="rounded-xl border px-3 py-2.5 text-center transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                  }}
                >
                  <div className="text-xs font-semibold text-[var(--accent-strong)]">
                    Good
                  </div>
                  <div className="font-mono-meta text-[10px] text-[var(--ink-secondary)] mt-0.5">
                    Next box · +12 XP
                  </div>
                </button>

                <button
                  id="flashcard-rate-easy"
                  type="button"
                  onClick={() => handleRate('easy')}
                  className="rounded-xl border px-3 py-2.5 text-center transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--sage-soft)',
                    borderColor: 'var(--sage-border)',
                  }}
                >
                  <div className="text-xs font-semibold text-[var(--sage-strong)]">
                    Easy
                  </div>
                  <div className="font-mono-meta text-[10px] text-[var(--sage-strong)] mt-0.5">
                    Jump +2 · +18 XP
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
