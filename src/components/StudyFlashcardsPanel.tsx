import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ExternalLink,
  Feather,
  Flame,
  Gamepad2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { RecallRating, StudyCardType } from '../types';
import {
  getCardOriginSession,
  getCardSessionBadge,
  isCardUnlockedByCompletedSessions,
  type CompletedStudyScope,
} from '../lib/completedScope';
import { buildYouVersionRvr60Url } from '../lib/rvr60Links';
import {
  BOX_LABELS,
  computeDeckStats,
  isCardDue,
} from '../lib/spacedRepetition';
import { useApp } from '../context/useApp';

type DeckFilter = 'DUE' | 'ALL' | StudyCardType;

const CARD_BADGE_LABELS: Record<StudyCardType, string> = {
  THEOLOGY: 'Theology & OT↔NT',
  VOCAB: 'Concept',
  BIG_STORY: 'Big Story',
  BOOK: 'Book',
  GENRE: 'Genre',
  CUSTOM: 'Mine',
};

const CATEGORY_CHIP_CONFIG: Array<{ value: StudyCardType; label: string }> = [
  { value: 'THEOLOGY', label: 'Theology & OT↔NT' },
  { value: 'VOCAB', label: 'Concepts' },
  { value: 'BIG_STORY', label: 'Story & Eras' },
  { value: 'BOOK', label: 'Books' },
  { value: 'GENRE', label: 'Genres' },
  { value: 'CUSTOM', label: 'Mine' },
];

interface StudyFlashcardsPanelProps {
  activeScope: CompletedStudyScope;
  selectedSession: number | null;
  onLaunchMatch?: () => void;
}

