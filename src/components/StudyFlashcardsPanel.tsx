import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Feather,
  Layers,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { RecallRating, StudyCardType } from '../types';
import {
  BOX_LABELS,
  isCardDue,
} from '../lib/spacedRepetition';
import { useApp } from '../context/useApp';
import { LanguagePill } from './LanguagePill';

type DeckFilter = 'DUE' | 'ALL' | StudyCardType;

export function StudyFlashcardsPanel() {
  const {
    state,
    allStudyCards,
    deckStats,
    reviewStudyCard,
    addCustomStudyCard,
    deleteCustomStudyCard,
    openReflectWithCard,
  } = useApp();

  const [filter, setFilter] = useState<DeckFilter>('DUE');
  const [flipped, setFlipped] = useState(false);
  const [cursorIndex, setCursorIndex] = useState(0);
  const [lastXpToast, setLastXpToast] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  // Custom card form state
  const [frontDraft, setFrontDraft] = useState('');
  const [backDraft, setBackDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [rootDraft, setRootDraft] = useState('');

  const filteredDeck = useMemo(() => {
    const base = allStudyCards.filter((card) => {
      if (filter === 'DUE') {
        return isCardDue(state.cardMastery[card.id]);
      }
      if (filter === 'ALL') return true;
      return card.type === filter;
    });

    // Prioritize lower Leitner boxes first (spaced repetition efficiency)
    return [...base].sort((a, b) => {
      const boxA = state.cardMastery[a.id]?.box ?? 1;
      const boxB = state.cardMastery[b.id]?.box ?? 1;
      return boxA - boxB;
    });
  }, [allStudyCards, filter, state.cardMastery]);

  const activeCard =
    filteredDeck.length > 0 ? filteredDeck[cursorIndex % filteredDeck.length] : null;
  const activeMastery = activeCard ? state.cardMastery[activeCard.id] : undefined;
  const currentBox = activeMastery?.box ?? 1;

  const handleRate = (rating: RecallRating) => {
    if (!activeCard) return;
    const xp = reviewStudyCard(activeCard.id, rating);
    const label =
      rating === 'again'
        ? `Moved to Box 1 for sooner review · +${xp} XP`
        : rating === 'good'
        ? `Promoted in Leitner spacing · +${xp} XP`
        : `Fast-tracked toward mastery · +${xp} XP`;
    setLastXpToast(label);
    setFlipped(false);
    if (filter !== 'DUE') {
      setCursorIndex((prev) => prev + 1);
    } else {
      setCursorIndex(0);
    }
  };

  const handleCreateCustomCard = () => {
    if (!frontDraft.trim() || !backDraft.trim()) return;
    addCustomStudyCard({
      frontPrompt: frontDraft,
      backAnswer: backDraft,
      backExplanation: noteDraft,
      rootOrRef: rootDraft,
      sessionNumber: state.activeSessionNumber,
    });
    setFrontDraft('');
    setBackDraft('');
    setNoteDraft('');
    setRootDraft('');
    setComposerOpen(false);
    setFilter('CUSTOM');
    setCursorIndex(0);
    setFlipped(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Leitner 4-Box Mastery Overview */}
      <div className="editorial-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-[var(--accent)]" />
              <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
                Spaced-Repetition Study Deck
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Leitner 4-Box active recall for Spanish RVR60 vocabulary, Big Story anchors, and Literary Genres.
            </p>
          </div>

          <button
            id="open-custom-card-btn"
            type="button"
            onClick={() => setComposerOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
          >
            {composerOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {composerOpen ? 'Close' : 'Add Study Card'}
          </button>
        </div>

        {/* 4 Leitner Box Progress Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {([1, 2, 3, 4] as const).map((box) => (
            <div
              key={box}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5"
            >
              <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                {BOX_LABELS[box]}
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  className="font-mono-meta text-lg font-semibold"
                  style={{
                    color: box === 4 ? 'var(--sage-strong)' : 'var(--ink)',
                  }}
                >
                  {deckStats.boxCounts[box]}
                </span>
                <span className="font-mono-meta text-[10px] text-[var(--ink-muted)]">
                  {box === 1 ? 'Daily' : box === 2 ? '2d' : box === 3 ? '6d' : '14d'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Custom Card Composer */}
        {composerOpen && (
          <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/50 p-4 space-y-3 animate-fade-in">
            <div className="text-xs font-semibold text-[var(--ink)]">
              Create a Personal Study Card (ES RVR60 term or Big Story insight)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                id="custom-card-front"
                type="text"
                value={frontDraft}
                onChange={(e) => setFrontDraft(e.target.value)}
                placeholder="Front (e.g. Escudo / Shield — Psalm 3:3)"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <input
                id="custom-card-back"
                type="text"
                value={backDraft}
                onChange={(e) => setBackDraft(e.target.value)}
                placeholder="Back meaning (e.g. God as protective defender)"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                id="custom-card-note"
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Context or memory clue (optional)"
                className="sm:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <input
                id="custom-card-root"
                type="text"
                value={rootDraft}
                onChange={(e) => setRootDraft(e.target.value)}
                placeholder="Verse / Root (optional)"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-mono-meta text-[var(--ink)]"
              />
            </div>
            <div className="flex justify-end">
              <button
                id="save-custom-card-btn"
                type="button"
                disabled={!frontDraft.trim() || !backDraft.trim()}
                onClick={handleCreateCustomCard}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-45"
                style={{ backgroundColor: 'var(--sage)' }}
              >
                Save to Study Deck
              </button>
            </div>
          </div>
        )}

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {(
            [
              { value: 'DUE', label: `Due Today (${deckStats.dueToday})` },
              { value: 'VOCAB', label: 'Spanish RVR60' },
              { value: 'BIG_STORY', label: 'Big Story & Eras' },
              { value: 'GENRE', label: 'Literary Genres' },
              { value: 'CUSTOM', label: `My Cards (${state.customCards.length})` },
              { value: 'ALL', label: `All (${deckStats.total})` },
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
                  : 'bg-[var(--bg)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feedback Toast */}
      {lastXpToast && (
        <div
          id="flashcard-xp-toast"
          className="rounded-xl border px-4 py-2.5 text-xs flex items-center justify-between gap-2 animate-fade-in"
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
          <CheckCircle2 className="h-9 w-9 mx-auto text-[var(--sage)]" />
          <h3 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
            {filter === 'DUE'
              ? 'All caught up for today!'
              : filter === 'CUSTOM'
              ? 'No custom study cards yet'
              : 'No cards in this filter'}
          </h3>
          <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
            {filter === 'DUE'
              ? 'Every due card has been spaced into future review intervals. You can still browse any category or sharpen recall with Practice Drills.'
              : 'Add a Spanish RVR60 phrase or switch to All Cards to continue studying.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('ALL');
              setCursorIndex(0);
            }}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-strong)' }}
          >
            Browse All {deckStats.total} Cards
          </button>
        </div>
      ) : (
        <div className="editorial-card p-6 sm:p-8 space-y-6">
          {/* Card Header Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <LanguagePill
                lang={activeCard.type === 'VOCAB' ? 'es' : 'en'}
                label={
                  activeCard.type === 'VOCAB'
                    ? 'ES RVR60 → EN'
                    : activeCard.type === 'GENRE'
                    ? 'Literary Lens'
                    : activeCard.type === 'CUSTOM'
                    ? 'Personal Card'
                    : 'Big Story Recall'
                }
                alwaysShow
              />
              <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                {BOX_LABELS[currentBox]}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono-meta text-xs text-[var(--ink-muted)]">
                Card {(cursorIndex % filteredDeck.length) + 1} of {filteredDeck.length}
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
          <div className="py-4 text-center space-y-2.5 max-w-xl mx-auto">
            <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              {activeCard.frontSublabel}
            </p>
            <h3
              id="active-flashcard-front"
              className={`font-serif-editorial text-2xl sm:text-3xl font-medium text-[var(--ink)] leading-snug ${
                activeCard.type === 'VOCAB' ? 'italic text-[var(--sage-strong)]' : ''
              }`}
            >
              {activeCard.frontPrompt}
            </h3>
          </div>

          {/* Reveal Button OR Back Answer + Spaced Repetition Controls */}
          {!flipped ? (
            <div className="flex flex-col items-center gap-3 pt-2">
              <button
                id="flashcard-reveal-btn"
                type="button"
                onClick={() => setFlipped(true)}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-strong)' }}
              >
                <Eye className="h-4 w-4" />
                Reveal Answer
              </button>
              <button
                type="button"
                onClick={() => {
                  setCursorIndex((c) => c + 1);
                  setFlipped(false);
                }}
                className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                Skip for now →
              </button>
            </div>
          ) : (
            <div className="space-y-5 animate-fade-in">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 space-y-2 text-center max-w-xl mx-auto">
                <p
                  id="active-flashcard-back"
                  className="text-base sm:text-lg font-semibold text-[var(--ink)]"
                >
                  {activeCard.backAnswer}
                </p>
                {activeCard.rootOrRef && (
                  <p className="font-mono-meta text-[11px] text-[var(--accent-strong)]">
                    {activeCard.rootOrRef}
                  </p>
                )}
                <p className="text-sm text-[var(--ink-secondary)] prose-editorial mx-auto pt-1">
                  {activeCard.backExplanation}
                </p>
                <div className="pt-2">
                  <button
                    id="flashcard-reflect-btn"
                    type="button"
                    onClick={() => openReflectWithCard(activeCard.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sage-border)] bg-[var(--sage-soft)] px-3 py-1 text-[11px] font-medium text-[var(--sage-strong)] hover:opacity-90 cursor-pointer"
                  >
                    <Feather className="h-3 w-3" />
                    Meditate &amp; Pray on this Word →
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-center font-mono-meta text-[11px] text-[var(--ink-muted)]">
                  How effortlessly did you recall this?
                </p>
                <div className="grid grid-cols-3 gap-2.5 max-w-lg mx-auto">
                  <button
                    id="flashcard-rate-again"
                    type="button"
                    onClick={() => handleRate('again')}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3 py-3 text-center transition-colors cursor-pointer"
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
                    className="rounded-xl border px-3 py-3 text-center transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                    }}
                  >
                    <div className="text-xs font-semibold text-[var(--accent-strong)]">
                      Good
                    </div>
                    <div className="font-mono-meta text-[10px] text-[var(--ink-secondary)] mt-0.5">
                      Next Box · +12 XP
                    </div>
                  </button>

                  <button
                    id="flashcard-rate-easy"
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="rounded-xl border px-3 py-3 text-center transition-colors cursor-pointer"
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
            </div>
          )}
        </div>
      )}
    </div>
  );
}
