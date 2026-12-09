import { useMemo, useState } from 'react';
import { ArrowRight, MapPin, X } from 'lucide-react';
import { BIBLE_BOOKS } from '../data/books';
import { BIBLICAL_ERAS, ERA_BY_ID } from '../data/eras';
import {
  SCHEDULE_260,
  formatSessionSummaryEs,
  getSessionByNumber,
} from '../data/scheduleEngine';
import { formatIsoShortDate } from '../lib/dateUtils';
import { useApp } from '../context/useApp';

export function RoadmapView() {
  const {
    state,
    nextUncompletedSessionNumber,
    jumpToSession,
    completedSessionsCount,
    completedChaptersCount,
  } = useApp();

  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [selectedSessionNum, setSelectedSessionNum] = useState<number | null>(null);

  const totalSessions = SCHEDULE_260.length; // 260
  const totalChapters = 1189;
  const remainingSessions = Math.max(0, totalSessions - completedSessionsCount);
  const remainingChapters = Math.max(0, totalChapters - completedChaptersCount);
  const rawPct = (completedSessionsCount / totalSessions) * 100;
  const progressPct = Math.round(rawPct);
  const progressLabel =
    completedSessionsCount > 0 && rawPct < 1 ? `${rawPct.toFixed(1)}%` : `${progressPct}%`;

  const currentSession = getSessionByNumber(nextUncompletedSessionNumber);
  const currentEra = ERA_BY_ID[currentSession.eraId];

  const eraGroups = useMemo(() => {
    return BIBLICAL_ERAS.map((era) => {
      const sessions = SCHEDULE_260.filter((s) => s.eraId === era.id);
      const completedInEra = sessions.filter(
        (s) => state.sessions[s.sessionNumber]?.completed
      ).length;
      const matchingCount =
        selectedBookId === 'all'
          ? sessions.length
          : sessions.filter((s) =>
              s.allChapters.some((c) => c.bookId === selectedBookId)
            ).length;

      return {
        era,
        sessions,
        completedInEra,
        matchingCount,
      };
    });
  }, [selectedBookId, state.sessions]);

  const totalMatchingSessions = useMemo(() => {
    if (selectedBookId === 'all') return totalSessions;
    return eraGroups.reduce((sum, g) => sum + g.matchingCount, 0);
  }, [eraGroups, selectedBookId, totalSessions]);

  const selectedSession = selectedSessionNum
    ? getSessionByNumber(selectedSessionNum)
    : null;
  const selectedProg = selectedSessionNum
    ? state.sessions[selectedSessionNum]
    : undefined;
  const selectedDoneDate = selectedProg?.completed
    ? formatIsoShortDate(selectedProg.completedAt)
    : null;

  const handleCircleClick = (sessionNumber: number) => {
    if (selectedSessionNum === sessionNumber) {
      jumpToSession(sessionNumber);
      return;
    }
    setSelectedSessionNum(sessionNumber);
  };

  const scrollToCurrentCircle = () => {
    const el = document.getElementById(`roadmap-session-${nextUncompletedSessionNumber}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setSelectedSessionNum(nextUncompletedSessionNumber);
  };

  return (
    <>
      <div className="space-y-6 pb-20 animate-fade-in">
        {/* Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
              Roadmap
            </h1>

            <button
              id="roadmap-jump-current-btn"
              type="button"
              onClick={() => jumpToSession(nextUncompletedSessionNumber)}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white dark:text-[#111214] shrink-0 cursor-pointer hover:opacity-95"
              style={{ backgroundColor: 'var(--accent-strong)' }}
            >
              Continue S{nextUncompletedSessionNumber}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* At-a-Glance Progress Card: Done · Here · Left */}
          <section
            aria-label="Roadmap progress summary"
            className="editorial-card p-5 space-y-4"
          >
            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between font-mono-meta text-xs">
                <span className="font-semibold text-[var(--ink)]">
                  {progressLabel} complete
                </span>
                <span className="text-[var(--ink-secondary)]">
                  {completedChaptersCount.toLocaleString()} / {totalChapters.toLocaleString()} ch
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(progressPct, completedSessionsCount > 0 ? 1 : 0)}%`,
                    backgroundColor: 'var(--sage)',
                  }}
                />
              </div>
            </div>

            {/* 3 Core Answers: Progress · Where I Am · Remaining */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1">
              <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3">
                <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Done
                </div>
                <div
                  id="roadmap-stat-progressed"
                  className="mt-1 font-serif-editorial text-xl sm:text-2xl font-medium text-[var(--sage-strong)] tabular-nums"
                >
                  {completedSessionsCount}
                  <span className="font-mono-meta text-xs text-[var(--ink-muted)] font-normal">
                    /260
                  </span>
                </div>
                <div className="font-mono-meta text-[10px] text-[var(--ink-muted)]">
                  {completedChaptersCount.toLocaleString()} ch
                </div>
              </div>

              <button
                id="roadmap-stat-where-btn"
                type="button"
                onClick={scrollToCurrentCircle}
                className="text-left rounded-xl bg-[var(--accent-soft)]/60 border border-[var(--accent-border)] p-3 hover:bg-[var(--accent-soft)] transition-colors cursor-pointer min-w-0"
                title={`Current: Session ${nextUncompletedSessionNumber} · Era ${currentEra.number}: ${currentEra.title}`}
              >
                <div className="flex items-center gap-1 font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)]">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span>Here</span>
                </div>
                <div
                  id="roadmap-stat-current"
                  className="mt-1 font-serif-editorial text-xl sm:text-2xl font-medium text-[var(--ink)] tabular-nums"
                >
                  S{nextUncompletedSessionNumber}
                </div>
                <div className="font-mono-meta text-[10px] text-[var(--ink-secondary)] truncate">
                  Era {currentEra.number}
                </div>
              </button>

              <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3">
                <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Left
                </div>
                <div
                  id="roadmap-stat-remaining"
                  className="mt-1 font-serif-editorial text-xl sm:text-2xl font-medium text-[var(--ink)] tabular-nums"
                >
                  {remainingSessions}
                </div>
                <div className="font-mono-meta text-[10px] text-[var(--ink-muted)]">
                  {remainingChapters.toLocaleString()} ch
                </div>
              </div>
            </div>

          {/* Quiet Legend + Book Filter */}
          <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3.5 font-mono-meta text-[11px] text-[var(--ink-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: 'var(--sage)' }}
                />
                Done
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full border-2"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                  }}
                />
                Current
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)]" />
                Remaining
              </span>
            </div>

            <div className="flex items-center gap-2">
              {selectedBookId !== 'all' && (
                <span className="font-mono-meta text-[11px] text-[var(--accent-strong)]">
                  {totalMatchingSessions} sessions
                </span>
              )}
              <select
                id="roadmap-book-select"
                aria-label="Highlight sessions by Bible book"
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs text-[var(--ink)]"
              >
                <option value="all">All 66 books</option>
                <optgroup label="Old Testament">
                  {BIBLE_BOOKS.filter((b) => b.testament === 'OT').map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nameEs}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="New Testament">
                  {BIBLE_BOOKS.filter((b) => b.testament === 'NT').map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nameEs}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>
        </section>
      </header>

      {/* All 260 Session Circles Grouped Cleanly Across 16 Biblical Eras */}
      <section
        aria-label="260 session circles map"
        className="editorial-card divide-y divide-[var(--border)] overflow-hidden"
      >
        {eraGroups.map(({ era, sessions, completedInEra, matchingCount }) => {
          const isCurrentEra = era.id === currentEra.id;
          const isEraDimmed = selectedBookId !== 'all' && matchingCount === 0;

          return (
            <div
              key={era.id}
              className={`p-4 sm:p-5 space-y-3 transition-opacity ${
                isEraDimmed ? 'opacity-35' : 'opacity-100'
              }`}
            >
              {/* Era Header */}
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="font-mono-meta text-[11px] text-[var(--ink-muted)] shrink-0">
                    {String(era.number).padStart(2, '0')}
                  </span>
                  <h2 className="font-serif-editorial text-base sm:text-lg font-medium text-[var(--ink)] truncate">
                    {era.title}
                  </h2>
                  {isCurrentEra && (
                    <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] px-2 py-0.2 font-mono-meta text-[10px] font-semibold text-[var(--accent-strong)] shrink-0">
                      Here
                    </span>
                  )}
                </div>

                <span className="font-mono-meta text-[11px] text-[var(--ink-muted)] shrink-0 tabular-nums">
                  {completedInEra}/{sessions.length}
                </span>
              </div>

              {/* Session Circles (1 Circle per Session) */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {sessions.map((session) => {
                  const prog = state.sessions[session.sessionNumber];
                  const isDone = Boolean(prog?.completed);
                  const isHere = session.sessionNumber === nextUncompletedSessionNumber;
                  const isSelected = selectedSessionNum === session.sessionNumber;
                  const hasNote = Boolean(prog?.reflectionText?.trim());
                  const matchesBook =
                    selectedBookId === 'all' ||
                    session.allChapters.some((c) => c.bookId === selectedBookId);

                  const statusLabel = isDone
                    ? 'Completed'
                    : isHere
                    ? 'Current session'
                    : 'Remaining';

                  return (
                    <button
                      key={session.sessionNumber}
                      id={`roadmap-session-${session.sessionNumber}`}
                      type="button"
                      onClick={() => handleCircleClick(session.sessionNumber)}
                      aria-current={isHere ? 'location' : undefined}
                      aria-pressed={isSelected}
                      aria-label={`Session ${session.sessionNumber}: ${formatSessionSummaryEs(
                        session
                      )} (${statusLabel})`}
                      title={`S${session.sessionNumber} · ${formatSessionSummaryEs(
                        session
                      )} (${statusLabel})`}
                      className={`relative h-8 w-8 rounded-full font-mono-meta text-[10px] sm:text-[11px] flex items-center justify-center transition-all cursor-pointer tabular-nums select-none ${
                        isSelected ? 'scale-110 z-10' : 'hover:scale-105'
                      } ${!matchesBook ? 'opacity-20' : ''}`}
                      style={{
                        backgroundColor: isDone
                          ? 'var(--sage)'
                          : isHere
                          ? 'var(--accent-soft)'
                          : 'var(--bg)',
                        color: isDone
                          ? '#FFFFFF'
                          : isHere
                          ? 'var(--accent-strong)'
                          : 'var(--ink-secondary)',
                        border: isHere
                          ? '2px solid var(--accent)'
                          : isDone
                          ? '1px solid var(--sage)'
                          : selectedBookId !== 'all' && matchesBook
                          ? '1.5px solid var(--accent)'
                          : '1px solid var(--border)',
                        boxShadow: isSelected
                          ? '0 0 0 2.5px var(--ink)'
                          : isHere
                          ? '0 0 0 3px var(--accent-soft)'
                          : 'none',
                        fontWeight: isHere || isDone || isSelected ? 600 : 400,
                      }}
                    >
                      {session.sessionNumber}
                      {hasNote && (
                        <span
                          className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full border border-[var(--surface)]"
                          style={{ backgroundColor: 'var(--accent)' }}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
      </div>

      {/* Viewport-Pinned Session Preview Bar (outside animated wrapper so position:fixed never traps) */}
      {selectedSession && (
        <div className="fixed bottom-[72px] lg:bottom-6 inset-x-3 lg:left-[268px] lg:right-8 z-40 flex justify-center pointer-events-none">
          <div
            id="roadmap-selected-bar"
            className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 flex items-center justify-between gap-3"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-mono-meta text-[11px] whitespace-nowrap overflow-hidden">
                <span className="font-semibold text-[var(--ink)]">
                  S{selectedSession.sessionNumber}/260
                </span>
                <span className="text-[var(--ink-muted)]">· W{selectedSession.weekNumber}</span>
                {selectedProg?.completed ? (
                  <span className="text-[var(--sage-strong)] font-medium">
                    · {selectedDoneDate ? `Done ${selectedDoneDate}` : 'Done'}
                  </span>
                ) : selectedSession.sessionNumber === nextUncompletedSessionNumber ? (
                  <span className="text-[var(--accent-strong)] font-medium">
                    · Current
                  </span>
                ) : null}
              </div>
              <p className="text-xs sm:text-sm font-medium text-[var(--ink)] truncate mt-0.5">
                {formatSessionSummaryEs(selectedSession)}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                id="roadmap-open-selected-btn"
                type="button"
                onClick={() => jumpToSession(selectedSession.sessionNumber)}
                className="inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold text-white cursor-pointer hover:opacity-95"
                style={{ backgroundColor: 'var(--sage)' }}
              >
                Open
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedSessionNum(null)}
                className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                aria-label="Close session preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
