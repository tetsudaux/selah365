import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  Languages,
  RefreshCw,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import type { BiblicalEra, LiteraryGenre } from '../types';
import { BIBLE_BOOKS } from '../data/books';
import { BIBLICAL_ERAS } from '../data/eras';
import { BILINGUAL_MATCH_BANK } from '../data/studyDeck';
import { GENRE_MICRO_TIPS } from '../data/studyGuides';
import { useApp } from '../context/useApp';

type DrillKind = 'match' | 'timeline' | 'detective';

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
  const { recordDrillComplete } = useApp();
  const [activeDrill, setActiveDrill] = useState<DrillKind>('match');

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Drill Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {(
          [
            {
              kind: 'match',
              title: 'Bilingual Bridge Match',
              subtitle: 'Pair Spanish RVR60 terms ↔ English',
              icon: Languages,
            },
            {
              kind: 'timeline',
              title: 'Big Story Sequencer',
              subtitle: 'Order the 16 Biblical Eras',
              icon: ArrowUpDown,
            },
            {
              kind: 'detective',
              title: 'Book & Genre Detective',
              subtitle: 'Identify genres & all 66 books',
              icon: SearchCheck,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeDrill === item.kind;
          return (
            <button
              key={item.kind}
              id={`drill-select-${item.kind}`}
              type="button"
              onClick={() => setActiveDrill(item.kind)}
              className="text-left rounded-2xl border p-4 transition-all cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--surface)' : 'var(--bg-subtle)',
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                boxShadow: active ? 'var(--shadow-card)' : 'none',
              }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-8 w-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--surface)',
                    color: active ? 'var(--accent-strong)' : 'var(--ink-secondary)',
                  }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[var(--ink)]">{item.title}</div>
                  <div className="text-[11px] text-[var(--ink-secondary)]">{item.subtitle}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {activeDrill === 'match' && (
        <BilingualMatchDrill onComplete={() => recordDrillComplete(10)} />
      )}
      {activeDrill === 'timeline' && (
        <BigStorySequencerDrill onComplete={() => recordDrillComplete(10)} />
      )}
      {activeDrill === 'detective' && (
        <BookGenreDetectiveDrill onComplete={() => recordDrillComplete(10)} />
      )}
    </div>
  );
}

/* =========================================================================
   DRILL 1: BILINGUAL BRIDGE MATCH (SPANISH RVR60 <-> ENGLISH)
   ========================================================================= */
