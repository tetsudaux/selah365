import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  Flame,
  LayoutGrid,
  RefreshCw,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import type { BiblicalEra } from '../types';
import {
  getEraSessionRange,
  getUnlockedDrillsData,
  type CompletedStudyScope,
} from '../lib/completedScope';
import {
  buildMatchPairsForScope,
  buildSprintQuestionsForScope,
  getAvailableMatchTopics,
  seededShuffle,
  type MatchPair,
  type MatchTopic,
  type SprintQuestion,
} from '../lib/reviewGames';
import { useApp } from '../context/useApp';

type GameKind = 'match' | 'sprint' | 'timeline';

const BEST_TIME_STORAGE_KEY = 'selah365_match_best_ms_v1';

function readBestTimeMs(key: string): number | null {
  try {
    const raw = window.localStorage.getItem(BEST_TIME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, number>;
    const val = parsed[key];
    return typeof val === 'number' && val > 0 ? val : null;
  } catch {
    return null;
  }
}

function saveBestTimeMs(key: string, ms: number): void {
  try {
    const raw = window.localStorage.getItem(BEST_TIME_STORAGE_KEY);
    const parsed: Record<string, number> = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    parsed[key] = ms;
    window.localStorage.setItem(BEST_TIME_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function formatDeciSeconds(ms: number): string {
  const totalTenths = Math.floor(ms / 100);
  const secs = Math.floor(totalTenths / 10);
  const tenths = totalTenths % 10;
  return `${secs}.${tenths}s`;
}

interface InteractiveDrillsPanelProps {
  activeScope: CompletedStudyScope;
  fullCompletedScope: CompletedStudyScope;
  selectedSession: number | null;
}

export function InteractiveDrillsPanel({
  activeScope,
  fullCompletedScope,
  selectedSession,
}: InteractiveDrillsPanelProps) {
  const { recordDrillComplete } = useApp();
  const [activeGame, setActiveGame] = useState<GameKind>('match');

  const unlocked = useMemo(
    () => getUnlockedDrillsData(activeScope),
    [activeScope]
  );

  const matchTopics = useMemo(
    () => getAvailableMatchTopics(activeScope),
    [activeScope]
  );

  const sampleSprint = useMemo(
    () => buildSprintQuestionsForScope(activeScope, fullCompletedScope, 1),
    [activeScope, fullCompletedScope]
  );

  const availableGames = useMemo(() => {
    const list: Array<{
      kind: GameKind;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
    }> = [];

    if (matchTopics.length > 0) {
      list.push({ kind: 'match', label: 'Match', icon: LayoutGrid });
    }
    if (sampleSprint.length > 0) {
      list.push({ kind: 'sprint', label: 'Quick Sprint', icon: Zap });
    }
    if (unlocked.canPlayTimeline) {
      list.push({ kind: 'timeline', label: 'Timeline', icon: ArrowUpDown });
    }
    return list;
  }, [matchTopics.length, sampleSprint.length, unlocked.canPlayTimeline]);

  const effectiveGame: GameKind | null = availableGames.some(
    (g) => g.kind === activeGame
  )
    ? activeGame
    : availableGames[0]?.kind ?? null;

  const scopeKey = `${selectedSession ?? 'all'}-${activeScope.completedCount}`;

  if (!effectiveGame) {
    return (
      <div className="editorial-card p-6 text-center space-y-1.5">
        <p className="text-sm font-medium text-[var(--ink)]">
          Complete another session to unlock games
        </p>
        <p className="text-xs text-[var(--ink-secondary)]">
          Games unlock automatically once your completed scope has at least two items to play.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Minimalist Game Mode Switcher */}
      <div className="flex flex-wrap items-center gap-1.5">
        {availableGames.map((item) => {
          const Icon = item.icon;
          const active = effectiveGame === item.kind;
          return (
            <button
              key={item.kind}
              id={`drill-select-${item.kind}`}
              type="button"
              onClick={() => setActiveGame(item.kind)}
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

      {effectiveGame === 'match' && (
        <MatchBoardGame
          key={`match-${scopeKey}`}
          activeScope={activeScope}
          topics={matchTopics}
          onComplete={() => recordDrillComplete(10)}
          onSwitchToSprint={
            sampleSprint.length > 0 ? () => setActiveGame('sprint') : undefined
          }
        />
      )}

      {effectiveGame === 'sprint' && (
        <QuickSprintGame
          key={`sprint-${scopeKey}`}
          activeScope={activeScope}
          fullCompletedScope={fullCompletedScope}
          onComplete={() => recordDrillComplete(10)}
          onSwitchToMatch={
            matchTopics.length > 0 ? () => setActiveGame('match') : undefined
          }
        />
      )}

      {effectiveGame === 'timeline' && (
        <TimelineQuestGame
          key={`timeline-${scopeKey}-${unlocked.eras.length}`}
          pool={unlocked.eras}
          onComplete={() => recordDrillComplete(10)}
        />
      )}
    </div>
  );
}

/* =========================================================================
   GAME 1: QUIZLET-STYLE MATCH BOARD (SCATTERED TILES · TIMER · COMBO)
   ========================================================================= */
interface MatchTile {
  tileId: string;
  pairId: string;
  side: 'left' | 'right';
  sessionNumber: number;
  label: string;
  meta?: string;
}

function MatchBoardGame({
  activeScope,
  topics,
  onComplete,
  onSwitchToSprint,
}: {
  activeScope: CompletedStudyScope;
  topics: Array<{ topic: MatchTopic; label: string; count: number }>;
  onComplete: () => void;
  onSwitchToSprint?: () => void;
}) {
  const [topic, setTopic] = useState<MatchTopic>('mixed');
  const [round, setRound] = useState(1);

  const effectiveTopic: MatchTopic = topics.some((t) => t.topic === topic)
    ? topic
    : topics[0]?.topic ?? 'mixed';

  const pool = useMemo(
    () => buildMatchPairsForScope(activeScope, effectiveTopic),
    [activeScope, effectiveTopic]
  );

  // Up to 6 pairs = 12 scattered tiles (adapts cleanly down to 2, 3, 4, or 5 pairs!)
  const pairCount = Math.min(6, pool.length);

  const activePairs: MatchPair[] = useMemo(
    () => seededShuffle(pool, round * 17 + effectiveTopic.length * 7).slice(0, pairCount),
    [effectiveTopic.length, pairCount, pool, round]
  );

  const tiles: MatchTile[] = useMemo(() => {
    const raw: MatchTile[] = [];
    for (const pair of activePairs) {
      raw.push({
        tileId: `${pair.id}-L`,
        pairId: pair.id,
        side: 'left',
        sessionNumber: pair.sessionNumber,
        label: pair.leftLabel,
        meta: pair.leftMeta,
      });
      raw.push({
        tileId: `${pair.id}-R`,
        pairId: pair.id,
        side: 'right',
        sessionNumber: pair.sessionNumber,
        label: pair.rightLabel,
        meta: pair.rightMeta,
      });
    }
    return seededShuffle(raw, round * 31 + pairCount * 13);
  }, [activePairs, pairCount, round]);

  const bestKey = `${effectiveTopic}-${pairCount}`;

  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [poppingPairId, setPoppingPairId] = useState<string | null>(null);
  const [shakingTileIds, setShakingTileIds] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [lastInsight, setLastInsight] = useState<string | null>(null);
  const [mismatchNote, setMismatchNote] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedMs, setFinishedMs] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [bestMs, setBestMs] = useState<number | null>(() => readBestTimeMs(bestKey));
  const [isNewBest, setIsNewBest] = useState(false);

  const boardCleared = activePairs.length > 0 && matchedPairIds.length === activePairs.length;

  // Smooth tenths-of-second stopwatch while playing; freezes the instant the final pair is matched
  useEffect(() => {
    if (startedAt === null || finishedMs !== null || boardCleared) return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);
    return () => window.clearInterval(id);
  }, [boardCleared, finishedMs, startedAt]);

  const resetBoard = (nextRound: number, nextTopic: MatchTopic = effectiveTopic) => {
    const nextPairCount = Math.min(
      6,
      buildMatchPairsForScope(activeScope, nextTopic).length
    );
    setTopic(nextTopic);
    setRound(nextRound);
    setSelectedTileId(null);
    setMatchedPairIds([]);
    setPoppingPairId(null);
    setShakingTileIds([]);
    setCombo(0);
    setMaxCombo(0);
    setAttempts(0);
    setLastInsight(null);
    setMismatchNote(null);
    setStartedAt(null);
    setFinishedMs(null);
    setElapsedMs(0);
    setIsNewBest(false);
    setBestMs(readBestTimeMs(`${nextTopic}-${nextPairCount}`));
  };

  const handleTapTile = (tile: MatchTile) => {
    if (
      boardCleared ||
      finishedMs !== null ||
      matchedPairIds.includes(tile.pairId) ||
      poppingPairId === tile.pairId ||
      shakingTileIds.length > 0
    ) {
      return;
    }

    const now = Date.now();
    const effectiveStart = startedAt ?? now;
    if (startedAt === null) {
      setStartedAt(now);
    }

    // Deselect same tile
    if (selectedTileId === tile.tileId) {
      setSelectedTileId(null);
      return;
    }

    // First tile pick
    if (!selectedTileId) {
      setSelectedTileId(tile.tileId);
      setMismatchNote(null);
      return;
    }

    const firstTile = tiles.find((t) => t.tileId === selectedTileId);
    if (!firstTile) {
      setSelectedTileId(tile.tileId);
      return;
    }

    // If tapping another tile on the same side, switch selection smoothly (zero penalty!)
    if (firstTile.side === tile.side) {
      setSelectedTileId(tile.tileId);
      setMismatchNote(null);
      return;
    }

    setAttempts((a) => a + 1);

    if (firstTile.pairId === tile.pairId) {
      // MATCH!
      const pair = activePairs.find((p) => p.id === tile.pairId);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      setSelectedTileId(null);
      setMismatchNote(null);
      setPoppingPairId(tile.pairId);
      if (pair) {
        setLastInsight(pair.insight);
      }

      const nextMatched = [...matchedPairIds, tile.pairId];
      const willFinish = nextMatched.length === activePairs.length;

      if (willFinish) {
        const finalMs = Math.max(200, now - effectiveStart);
        setFinishedMs(finalMs);
        setElapsedMs(finalMs);
        const prevBest = readBestTimeMs(bestKey);
        if (prevBest === null || finalMs < prevBest) {
          saveBestTimeMs(bestKey, finalMs);
          setBestMs(finalMs);
          setIsNewBest(true);
        }
        onComplete();
      }

      window.setTimeout(() => {
        setMatchedPairIds(nextMatched);
        setPoppingPairId(null);
      }, 240);
    } else {
      // MISMATCH — calm horizontal wobble, zero harsh penalties
      setCombo(0);
      setSelectedTileId(null);
      setShakingTileIds([firstTile.tileId, tile.tileId]);
      const promptPair = activePairs.find(
        (p) => p.id === (firstTile.side === 'left' ? firstTile.pairId : tile.pairId)
      );
      setMismatchNote(
        promptPair
          ? `Not a pair — look closely at "${promptPair.leftLabel}" (S${promptPair.sessionNumber}).`
          : 'Not quite a pair — try another tile!'
      );
      window.setTimeout(() => {
        setShakingTileIds([]);
      }, 300);
    }
  };

  const accuracyPct =
    attempts > 0 ? Math.round((matchedPairIds.length / attempts) * 100) : 100;

  return (
    <div className="editorial-card p-4 sm:p-6 space-y-4">
      {/* Header: Topic Pills + Calm Game HUD (Timer · Combo · Best) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {topics.map((t) => {
            const active = effectiveTopic === t.topic;
            return (
              <button
                key={t.topic}
                id={`match-topic-${t.topic}`}
                type="button"
                onClick={() => resetBoard(1, t.topic)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--sage-soft)] text-[var(--sage-strong)] border-[var(--sage-border)] font-semibold'
                    : 'bg-[var(--bg)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 font-mono-meta text-xs">
          {combo >= 2 && (
            <span
              key={combo}
              id="match-combo-badge"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-strong)] animate-combo-bump"
            >
              <Flame className="h-3 w-3 text-[var(--accent)]" />
              {combo}x
            </span>
          )}
          <span
            id="match-timer"
            className="inline-flex items-center gap-1 text-[var(--ink)] font-semibold"
          >
            <Timer className="h-3.5 w-3.5 text-[var(--accent)]" />
            {formatDeciSeconds(elapsedMs)}
          </span>
          {bestMs !== null && (
            <span className="text-[11px] text-[var(--ink-muted)]">
              Best {formatDeciSeconds(bestMs)}
            </span>
          )}
          <span className="text-[11px] text-[var(--sage-strong)] font-semibold">
            {matchedPairIds.length}/{activePairs.length}
          </span>
        </div>
      </div>

      {/* Live 1-Line Biblical Insight / Gentle Hint Banner */}
      {mismatchNote ? (
        <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs text-[var(--accent-strong)] animate-fade-in">
          {mismatchNote}
        </div>
      ) : lastInsight ? (
        <div
          id="match-insight-banner"
          className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)] px-3.5 py-2 text-xs text-[var(--sage-strong)] animate-fade-in"
        >
          {lastInsight}
        </div>
      ) : (
        <p className="text-xs text-[var(--ink-secondary)]">
          Tap any two matching tiles to clear the board — prompts carry an amber tag, matches carry a sage tag.
        </p>
      )}

      {/* Board Cleared Victory Celebration OR Scattered Match Grid */}
      {boardCleared ? (
        <div
          id="match-complete-banner"
          className="rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-soft)]/60 p-6 text-center space-y-4 animate-fade-in"
        >
          <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--surface)] border border-[var(--sage-border)] flex items-center justify-center">
            <Trophy className="h-5 w-5 text-[var(--sage-strong)]" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-center gap-2">
              <h3 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
                Board Cleared!
              </h3>
              {isNewBest && (
                <span className="rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] px-2 py-0.5 font-mono-meta text-[10px] font-semibold text-[var(--accent-strong)]">
                  New Best!
                </span>
              )}
            </div>
            <p className="font-mono-meta text-xs text-[var(--sage-strong)]">
              {formatDeciSeconds(elapsedMs)} · {accuracyPct}% accuracy · max {maxCombo}x combo · +40 XP
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              id="match-play-again-btn"
              type="button"
              onClick={() => resetBoard(round + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Play Again
            </button>
            {onSwitchToSprint && (
              <button
                type="button"
                onClick={onSwitchToSprint}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-4 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                Try Quick Sprint
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          id="match-tile-grid"
          className={`grid gap-2.5 ${
            tiles.length >= 6 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'
          }`}
        >
          {tiles.map((tile, idx) => {
            const isMatched = matchedPairIds.includes(tile.pairId);
            const isPopping = poppingPairId === tile.pairId;
            const isSelected = selectedTileId === tile.tileId;
            const isShaking = shakingTileIds.includes(tile.tileId);

            if (isMatched) {
              // Keep grid geometry stable so remaining tiles never jump around
              return (
                <div
                  key={tile.tileId}
                  aria-hidden="true"
                  className="min-h-[96px] sm:min-h-[108px] rounded-xl border border-dashed border-[var(--border)]/45 bg-transparent"
                />
              );
            }

            const isPrompt = tile.side === 'left';

            return (
              <button
                key={tile.tileId}
                id={`match-tile-${idx}`}
                data-pair-id={tile.pairId}
                data-side={tile.side}
                type="button"
                onClick={() => handleTapTile(tile)}
                className={`min-h-[96px] sm:min-h-[108px] text-left rounded-xl border p-3 flex flex-col justify-between gap-2 transition-all cursor-pointer ${
                  isPopping
                    ? 'animate-tile-pop'
                    : isShaking
                    ? 'animate-tile-shake'
                    : isSelected
                    ? '-translate-y-0.5 shadow-sm'
                    : 'hover:border-[var(--border-strong)]'
                }`}
                style={{
                  backgroundColor: isPopping
                    ? 'var(--sage-soft)'
                    : isSelected
                    ? 'var(--accent-soft)'
                    : 'var(--bg)',
                  borderColor: isPopping
                    ? 'var(--sage)'
                    : isShaking
                    ? 'var(--accent)'
                    : isSelected
                    ? 'var(--accent)'
                    : 'var(--border)',
                }}
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <span
                    className="inline-flex items-center rounded-full px-1.5 py-0.5 font-mono-meta text-[10px] font-semibold"
                    style={{
                      backgroundColor: isPrompt ? 'var(--accent-soft)' : 'var(--sage-soft)',
                      color: isPrompt ? 'var(--accent-strong)' : 'var(--sage-strong)',
                    }}
                  >
                    {isPrompt ? `S${tile.sessionNumber}` : 'Match'}
                  </span>
                  {tile.meta && (
                    <span className="font-mono-meta text-[10px] text-[var(--ink-muted)] truncate">
                      {tile.meta}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-[13px] font-medium text-[var(--ink)] leading-snug line-clamp-3">
                  {tile.label}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   GAME 2: QUIZLET-LEARN ADAPTIVE QUICK SPRINT (1 CARD AT A TIME · ZERO EXAM)
   ========================================================================= */
function QuickSprintGame({
  activeScope,
  fullCompletedScope,
  onComplete,
  onSwitchToMatch,
}: {
  activeScope: CompletedStudyScope;
  fullCompletedScope: CompletedStudyScope;
  onComplete: () => void;
  onSwitchToMatch?: () => void;
}) {
  const [round, setRound] = useState(1);

  const initialQuestions = useMemo(
    () => buildSprintQuestionsForScope(activeScope, fullCompletedScope, round),
    [activeScope, fullCompletedScope, round]
  );

  const [queue, setQueue] = useState<SprintQuestion[]>(initialQuestions);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [firstTryMisses, setFirstTryMisses] = useState<string[]>([]);
  const [chosenOpt, setChosenOpt] = useState<number | null>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [roundAwarded, setRoundAwarded] = useState(false);

  const currentQuestion = queue[0] ?? null;
  const totalUnique = initialQuestions.length;
  const isComplete = totalUnique > 0 && queue.length === 0;
  const isAnswered = chosenOpt !== null;
  const isCorrect =
    currentQuestion !== null && chosenOpt === currentQuestion.correctIndex;

  const handleChooseOption = useCallback(
    (optIdx: number) => {
      if (!currentQuestion || chosenOpt !== null) return;
      setChosenOpt(optIdx);

      if (optIdx === currentQuestion.correctIndex) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        setMasteredIds((prev) =>
          prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]
        );
      } else {
        setCombo(0);
        setFirstTryMisses((prev) =>
          prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]
        );
      }
    },
    [chosenOpt, combo, currentQuestion]
  );

  const handleNextCard = useCallback(() => {
    if (!currentQuestion || chosenOpt === null) return;
    const wasCorrect = chosenOpt === currentQuestion.correctIndex;
    const rest = queue.slice(1);
    // Quizlet Learn adaptive loop: missed item returns calmly at the end of the sprint!
    const nextQueue = wasCorrect ? rest : [...rest, currentQuestion];
    setQueue(nextQueue);
    setChosenOpt(null);

    if (nextQueue.length === 0 && !roundAwarded) {
      setRoundAwarded(true);
      onComplete();
    }
  }, [chosenOpt, currentQuestion, onComplete, queue, roundAwarded]);

  // Keyboard ergonomics: 1-4 choose option, Enter/Space advances to next card
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentQuestion) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (!isAnswered) {
        const num = Number(e.key);
        if (num >= 1 && num <= currentQuestion.options.length) {
          e.preventDefault();
          handleChooseOption(num - 1);
        }
      } else if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleNextCard();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, handleChooseOption, handleNextCard, isAnswered]);

  const handleNewSprint = () => {
    const nextRound = round + 1;
    const nextQuestions = buildSprintQuestionsForScope(
      activeScope,
      fullCompletedScope,
      nextRound
    );
    setRound(nextRound);
    setQueue(nextQuestions);
    setMasteredIds([]);
    setFirstTryMisses([]);
    setChosenOpt(null);
    setCombo(0);
    setBestCombo(0);
    setRoundAwarded(false);
  };

  if (isComplete) {
    const firstTryCorrect = Math.max(0, totalUnique - firstTryMisses.length);
    return (
      <div
        id="sprint-complete-banner"
        className="editorial-card p-6 sm:p-8 text-center space-y-4 animate-fade-in"
      >
        <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--sage-soft)] border border-[var(--sage-border)] flex items-center justify-center">
          <Trophy className="h-5 w-5 text-[var(--sage-strong)]" />
        </div>
        <div className="space-y-1">
          <h3 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
            Sprint Mastered!
          </h3>
          <p className="font-mono-meta text-xs text-[var(--sage-strong)]">
            {totalUnique}/{totalUnique} conquered · {firstTryCorrect}/{totalUnique} first try · best {bestCombo}x · +40 XP
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            id="sprint-next-round-btn"
            type="button"
            onClick={handleNewSprint}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--sage)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New Sprint
          </button>
          {onSwitchToMatch && (
            <button
              type="button"
              onClick={onSwitchToMatch}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-4 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              Play Match Board
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const progressPct = Math.round((masteredIds.length / Math.max(1, totalUnique)) * 100);
  const isRetry = firstTryMisses.includes(currentQuestion.id);

  return (
    <div id="sprint-stage" className="editorial-card p-5 sm:p-6 space-y-5 animate-fade-in">
      {/* Top Progress Bar + Session Badge + Combo */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-meta text-[10px] font-semibold text-[var(--ink)]">
              S{currentQuestion.sessionNumber}
            </span>
            <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
              {currentQuestion.tag}
            </span>
            {isRetry && (
              <span className="rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] px-2 py-0.5 font-mono-meta text-[10px] text-[var(--accent-strong)]">
                Try again
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 font-mono-meta text-xs">
            {combo >= 2 && (
              <span
                key={combo}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-strong)] animate-combo-bump"
              >
                <Flame className="h-3 w-3 text-[var(--accent)]" />
                {combo}x
              </span>
            )}
            <span className="text-[var(--ink-muted)]">
              {masteredIds.length}/{totalUnique} mastered
            </span>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: 'var(--sage)' }}
          />
        </div>
      </div>

      {/* Single Focused Prompt */}
      <h3
        id="sprint-prompt"
        className="font-serif-editorial text-xl sm:text-2xl font-medium text-[var(--ink)] leading-snug prose-editorial"
      >
        {currentQuestion.prompt}
      </h3>

      {/* Tactile Answer Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {currentQuestion.options.map((opt, idx) => {
          const isOptCorrect = idx === currentQuestion.correctIndex;
          const isSelected = chosenOpt === idx;

          let borderColor = 'var(--border)';
          let backgroundColor = 'var(--bg)';
          if (isAnswered) {
            if (isOptCorrect) {
              borderColor = 'var(--sage)';
              backgroundColor = 'var(--sage-soft)';
            } else if (isSelected) {
              borderColor = 'var(--accent)';
              backgroundColor = 'var(--accent-soft)';
            }
          }

          return (
            <button
              key={idx}
              id={`sprint-opt-${idx}`}
              type="button"
              disabled={isAnswered}
              onClick={() => handleChooseOption(idx)}
              className="text-left rounded-xl border p-3.5 text-xs sm:text-sm transition-all flex items-start gap-2.5 cursor-pointer disabled:cursor-default hover:border-[var(--border-strong)]"
              style={{ borderColor, backgroundColor }}
            >
              <span className="shrink-0 h-5 w-5 rounded-md border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center font-mono-meta text-[10px] font-semibold text-[var(--ink-muted)] mt-0.5">
                {idx + 1}
              </span>
              <span className="flex-1 text-[var(--ink)] leading-snug">{opt}</span>
              {isAnswered && isOptCorrect && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--sage)] mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Instant Insight + Next Card Action */}
      {isAnswered && (
        <div
          className="rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in"
          style={{
            backgroundColor: isCorrect ? 'var(--sage-soft)' : 'var(--accent-soft)',
            borderColor: isCorrect ? 'var(--sage-border)' : 'var(--accent-border)',
          }}
        >
          <p className="text-xs text-[var(--ink)] prose-editorial">
            <strong
              style={{
                color: isCorrect ? 'var(--sage-strong)' : 'var(--accent-strong)',
              }}
            >
              {isCorrect ? 'Spot on! ' : 'We’ll bring this back once more — '}
            </strong>
            {currentQuestion.insight}
          </p>
          <button
            id="sprint-next-btn"
            type="button"
            onClick={handleNextCard}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white dark:text-[#111214] cursor-pointer"
            style={{
              backgroundColor: isCorrect ? 'var(--sage)' : 'var(--accent-strong)',
            }}
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   GAME 3: TIMELINE QUEST (CHRONOLOGICAL ERA SLOT PUZZLE)
   ========================================================================= */
function TimelineQuestGame({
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
            Timeline Quest · Round {round}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            Snap these {eraSubset.length} completed eras into order from earliest to latest.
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

      {/* Visual Numbered Puzzle Slots */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {Array.from({ length: eraSubset.length }, (_, slotIdx) => {
          const placedId = selectedOrder[slotIdx];
          const placedEra = placedId
            ? eraSubset.find((e) => e.id === placedId)
            : undefined;
          const isSlotRight = checked && placedId === correctOrder[slotIdx]?.id;

          return (
            <button
              key={slotIdx}
              type="button"
              disabled={!placedEra || checked}
              onClick={() => placedEra && handleToggleEra(placedEra.id)}
              className="rounded-xl border border-dashed px-3 py-2 text-left transition-all cursor-pointer disabled:cursor-default"
              style={{
                borderStyle: placedEra ? 'solid' : 'dashed',
                backgroundColor: checked
                  ? isSlotRight
                    ? 'var(--sage-soft)'
                    : 'var(--accent-soft)'
                  : placedEra
                  ? 'var(--accent-soft)'
                  : 'var(--bg)',
                borderColor: checked
                  ? isSlotRight
                    ? 'var(--sage)'
                    : 'var(--accent)'
                  : placedEra
                  ? 'var(--accent-border)'
                  : 'var(--border)',
              }}
            >
              <div className="font-mono-meta text-[10px] font-semibold text-[var(--ink-muted)]">
                #{slotIdx + 1}
              </div>
              <div className="text-xs font-medium text-[var(--ink)] truncate mt-0.5">
                {placedEra ? placedEra.title : 'Empty slot'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Era Puzzle Tiles (with explicit Session Range badges) */}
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
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink)]">
                    {getEraSessionRange(era.id)}
                  </span>
                  <span className="font-semibold text-[var(--accent-strong)]">
                    {pos >= 0 ? `Placed #${pos + 1}` : 'Tap to place'}
                  </span>
                </span>
                {checked && (
                  <span className="text-[var(--sage-strong)] font-semibold">
                    Era {era.number}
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
              Check Timeline
            </button>
          </>
        ) : (
          <div className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--ink)]">
                {isPerfect && <Sparkles className="h-4 w-4 text-[var(--sage)]" />}
                {isPerfect ? 'Exact order (+40 XP)' : 'Chronological order:'}
              </strong>
              <button
                type="button"
                onClick={handleNewRound}
                className="rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white dark:text-[#111214] cursor-pointer"
                style={{ backgroundColor: 'var(--accent-strong)' }}
              >
                {pool.length > eraSubset.length ? 'Next Round →' : 'Play Again'}
              </button>
            </div>
            <ol className="space-y-1 text-xs text-[var(--ink-secondary)]">
              {correctOrder.map((era, i) => (
                <li key={era.id}>
                  <span className="font-mono-meta font-semibold text-[var(--sage-strong)]">
                    {i + 1}. Era {era.number} ({getEraSessionRange(era.id)}):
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