export function StudyFlashcardsPanel({
  activeScope,
  selectedSession,
  onLaunchMatch,
}: StudyFlashcardsPanelProps) {
  const {
    state,
    unlockedStudyCards,
    nextUncompletedSessionNumber,
    jumpToSession,
    reviewStudyCard,
    addCustomStudyCard,
    deleteCustomStudyCard,
    openReflectWithCard,
  } = useApp();

  const [filter, setFilter] = useState<DeckFilter>('DUE');
  const [flipped, setFlipped] = useState(false);
  const [cursorIndex, setCursorIndex] = useState(0);
  const [composerOpen, setComposerOpen] = useState(false);

  // Playful session-round game counters (Quizlet Track Progress style)
  const [knownCount, setKnownCount] = useState(0);
  const [learningCount, setLearningCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [roundXp, setRoundXp] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{
    text: string;
    tone: 'sage' | 'accent';
  } | null>(null);

  // Custom card form state
  const [frontDraft, setFrontDraft] = useState('');
  const [backDraft, setBackDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [refDraft, setRefDraft] = useState('');

  // Strictly cards inside the active completed-session scope (All Completed OR single Session X)
  const scopedCards = useMemo(() => {
    const list = unlockedStudyCards.filter((card) =>
      isCardUnlockedByCompletedSessions(card, activeScope)
    );
    // When viewing a specific session, put direct cards from that session first
    if (selectedSession !== null) {
      return [...list].sort((a, b) => {
        const aDirect = getCardOriginSession(a) === selectedSession ? 0 : 1;
        const bDirect = getCardOriginSession(b) === selectedSession ? 0 : 1;
        return aDirect - bDirect;
      });
    }
    return list;
  }, [activeScope, selectedSession, unlockedStudyCards]);

  const scopedStats = useMemo(
    () => computeDeckStats(scopedCards, state.cardMastery),
    [scopedCards, state.cardMastery]
  );

  const typeCounts = useMemo(() => {
    const counts: Record<StudyCardType, number> = {
      THEOLOGY: 0,
      VOCAB: 0,
      BIG_STORY: 0,
      BOOK: 0,
      GENRE: 0,
      CUSTOM: 0,
    };
    for (const card of scopedCards) {
      counts[card.type] += 1;
    }
    return counts;
  }, [scopedCards]);

  const effectiveFilter: DeckFilter =
    filter === 'DUE' || filter === 'ALL'
      ? filter
      : typeCounts[filter] > 0
      ? filter
      : 'DUE';

  const filteredDeck = useMemo(() => {
    const base = scopedCards.filter((card) => {
      if (effectiveFilter === 'DUE') {
        return isCardDue(state.cardMastery[card.id]);
      }
      if (effectiveFilter === 'ALL') return true;
      return card.type === effectiveFilter;
    });

    // Prioritize lower Leitner boxes first (highest spaced-repetition ROI)
    return [...base].sort((a, b) => {
      const boxA = state.cardMastery[a.id]?.box ?? 1;
      const boxB = state.cardMastery[b.id]?.box ?? 1;
      return boxA - boxB;
    });
  }, [scopedCards, effectiveFilter, state.cardMastery]);

  const activeCard =
    filteredDeck.length > 0 ? filteredDeck[cursorIndex % filteredDeck.length] : null;
  const activeMastery = activeCard ? state.cardMastery[activeCard.id] : undefined;
  const currentBox = activeMastery?.box ?? 1;
  const activeSessionBadge = activeCard
    ? getCardSessionBadge(activeCard, selectedSession)
    : null;
  const activeOriginSession = activeCard ? getCardOriginSession(activeCard) : null;

  const reviewedThisRun = knownCount + learningCount;
  const progressTotal = Math.max(
    1,
    effectiveFilter === 'DUE'
      ? reviewedThisRun + filteredDeck.length
      : filteredDeck.length
  );
  const progressPct = Math.min(
    100,
    Math.round(
      ((effectiveFilter === 'DUE'
        ? reviewedThisRun
        : filteredDeck.length > 0
        ? (cursorIndex % filteredDeck.length) + (flipped ? 1 : 0)
        : 0) /
        progressTotal) *
        100
    )
  );

  const handleRate = useCallback(
    (rating: RecallRating) => {
      if (!activeCard) return;
      const xp = reviewStudyCard(activeCard.id, rating);
      setRoundXp((prev) => prev + xp);

      if (rating === 'again') {
        setLearningCount((c) => c + 1);
        setCombo(0);
        setLastFeedback({
          text: `Kept in Learning · We’ll revisit soon (+${xp} XP)`,
          tone: 'accent',
        });
      } else {
        setKnownCount((c) => c + 1);
        setCombo((prev) => {
          const next = prev + 1;
          setBestCombo((best) => Math.max(best, next));
          return next;
        });
        setLastFeedback({
          text:
            rating === 'easy'
              ? `Mastered fast-track (+${xp} XP)`
              : `Know it! Spaced forward (+${xp} XP)`,
          tone: 'sage',
        });
      }

      setFlipped(false);
      if (effectiveFilter !== 'DUE') {
        setCursorIndex((prev) => prev + 1);
      } else {
        setCursorIndex(0);
      }
    },
    [activeCard, effectiveFilter, reviewStudyCard]
  );

  // Quizlet-style keyboard controls: Space = flip, ← / 1 = Still learning, → / 2 = Know it, ↑ / 3 = Mastered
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

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (flipped && (e.key === '1' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        handleRate('again');
      } else if (flipped && (e.key === '2' || e.key === 'ArrowRight')) {
        e.preventDefault();
        handleRate('good');
      } else if (flipped && (e.key === '3' || e.key === 'ArrowUp')) {
        e.preventDefault();
        handleRate('easy');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCard, composerOpen, flipped, handleRate]);

  const handleCreateCustomCard = () => {
    if (!frontDraft.trim() || !backDraft.trim()) return;
    const targetSession =
      selectedSession ??
      activeScope.completedSessions[activeScope.completedSessions.length - 1];
    addCustomStudyCard({
      frontPrompt: frontDraft,
      backAnswer: backDraft,
      backExplanation: noteDraft,
      rootOrRef: refDraft,
      sessionNumber: targetSession,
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

  const visibleCategoryChips = CATEGORY_CHIP_CONFIG.filter(
    (chip) => typeCounts[chip.value] > 0
  );

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Category Filter Row + New Card Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            id="deck-filter-due"
            type="button"
            onClick={() => {
              setFilter('DUE');
              setCursorIndex(0);
              setFlipped(false);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              effectiveFilter === 'DUE'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)] font-semibold'
                : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
            }`}
          >
            Due ({scopedStats.dueToday})
          </button>

          {visibleCategoryChips.map((chip) => (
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
                effectiveFilter === chip.value
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)] font-semibold'
                  : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
              }`}
            >
              {chip.value === 'CUSTOM' ? `Mine (${typeCounts.CUSTOM})` : chip.label}
            </button>
          ))}

          <button
            id="deck-filter-all"
            type="button"
            onClick={() => {
              setFilter('ALL');
              setCursorIndex(0);
              setFlipped(false);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              effectiveFilter === 'ALL'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)] font-semibold'
                : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
            }`}
          >
            All ({scopedStats.total})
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

      {/* Custom Card Composer */}
      {composerOpen && (
        <div className="editorial-card p-4 space-y-3 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              id="custom-card-front"
              type="text"
              value={frontDraft}
              onChange={(e) => setFrontDraft(e.target.value)}
              placeholder="Question or biblical truth from a completed session"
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
              placeholder="Passage ref (e.g. Génesis 1)"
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

      {/* Quizlet-Style Track Progress Strip (Learning bin · Combo · Known bin) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span
            id="cards-learning-bin"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-meta text-[11px] font-medium text-[var(--accent-strong)]"
          >
            <span>Learning</span>
            <span className="font-semibold">{learningCount}</span>
          </span>

          <div className="flex items-center gap-2">
            {combo >= 2 && (
              <span
                key={combo}
                id="cards-combo-badge"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-meta text-[11px] font-semibold text-[var(--accent-strong)] animate-combo-bump"
              >
                <Flame className="h-3 w-3 text-[var(--accent)]" />
                {combo}x
              </span>
            )}
            <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
              {filteredDeck.length > 0
                ? `${(cursorIndex % filteredDeck.length) + 1} / ${filteredDeck.length}`
                : `${scopedStats.boxCounts[4]}/${scopedStats.total} mastered`}
            </span>
          </div>

          <span
            id="cards-known-bin"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sage-border)] bg-[var(--sage-soft)] px-2.5 py-0.5 font-mono-meta text-[11px] font-medium text-[var(--sage-strong)]"
          >
            <span>Known</span>
            <span className="font-semibold">{knownCount}</span>
          </span>
        </div>

        <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: 'var(--sage)',
            }}
          />
        </div>
      </div>

      {/* Subtle Live Micro-Feedback Pill */}
      {lastFeedback && (
        <div
          id="flashcard-xp-toast"
          className="rounded-xl border px-3.5 py-2 text-xs flex items-center justify-between gap-2 animate-fade-in"
          style={{
            backgroundColor:
              lastFeedback.tone === 'sage' ? 'var(--sage-soft)' : 'var(--accent-soft)',
            borderColor:
              lastFeedback.tone === 'sage' ? 'var(--sage-border)' : 'var(--accent-border)',
            color:
              lastFeedback.tone === 'sage'
                ? 'var(--sage-strong)'
                : 'var(--accent-strong)',
          }}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            {lastFeedback.text}
          </span>
          <button
            type="button"
            onClick={() => setLastFeedback(null)}
            className="text-[11px] opacity-75 hover:opacity-100 cursor-pointer"
            aria-label="Dismiss feedback"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Active Interactive 3D Flip Card OR Round Celebration */}
      {!activeCard ? (
        <div
          id="cards-round-complete"
          className="editorial-card p-8 text-center space-y-4 animate-fade-in"
        >
          <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--sage-soft)] border border-[var(--sage-border)] flex items-center justify-center">
            <Trophy className="h-5 w-5 text-[var(--sage-strong)]" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
              {reviewedThisRun > 0 ? 'Deck Cleared!' : 'All caught up'}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
              {reviewedThisRun > 0
                ? `${knownCount} known · best streak ${bestCombo}x · +${roundXp} XP earned.`
                : selectedSession !== null
                ? `You’ve reviewed every due card in Session ${selectedSession}. Play a quick Match round or browse all cards.`
                : `You’ve reviewed every due card from your completed sessions. Ready for a Match round?`}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {onLaunchMatch && (
              <button
                id="cards-launch-match-btn"
                type="button"
                onClick={onLaunchMatch}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--sage)' }}
              >
                <Gamepad2 className="h-3.5 w-3.5" />
                Play Match Game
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
              Browse All ({scopedStats.total})
            </button>
            <button
              type="button"
              onClick={() => jumpToSession(nextUncompletedSessionNumber)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-4 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              Session {nextUncompletedSessionNumber}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* 3D Tactile Flip Card */}
          <div className="flip-scene">
            <div
              id="flashcard-3d-stage"
              role="button"
              tabIndex={0}
              aria-pressed={flipped}
              aria-label={flipped ? 'Card answer shown. Tap to flip back.' : 'Card question shown. Tap to reveal answer.'}
              onClick={() => setFlipped((v) => !v)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setFlipped((v) => !v);
                }
              }}
              className={`flip-card grid cursor-pointer select-none ${
                flipped ? 'is-flipped' : ''
              }`}
            >
              {/* FRONT FACE */}
              <div
                className={`flip-face col-start-1 row-start-1 editorial-card p-6 sm:p-8 min-h-[270px] sm:min-h-[300px] flex flex-col justify-between gap-5 hover:border-[var(--border-strong)] ${
                  flipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeSessionBadge && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (activeOriginSession) jumpToSession(activeOriginSession);
                        }}
                        className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-strong)] px-2 py-0.5 font-mono-meta text-[10px] font-semibold text-[var(--ink)] cursor-pointer"
                        title="Open source session"
                      >
                        {activeSessionBadge}
                      </button>
                    )}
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
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                      {BOX_LABELS[currentBox]}
                    </span>
                    {activeCard.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCustomStudyCard(activeCard.id);
                        }}
                        className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                        aria-label="Delete custom card"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="py-2 text-center space-y-2 max-w-xl mx-auto">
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

                <div className="flex items-center justify-center gap-1.5 font-mono-meta text-[11px] text-[var(--ink-muted)]">
                  <RotateCcw className="h-3 w-3" />
                  <span>Tap card or press Space to flip</span>
                </div>
              </div>

              {/* BACK FACE */}
              <div
                className={`flip-face flip-face-back col-start-1 row-start-1 editorial-card p-6 sm:p-8 min-h-[270px] sm:min-h-[300px] flex flex-col justify-between gap-5 border-[var(--sage-border)] ${
                  !flipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {activeSessionBadge && (
                      <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-meta text-[10px] font-semibold text-[var(--ink)]">
                        {activeSessionBadge}
                      </span>
                    )}
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--sage-strong)] font-semibold">
                      Answer
                    </span>
                  </div>
                  <span className="font-mono-meta text-[10px] text-[var(--ink-muted)]">
                    Tap card to flip back
                  </span>
                </div>

                <div className="text-center space-y-2.5 max-w-xl mx-auto">
                  <p
                    id="active-flashcard-back"
                    className="font-serif-editorial text-lg sm:text-2xl font-medium text-[var(--ink)] leading-snug"
                  >
                    {activeCard.backAnswer}
                  </p>
                  {activeCard.rootOrRef && (
                    <p className="font-mono-meta text-[11px] text-[var(--accent-strong)]">
                      {activeCard.rootOrRef}
                    </p>
                  )}
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)] prose-editorial mx-auto">
                    {activeCard.backExplanation}
                  </p>
                </div>

                <div
                  className="flex flex-wrap items-center justify-center gap-2 pt-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {activeCard.scriptureRef && (
                    <a
                      href={buildYouVersionRvr60Url(
                        activeCard.scriptureRef.bookId,
                        activeCard.scriptureRef.chapter
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-medium text-[var(--ink)]"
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
            </div>
          </div>

          {/* Tactile Action Controls Below Card */}
          {!flipped ? (
            <div className="flex items-center justify-center gap-3">
              <button
                id="flashcard-reveal-btn"
                type="button"
                onClick={() => setFlipped(true)}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white dark:text-[#111214] transition-opacity hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-strong)' }}
              >
                Flip Card
              </button>
              <button
                type="button"
                onClick={() => {
                  setCursorIndex((c) => c + 1);
                  setFlipped(false);
                }}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              >
                Skip →
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 max-w-lg mx-auto animate-fade-in">
              <button
                id="flashcard-rate-again"
                type="button"
                onClick={() => handleRate('again')}
                className="rounded-xl border px-3 py-2.5 text-center transition-colors cursor-pointer hover:opacity-95"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-strong)]">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Still learning
                </div>
                <div className="font-mono-meta text-[10px] text-[var(--ink-secondary)] mt-0.5">
                  ← · +5 XP
                </div>
              </button>

              <button
                id="flashcard-rate-good"
                type="button"
                onClick={() => handleRate('good')}
                className="rounded-xl border px-3 py-2.5 text-center transition-colors cursor-pointer hover:opacity-95"
                style={{
                  backgroundColor: 'var(--sage-soft)',
                  borderColor: 'var(--sage-border)',
                }}
              >
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sage-strong)]">
                  <Check className="h-3.5 w-3.5" />
                  Know it
                </div>
                <div className="font-mono-meta text-[10px] text-[var(--sage-strong)] mt-0.5">
                  → · +12 XP
                </div>
              </button>

              <button
                id="flashcard-rate-easy"
                type="button"
                onClick={() => handleRate('easy')}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-3 py-2.5 text-center transition-colors cursor-pointer"
              >
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Mastered
                </div>
                <div className="font-mono-meta text-[10px] text-[var(--ink-muted)] mt-0.5">
                  ↑ · +18 XP
                </div>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