function BilingualMatchDrill({ onComplete }: { onComplete: () => void }) {
  const [round, setRound] = useState(1);
  const [selectedEsId, setSelectedEsId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatchHint, setMismatchHint] = useState<string | null>(null);
  const [roundAwarded, setRoundAwarded] = useState(false);

  const pairs = useMemo(() => {
    return seededShuffle(BILINGUAL_MATCH_BANK, round * 7).slice(0, 5);
  }, [round]);

  const rightColumn = useMemo(() => {
    return seededShuffle(pairs, round * 19 + 3);
  }, [pairs, round]);

  const allMatched = matchedIds.length === pairs.length;

  const handlePickEnglish = (enId: string) => {
    if (!selectedEsId || matchedIds.includes(enId)) return;

    if (selectedEsId === enId) {
      const nextMatched = [...matchedIds, enId];
      setMatchedIds(nextMatched);
      setSelectedEsId(null);
      setMismatchHint(null);
      if (nextMatched.length === pairs.length && !roundAwarded) {
        setRoundAwarded(true);
        onComplete();
      }
    } else {
      const chosenEs = pairs.find((p) => p.id === selectedEsId);
      setMismatchHint(
        `Not quite — think about "${chosenEs?.termEs}" (${chosenEs?.root}) and try another English meaning.`
      );
    }
  };

  const handleNextRound = () => {
    setRound((r) => r + 1);
    setSelectedEsId(null);
    setMatchedIds([]);
    setMismatchHint(null);
    setRoundAwarded(false);
  };

  return (
    <div className="editorial-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Bilingual Bridge Match · Round {round}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)]">
            Tap a Spanish RVR60 expression on the left, then tap its modern English meaning on the right.
          </p>
        </div>
        <span className="font-mono-meta text-xs font-semibold text-[var(--sage-strong)]">
          {matchedIds.length} / {pairs.length} paired
        </span>
      </div>

      {mismatchHint && (
        <div
          className="rounded-xl border px-3.5 py-2.5 text-xs animate-fade-in"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent-strong)',
          }}
        >
          {mismatchHint}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Spanish RVR60 */}
        <div className="space-y-2.5">
          <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--sage-strong)]">
            Spanish (RVR60)
          </div>
          {pairs.map((pair, idx) => {
            const matched = matchedIds.includes(pair.id);
            const selected = selectedEsId === pair.id;
            return (
              <button
                key={pair.id}
                id={`match-es-${idx}`}
                type="button"
                disabled={matched}
                onClick={() => {
                  setSelectedEsId(pair.id);
                  setMismatchHint(null);
                }}
                className="w-full text-left rounded-xl border px-4 py-3 transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default"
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
                  <span className="font-serif-editorial italic text-base font-medium text-[var(--ink)]">
                    {pair.termEs}
                  </span>
                  {matched && (
                    <span className="block font-mono-meta text-[10px] text-[var(--sage-strong)] mt-0.5">
                      {pair.root}
                    </span>
                  )}
                </div>
                {matched && <CheckCircle2 className="h-4 w-4 text-[var(--sage)] shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Right: English Meaning */}
        <div className="space-y-2.5">
          <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)]">
            Modern English Meaning
          </div>
          {rightColumn.map((pair, idx) => {
            const matched = matchedIds.includes(pair.id);
            return (
              <button
                key={pair.id}
                id={`match-en-${idx}`}
                type="button"
                disabled={matched || !selectedEsId}
                onClick={() => handlePickEnglish(pair.id)}
                className="w-full text-left rounded-xl border px-4 py-3 text-sm transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default"
                style={{
                  backgroundColor: matched ? 'var(--sage-soft)' : 'var(--bg)',
                  borderColor: matched
                    ? 'var(--sage-border)'
                    : selectedEsId
                    ? 'var(--border-strong)'
                    : 'var(--border)',
                  opacity: !matched && !selectedEsId ? 0.78 : 1,
                }}
              >
                <span className="text-[var(--ink)]">{pair.meaningEn}</span>
                {matched && <CheckCircle2 className="h-4 w-4 text-[var(--sage)] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {allMatched && (
        <div
          id="match-drill-complete-banner"
          className="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in"
          style={{
            backgroundColor: 'var(--sage-soft)',
            borderColor: 'var(--sage-border)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[var(--sage)] shrink-0" />
            <div className="text-sm">
              <strong className="text-[var(--ink)]">Round Complete (+40 Mastery XP)!</strong>{' '}
              <span className="text-[var(--ink-secondary)]">
                You paired all 5 Spanish RVR60 terms accurately.
              </span>
            </div>
          </div>
          <button
            id="match-next-round-btn"
            type="button"
            onClick={handleNextRound}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--sage)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Play Fresh Round
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   DRILL 2: BIG STORY TIMELINE SEQUENCER (ORDER 4 BIBLICAL ERAS)
   ========================================================================= */
function BigStorySequencerDrill({ onComplete }: { onComplete: () => void }) {
  const [round, setRound] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const eraSubset: BiblicalEra[] = useMemo(() => {
    return seededShuffle(BIBLICAL_ERAS, round * 13 + 5).slice(0, 4);
  }, [round]);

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
    <div className="editorial-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Big Story Chronology Challenge · Round {round}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)]">
            Tap these 4 Biblical Eras in order from <strong>earliest (1st)</strong> to{' '}
            <strong>latest (4th)</strong> in Scripture’s storyline.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNewRound}
          className="inline-flex items-center gap-1 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          New 4 Eras
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              className="text-left rounded-2xl border p-4 transition-all cursor-pointer space-y-1.5"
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
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-strong)]">
                  {pos >= 0 ? `Selected #${pos + 1}` : 'Tap to place'}
                </span>
                {checked && (
                  <span className="font-mono-meta text-[11px] font-semibold text-[var(--sage-strong)]">
                    Era {era.number} · {era.timeframe}
                  </span>
                )}
              </div>
              <div className="font-serif-editorial text-lg font-medium text-[var(--ink)]">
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
              Clear selection
            </button>
            <button
              id="timeline-check-btn"
              type="button"
              disabled={selectedOrder.length < 4}
              onClick={handleCheck}
              className="rounded-xl px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-45 cursor-pointer"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              Check Chronological Order
            </button>
          </>
        ) : (
          <div className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-sm text-[var(--ink)]">
                {isPerfect
                  ? 'Exact chronological sequence! (+40 Mastery XP)'
                  : 'Here is the Big Story timeline order:'}
              </strong>
              <button
                type="button"
                onClick={handleNewRound}
                className="rounded-xl px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-strong)' }}
              >
                Next 4 Eras →
              </button>
            </div>
            <ol className="space-y-1 text-xs text-[var(--ink-secondary)]">
              {correctOrder.map((era, i) => (
                <li key={era.id}>
                  <span className="font-mono-meta font-semibold text-[var(--sage-strong)]">
                    {i + 1}. Era {era.number}:
                  </span>{' '}
                  <strong className="text-[var(--ink)]">{era.title}</strong> ({era.subtitle}) —{' '}
                  {era.keyTheme}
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
   DRILL 3: BOOK & GENRE DETECTIVE (SCALES ACROSS ALL 66 BOOKS & 8 GENRES)
   ========================================================================= */
interface DetectiveQuestion {
  prompt: string;
  tag: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function buildDetectiveRound(round: number): DetectiveQuestion[] {
  const genres: LiteraryGenre[] = [
    'Narrative',
    'Law',
    'Poetry',
    'Wisdom',
    'Prophecy',
    'Gospel',
    'Epistle',
    'Apocalyptic',
  ];

  const pickedBooks = seededShuffle(BIBLE_BOOKS, round * 29 + 11).slice(0, 3);
  const pickedGenre = seededShuffle(genres, round * 17 + 3)[0];

  const bookQuestions: DetectiveQuestion[] = pickedBooks.map((book, idx) => {
    const distractors = seededShuffle(
      BIBLE_BOOKS.filter((b) => b.id !== book.id),
      round * 31 + idx * 13
    )
      .slice(0, 3)
      .map((b) => `${b.nameEn} (${b.nameEs})`);
    const correctLabel = `${book.nameEn} (${book.nameEs})`;
    const options = seededShuffle([correctLabel, ...distractors], round * 41 + idx * 7);

    return {
      prompt: `Which book of the Bible matches this summary? “${book.shortSummaryEn}”`,
      tag: `${book.testament === 'OT' ? 'Old Testament' : 'New Testament'} · ${book.genre}`,
      options,
      correctIndex: options.indexOf(correctLabel),
      explanation: `${book.nameEn} (${book.nameEs}, ${book.chapters} chapters) belongs to ${book.movement}.`,
    };
  });

  const genreDistractors = seededShuffle(
    genres.filter((g) => g !== pickedGenre),
    round * 23
  ).slice(0, 3);
  const genreOptions = seededShuffle([pickedGenre, ...genreDistractors], round * 47);

  const genreQuestion: DetectiveQuestion = {
    prompt: `Which biblical literary genre calls for this reading strategy? “${GENRE_MICRO_TIPS[pickedGenre]}”`,
    tag: 'Literary Genre Lens',
    options: genreOptions,
    correctIndex: genreOptions.indexOf(pickedGenre),
    explanation: `That reading posture unlocks Biblical ${pickedGenre} without forcing it into the wrong category.`,
  };

  return [genreQuestion, ...bookQuestions];
}

function BookGenreDetectiveDrill({ onComplete }: { onComplete: () => void }) {
  const [round, setRound] = useState(1);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [awarded, setAwarded] = useState(false);

  const questions = useMemo(() => buildDetectiveRound(round), [round]);
  const allAnswered = Object.keys(answers).length === questions.length;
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
    <div className="editorial-card p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Book &amp; Literary Genre Detective · Round {round}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)]">
            Rapid active recall drawn across all 66 books and 8 biblical genres.
          </p>
        </div>
        {allAnswered && (
          <span
            className="rounded-full px-3 py-1 font-mono-meta text-xs font-semibold border"
            style={{
              backgroundColor: 'var(--sage-soft)',
              color: 'var(--sage-strong)',
              borderColor: 'var(--sage-border)',
            }}
          >
            Score: {score} / {questions.length} (+40 XP)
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
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={handleNextRound}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--sage)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New 4-Question Round
          </button>
        </div>
      )}
    </div>
  );
}
