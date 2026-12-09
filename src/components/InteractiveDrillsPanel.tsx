import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  GitCompareArrows,
  RefreshCw,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import type { BibleBook, BiblicalEra, LiteraryGenre, OtNtConnection } from '../types';
import { GENRE_ESSENTIALS, type BiblicalConceptEntry } from '../data/biblicalStudyBank';
import { getUnlockedDrillsData } from '../lib/completedScope';
import { useApp } from '../context/useApp';

type DrillKind = 'otnt' | 'concepts' | 'timeline' | 'detective';

/** Deterministic pseudo-random shuffle seeded by round number (pure & React-19 safe) */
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

export function InteractiveDrillsPanel() {
  const { completedScope, recordDrillComplete } = useApp();
  const [activeDrill, setActiveDrill] = useState<DrillKind>('otnt');

  const unlocked = useMemo(
    () => getUnlockedDrillsData(completedScope),
    [completedScope]
  );

  // ONLY surface drills that have enough completed-session items to play
  const availableDrills = useMemo(() => {
    const list: Array<{
      kind: DrillKind;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
    }> = [];

    if (unlocked.canPlayOtNt) {
      list.push({ kind: 'otnt', label: 'OT ↔ NT', icon: GitCompareArrows });
    }
    if (unlocked.canPlayConcepts) {
      list.push({ kind: 'concepts', label: 'Concepts', icon: BookOpen });
    }
    if (unlocked.canPlayBooksGenres) {
      list.push({ kind: 'detective', label: 'Books & Genres', icon: SearchCheck });
    }
    if (unlocked.canPlayTimeline) {
      list.push({ kind: 'timeline', label: 'Timeline', icon: ArrowUpDown });
    }
    return list;
  }, [
    unlocked.canPlayBooksGenres,
    unlocked.canPlayConcepts,
    unlocked.canPlayOtNt,
    unlocked.canPlayTimeline,
  ]);

  const effectiveDrill: DrillKind | null = availableDrills.some(
    (d) => d.kind === activeDrill
  )
    ? activeDrill
    : availableDrills[0]?.kind ?? null;

  if (!effectiveDrill) {
    return (
      <div className="editorial-card p-6 text-center space-y-1.5">
        <p className="text-sm font-medium text-[var(--ink)]">
          Complete another session to unlock drills
        </p>
        <p className="text-xs text-[var(--ink-secondary)]">
          Interactive drills appear automatically once completed sessions cover at least two items to compare.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Minimalist Pill Selector (ONLY unlocked completed-session drills) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {availableDrills.map((item) => {
          const Icon = item.icon;
          const active = effectiveDrill === item.kind;
          return (
            <button
              key={item.kind}
              id={`drill-select-${item.kind}`}
              type="button"
              onClick={() => setActiveDrill(item.kind)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)] font-semibold'
                  : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {effectiveDrill === 'otnt' && (
        <OtNtTypologyDrill
          key={`otnt-${unlocked.otNtConnections.length}`}
          pool={unlocked.otNtConnections}
          onComplete={() => recordDrillComplete(10)}
        />
      )}
      {effectiveDrill === 'concepts' && (
        <BiblicalConceptsDrill
          key={`concepts-${unlocked.concepts.length}`}
          pool={unlocked.concepts}
          onComplete={() => recordDrillComplete(10)}
        />
      )}
      {effectiveDrill === 'detective' && (
        <BookGenreDetectiveDrill
          key={`detective-${unlocked.books.length}-${unlocked.genres.length}`}
          books={unlocked.books}
          genres={unlocked.genres}
          onComplete={() => recordDrillComplete(10)}
        />
      )}
      {effectiveDrill === 'timeline' && (
        <BigStorySequencerDrill
          key={`timeline-${unlocked.eras.length}`}
          pool={unlocked.eras}
          onComplete={() => recordDrillComplete(10)}
        />
      )}
    </div>
  );
}

/* =========================================================================
   DRILL 1: OLD TESTAMENT ↔ NEW TESTAMENT TYPOLOGY & FULFILLMENT
   ========================================================================= */
function OtNtTypologyDrill({
  pool,
  onComplete,
}: {
  pool: OtNtConnection[];
  onComplete: () => void;
}) {
  const [round, setRound] = useState(1);
  const [selectedOtId, setSelectedOtId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [lastInsight, setLastInsight] = useState<string | null>(null);
  const [mismatchHint, setMismatchHint] = useState<string | null>(null);
  const [roundAwarded, setRoundAwarded] = useState(false);

  const pairCount = Math.min(4, pool.length);

  const pairs = useMemo(() => {
    return seededShuffle(pool, round * 11 + 3).slice(0, pairCount);
  }, [pairCount, pool, round]);

  const rightColumn = useMemo(() => {
    return seededShuffle(pairs, round * 23 + 7);
  }, [pairs, round]);

  const allMatched = matchedIds.length === pairs.length && pairs.length > 0;

  const handlePickNt = (ntId: string) => {
    if (!selectedOtId || matchedIds.includes(ntId)) return;

    if (selectedOtId === ntId) {
      const matched = pairs.find((p) => p.id === ntId);
      const nextMatched = [...matchedIds, ntId];
      setMatchedIds(nextMatched);
      setSelectedOtId(null);
      setMismatchHint(null);
      if (matched) {
        setLastInsight(`${matched.otRefEs} → ${matched.ntRefEs}: ${matched.explanation}`);
      }
      if (nextMatched.length === pairs.length && !roundAwarded) {
        setRoundAwarded(true);
        onComplete();
      }
    } else {
      const chosen = pairs.find((p) => p.id === selectedOtId);
      setMismatchHint(
        `Hint: "${chosen?.otTitle}" (${chosen?.otRefEs}) connects through the theme of ${chosen?.theme}.`
      );
    }
  };

  const handleNextRound = () => {
    setRound((r) => r + 1);
    setSelectedOtId(null);
    setMatchedIds([]);
    setLastInsight(null);
    setMismatchHint(null);
    setRoundAwarded(false);
  };

  return (
    <div className="editorial-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            OT ↔ NT Connections · Round {round}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            Pair each Old Testament promise or pattern from your completed sessions with its New Testament fulfillment.
          </p>
        </div>
        <span className="font-mono-meta text-xs text-[var(--sage-strong)] font-semibold">
          {matchedIds.length}/{pairs.length}
        </span>
      </div>

      {mismatchHint && (
        <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs text-[var(--accent-strong)] animate-fade-in">
          {mismatchHint}
        </div>
      )}

      {lastInsight && !mismatchHint && (
        <div className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)] px-3.5 py-2.5 text-xs text-[var(--sage-strong)] animate-fade-in">
          {lastInsight}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="space-y-2">
          <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)]">
            Old Testament
          </div>
          {pairs.map((pair, idx) => {
            const matched = matchedIds.includes(pair.id);
            const selected = selectedOtId === pair.id;
            return (
              <button
                key={pair.id}
                id={`otnt-ot-${idx}`}
                type="button"
                disabled={matched}
                onClick={() => {
                  setSelectedOtId(pair.id);
                  setMismatchHint(null);
                }}
                className="w-full text-left rounded-xl border px-3.5 py-3 transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default"
                style={{
                  backgroundColor: matched
                    ? 'var(--sage-soft)'
                    : selected
                    ? 'var(--accent-soft)'
                    : 'var(--bg)',
                  borderColor: matched
                    ? 'var(--sage-border)'
                    : selected
                    ? 'var(--accent)'
                    : 'var(--border)',
                }}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--ink)]">{pair.otTitle}</div>
                  <div className="font-mono-meta text-[11px] text-[var(--ink-muted)] mt-0.5">
                    {pair.otRefEs}
                  </div>
                </div>
                {matched && <CheckCircle2 className="h-4 w-4 text-[var(--sage)] shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--sage-strong)]">
            New Testament Fulfillment
          </div>
          {rightColumn.map((pair, idx) => {
            const matched = matchedIds.includes(pair.id);
            return (
              <button
                key={pair.id}
                id={`otnt-nt-${idx}`}
                type="button"
                disabled={matched || !selectedOtId}
                onClick={() => handlePickNt(pair.id)}
                className="w-full text-left rounded-xl border px-3.5 py-3 transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default"
                style={{
                  backgroundColor: matched ? 'var(--sage-soft)' : 'var(--bg)',
                  borderColor: matched
                    ? 'var(--sage-border)'
                    : selectedOtId
                    ? 'var(--border-strong)'
                    : 'var(--border)',
                  opacity: !matched && !selectedOtId ? 0.72 : 1,
                }}
              >
                <div className="min-w-0">
                  <div className="text-sm text-[var(--ink)]">{pair.ntTitle}</div>
                  <div className="font-mono-meta text-[11px] text-[var(--ink-muted)] mt-0.5">
                    {pair.ntRefEs}
                  </div>
                </div>
                {matched && <CheckCircle2 className="h-4 w-4 text-[var(--sage)] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {allMatched && (
        <div
          id="otnt-drill-complete-banner"
          className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)] p-3.5 flex flex-wrap items-center justify-between gap-3 animate-fade-in"
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--sage-strong)]">
            <Sparkles className="h-4 w-4" />
            All {pairs.length} connections paired (+40 XP)
          </span>
          <button
            id="otnt-next-round-btn"
            type="button"
            onClick={handleNextRound}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--sage)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {pool.length > pairs.length ? 'Next Round' : 'Practice Again'}
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   DRILL 2: BIBLICAL CONCEPTS (HEBREW / GREEK THEOLOGICAL MEANING)
   ========================================================================= */
function BiblicalConceptsDrill({
  pool,
  onComplete,
}: {
  pool: BiblicalConceptEntry[];
  onComplete: () => void;
}) {
  const [round, setRound] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatchHint, setMismatchHint] = useState<string | null>(null);
  const [roundAwarded, setRoundAwarded] = useState(false);

  const pairCount = Math.min(4, pool.length);

  const pairs = useMemo(() => {
    return seededShuffle(pool, round * 7 + 1).slice(0, pairCount);
  }, [pairCount, pool, round]);

  const rightColumn = useMemo(() => {
    return seededShuffle(pairs, round * 19 + 5);
  }, [pairs, round]);

  const allMatched = matchedIds.length === pairs.length && pairs.length > 0;

  const handlePickMeaning = (id: string) => {
    if (!selectedId || matchedIds.includes(id)) return;

    if (selectedId === id) {
      const nextMatched = [...matchedIds, id];
      setMatchedIds(nextMatched);
      setSelectedId(null);
      setMismatchHint(null);
      if (nextMatched.length === pairs.length && !roundAwarded) {
        setRoundAwarded(true);
        onComplete();
      }
    } else {
      const chosen = pairs.find((p) => p.id === selectedId);
      setMismatchHint(
        `Look closer at ${chosen?.conceptLabel} (${chosen?.rootAndRef}).`
      );
    }
  };

  const handleNextRound = () => {
    setRound((r) => r + 1);
    setSelectedId(null);
    setMatchedIds([]);
    setMismatchHint(null);
    setRoundAwarded(false);
  };

  return (
    <div className="editorial-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Biblical Concepts · Round {round}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            Match each Hebrew or Greek concept from your completed sessions to its theological meaning.
          </p>
        </div>
        <span className="font-mono-meta text-xs font-semibold text-[var(--sage-strong)]">
          {matchedIds.length}/{pairs.length}
        </span>
      </div>

      {mismatchHint && (
        <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs text-[var(--accent-strong)] animate-fade-in">
          {mismatchHint}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="space-y-2">
          <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--sage-strong)]">
            Biblical Concept
          </div>
          {pairs.map((pair, idx) => {
            const matched = matchedIds.includes(pair.id);
            const selected = selectedId === pair.id;
            return (
              <button
                key={pair.id}
                id={`concept-left-${idx}`}
                type="button"
                disabled={matched}
                onClick={() => {
                  setSelectedId(pair.id);
                  setMismatchHint(null);
                }}
                className="w-full text-left rounded-xl border px-3.5 py-3 transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default"
                style={{
                  backgroundColor: matched
                    ? 'var(--sage-soft)'
                    : selected
                    ? 'var(--accent-soft)'
                    : 'var(--bg)',
                  borderColor: matched
                    ? 'var(--sage-border)'
                    : selected
                    ? 'var(--accent)'
                    : 'var(--border)',
                }}
              >
                <div>
                  <span className="font-serif-editorial text-base font-medium text-[var(--ink)]">
                    {pair.conceptLabel}
                  </span>
                  <span className="block font-mono-meta text-[10px] text-[var(--ink-muted)] mt-0.5">
                    {pair.scriptureRef.labelEs}
                  </span>
                </div>
                {matched && <CheckCircle2 className="h-4 w-4 text-[var(--sage)] shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)]">
            Theological Meaning
          </div>
          {rightColumn.map((pair, idx) => {
            const matched = matchedIds.includes(pair.id);
            return (
              <button
                key={pair.id}
                id={`concept-right-${idx}`}
                type="button"
                disabled={matched || !selectedId}
                onClick={() => handlePickMeaning(pair.id)}
                className="w-full text-left rounded-xl border px-3.5 py-3 text-sm transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default"
                style={{
                  backgroundColor: matched ? 'var(--sage-soft)' : 'var(--bg)',
                  borderColor: matched
                    ? 'var(--sage-border)'
                    : selectedId
                    ? 'var(--border-strong)'
                    : 'var(--border)',
                  opacity: !matched && !selectedId ? 0.72 : 1,
                }}
              >
                <span className="text-[var(--ink)]">{pair.biblicalMeaning}</span>
                {matched && <CheckCircle2 className="h-4 w-4 text-[var(--sage)] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {allMatched && (
        <div
          id="concepts-drill-complete-banner"
          className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)] p-3.5 flex flex-wrap items-center justify-between gap-3 animate-fade-in"
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--sage-strong)]">
            <Sparkles className="h-4 w-4" />
            All {pairs.length} biblical concepts mastered (+40 XP)
          </span>
          <button
            id="concepts-next-round-btn"
            type="button"
            onClick={handleNextRound}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--sage)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {pool.length > pairs.length ? 'Next Round' : 'Practice Again'}
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   DRILL 3: BIG STORY TIMELINE SEQUENCER (COMPLETED BIBLICAL ERAS ONLY)
   ========================================================================= */
function BigStorySequencerDrill({
  pool,
  onComplete,
}: {
  pool: BiblicalEra[];
  onComplete: () => void;
}) {
  const [round, setRound] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const eraCount = Math.min(4, pool.length);

  const eraSubset: BiblicalEra[] = useMemo(() => {
    return seededShuffle(pool, round * 13 + 5).slice(0, eraCount);
  }, [eraCount, pool, round]);

  const correctOrder = useMemo(() => {
    return [...eraSubset].sort((a, b) => a.number - b.number);
  }, [eraSubset]);

  const isPerfect =
    checked &&
    selectedOrder.length === correctOrder.length &&
    selectedOrder.every((id, idx) => id === correctOrder[idx].id);

  const handleToggleEra = (eraId: string) => {
    if (checked) return;
    setSelectedOrder((prev) =>
      prev.includes(eraId) ? prev.filter((id) => id !== eraId) : [...prev, eraId]
    );
  };

  const handleCheck = () => {
    setChecked(true);
    const perfect = selectedOrder.every((id, idx) => id === correctOrder[idx].id);
    if (perfect) {
      onComplete();
    }
  };

  const handleNewRound = () => {
    setRound((r) => r + 1);
    setSelectedOrder([]);
    setChecked(false);
  };

  return (
    <div className="editorial-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Biblical Timeline · Round {round}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            Tap these {eraSubset.length} eras from your completed sessions in chronological order.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNewRound}
          className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Shuffle
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {eraSubset.map((era, idx) => {
          const pos = selectedOrder.indexOf(era.id);
          const correctPos = correctOrder.findIndex((e) => e.id === era.id);
          const isSlotCorrect = checked && pos === correctPos;

          return (
            <button
              key={era.id}
              id={`timeline-era-btn-${idx}`}
              type="button"
              onClick={() => handleToggleEra(era.id)}
              className="text-left rounded-xl border p-3.5 transition-all cursor-pointer space-y-1"
              style={{
                backgroundColor: checked
                  ? isSlotCorrect
                    ? 'var(--sage-soft)'
                    : 'var(--accent-soft)'
                  : pos >= 0
                  ? 'var(--accent-soft)'
                  : 'var(--bg)',
                borderColor: checked
                  ? isSlotCorrect
                    ? 'var(--sage)'
                    : 'var(--accent)'
                  : pos >= 0
                  ? 'var(--accent)'
                  : 'var(--border)',
              }}
            >
              <div className="flex items-center justify-between gap-2 font-mono-meta text-[11px]">
                <span className="font-semibold text-[var(--accent-strong)]">
                  {pos >= 0 ? `#${pos + 1}` : 'Tap to place'}
                </span>
                {checked && (
                  <span className="text-[var(--sage-strong)] font-semibold">
                    Era {era.number} · {era.timeframe}
                  </span>
                )}
              </div>
              <div className="font-serif-editorial text-base font-medium text-[var(--ink)]">
                {era.title}
              </div>
              <div className="text-xs text-[var(--ink-secondary)]">{era.subtitle}</div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {!checked ? (
          <>
            <button
              type="button"
              disabled={selectedOrder.length === 0}
              onClick={() => setSelectedOrder([])}
              className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-40 cursor-pointer"
            >
              Clear
            </button>
            <button
              id="timeline-check-btn"
              type="button"
              disabled={selectedOrder.length < eraSubset.length}
              onClick={handleCheck}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-45 cursor-pointer"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              Check Order
            </button>
          </>
        ) : (
          <div className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-xs sm:text-sm text-[var(--ink)]">
                {isPerfect ? 'Exact order (+40 XP)' : 'Chronological order:'}
              </strong>
              <button
                type="button"
                onClick={handleNewRound}
                className="rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white dark:text-[#111214] cursor-pointer"
                style={{ backgroundColor: 'var(--accent-strong)' }}
              >
                {pool.length > eraSubset.length ? 'Next Round →' : 'Practice Again'}
              </button>
            </div>
            <ol className="space-y-1 text-xs text-[var(--ink-secondary)]">
              {correctOrder.map((era, i) => (
                <li key={era.id}>
                  <span className="font-mono-meta font-semibold text-[var(--sage-strong)]">
                    {i + 1}. Era {era.number}:
                  </span>{' '}
                  <strong className="text-[var(--ink)]">{era.title}</strong> — {era.keyTheme}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   DRILL 4: STUDIED BOOKS & HERMENEUTICS DETECTIVE (COMPLETED SESSIONS ONLY)
   ========================================================================= */
interface DetectiveQuestion {
  prompt: string;
  tag: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function buildDetectiveRound(
  books: BibleBook[],
  genres: LiteraryGenre[],
  round: number
): DetectiveQuestion[] {
  const questions: DetectiveQuestion[] = [];

  if (genres.length >= 2) {
    const pickedGenre = seededShuffle(genres, round * 17 + 3)[0];
    const genreDistractors = seededShuffle(
      genres.filter((g) => g !== pickedGenre),
      round * 23
    ).slice(0, Math.min(3, genres.length - 1));
    const genreOptions = seededShuffle([pickedGenre, ...genreDistractors], round * 47);

    questions.push({
      prompt: `Which literary genre calls for this reading approach? “${GENRE_ESSENTIALS[pickedGenre].coreRule}”`,
      tag: 'Biblical Hermeneutics',
      options: genreOptions,
      correctIndex: genreOptions.indexOf(pickedGenre),
      explanation: `Watch out: ${GENRE_ESSENTIALS[pickedGenre].keyPitfall}`,
    });
  }

  if (books.length >= 2) {
    const pickedBooks = seededShuffle(books, round * 29 + 11).slice(
      0,
      Math.min(3, books.length)
    );

    for (let idx = 0; idx < pickedBooks.length; idx++) {
      const book = pickedBooks[idx];
      const distractors = seededShuffle(
        books.filter((b) => b.id !== book.id),
        round * 31 + idx * 13
      )
        .slice(0, Math.min(3, books.length - 1))
        .map((b) => `${b.nameEs} (${b.nameEn})`);
      const correctLabel = `${book.nameEs} (${book.nameEn})`;
      const options = seededShuffle([correctLabel, ...distractors], round * 41 + idx * 7);

      questions.push({
        prompt: `Which Bible book matches this message? “${book.shortSummaryEn}”`,
        tag: `${book.testament === 'OT' ? 'Old Testament' : 'New Testament'} · ${book.genre}`,
        options,
        correctIndex: options.indexOf(correctLabel),
        explanation: `${book.nameEs} (${book.chapters} chapters · ${book.movement}) — ${book.authorTraditionEn}.`,
      });
    }
  }

  return questions;
}

function BookGenreDetectiveDrill({
  books,
  genres,
  onComplete,
}: {
  books: BibleBook[];
  genres: LiteraryGenre[];
  onComplete: () => void;
}) {
  const [round, setRound] = useState(1);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [awarded, setAwarded] = useState(false);

  const questions = useMemo(
    () => buildDetectiveRound(books, genres, round),
    [books, genres, round]
  );
  const allAnswered =
    questions.length > 0 && Object.keys(answers).length === questions.length;
  const score = questions.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );

  const handleAnswer = (qIdx: number, optIdx: number) => {
    const next = { ...answers, [qIdx]: optIdx };
    setAnswers(next);
    if (Object.keys(next).length === questions.length && !awarded) {
      setAwarded(true);
      onComplete();
    }
  };

  const handleNextRound = () => {
    setRound((r) => r + 1);
    setAnswers({});
    setAwarded(false);
  };

  return (
    <div className="editorial-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Books &amp; Genres · Round {round}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            Recall books and reading strategies from your completed sessions.
          </p>
        </div>
        {allAnswered && (
          <span className="font-mono-meta text-xs font-semibold text-[var(--sage-strong)]">
            {score}/{questions.length} (+40 XP)
          </span>
        )}
      </div>

      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const chosen = answers[qIdx];
          const isAnswered = chosen !== undefined;
          return (
            <div
              key={qIdx}
              className="space-y-2.5 pt-4 first:pt-0 border-t first:border-t-0 border-[var(--border)]"
            >
              <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)]">
                Q{qIdx + 1} · {q.tag}
              </div>
              <p className="text-sm font-medium text-[var(--ink)] prose-editorial">
                {q.prompt}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = optIdx === q.correctIndex;
                  const isSelected = chosen === optIdx;
                  let borderColor = 'var(--border)';
                  let backgroundColor = 'var(--bg)';
                  if (isAnswered) {
                    if (isCorrect) {
                      borderColor = 'var(--sage)';
                      backgroundColor = 'var(--sage-soft)';
                    } else if (isSelected) {
                      borderColor = 'var(--accent)';
                      backgroundColor = 'var(--accent-soft)';
                    }
                  }
                  return (
                    <button
                      key={optIdx}
                      id={`detective-q${qIdx}-opt${optIdx}`}
                      type="button"
                      onClick={() => handleAnswer(qIdx, optIdx)}
                      className="text-left rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer hover:border-[var(--border-strong)]"
                      style={{ borderColor, backgroundColor }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {isAnswered && (
                <p className="text-xs text-[var(--ink-secondary)] animate-fade-in">
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {allAnswered && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleNextRound}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--sage)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Next Round
          </button>
        </div>
      )}
    </div>
  );
}
