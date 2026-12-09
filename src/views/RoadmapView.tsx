import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Feather,
  Search,
} from 'lucide-react';
import { BIBLE_BOOKS } from '../data/books';
import { BIBLICAL_ERAS } from '../data/eras';
import {
  SCHEDULE_260,
  formatSessionSummaryEn,
  formatSessionSummaryEs,
} from '../data/scheduleEngine';
import { formatIsoShortDate } from '../lib/dateUtils';
import { useApp } from '../context/useApp';

type StatusFilter = 'all' | 'current' | 'completed';

export function RoadmapView() {
  const {
    state,
    activeSessionNumber,
    nextUncompletedSessionNumber,
    jumpToSession,
    completedSessionsCount,
    completedChaptersCount,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const currentEraId = SCHEDULE_260[activeSessionNumber - 1]?.eraId ?? 'era-1';
  const [expandedEras, setExpandedEras] = useState<Record<string, boolean>>({
    [currentEraId]: true,
  });

  const toggleEra = (eraId: string) => {
    setExpandedEras((prev) => ({ ...prev, [eraId]: !prev[eraId] }));
  };

  const filteredByEra = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return BIBLICAL_ERAS.map((era) => {
      const eraSessions = SCHEDULE_260.filter((s) => s.eraId === era.id);
      const completedInEra = eraSessions.filter(
        (s) => state.sessions[s.sessionNumber]?.completed
      ).length;

      const matchingSessions = eraSessions.filter((s) => {
        const isDone = Boolean(state.sessions[s.sessionNumber]?.completed);
        const isCurrent =
          s.sessionNumber === activeSessionNumber ||
          s.sessionNumber === nextUncompletedSessionNumber;

        if (statusFilter === 'completed' && !isDone) return false;
        if (statusFilter === 'current' && !isCurrent && s.eraId !== currentEraId) {
          return false;
        }

        if (selectedBookId !== 'all') {
          const hasBook = s.allChapters.some((c) => c.bookId === selectedBookId);
          if (!hasBook) return false;
        }

        if (q) {
          const haystack = [
            era.title,
            era.subtitle,
            `week ${s.weekNumber}`,
            `session ${s.sessionNumber}`,
            formatSessionSummaryEn(s),
            formatSessionSummaryEs(s),
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      });

      const firstWeek = eraSessions[0]?.weekNumber ?? 1;
      const lastWeek = eraSessions[eraSessions.length - 1]?.weekNumber ?? 52;

      return {
        era,
        totalSessions: eraSessions.length,
        completedInEra,
        firstWeek,
        lastWeek,
        matchingSessions,
      };
    }).filter((entry) => entry.matchingSessions.length > 0);
  }, [
    activeSessionNumber,
    currentEraId,
    nextUncompletedSessionNumber,
    searchQuery,
    selectedBookId,
    state.sessions,
    statusFilter,
  ]);

  const hasActiveFilters =
    statusFilter !== 'all' || selectedBookId !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Minimal Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
              Roadmap
            </h1>
            <p className="font-mono-meta text-xs text-[var(--ink-secondary)] mt-1">
              {completedSessionsCount}/260 sessions · {completedChaptersCount.toLocaleString()}/1,189 chapters · Self-paced
            </p>
          </div>

          <button
            id="roadmap-jump-current-btn"
            type="button"
            onClick={() => jumpToSession(nextUncompletedSessionNumber)}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-strong)' }}
          >
            Session {nextUncompletedSessionNumber}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Slim Filter Row */}
        <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 self-start">
            {(
              [
                { value: 'all', label: 'All' },
                { value: 'current', label: 'Current' },
                { value: 'completed', label: 'Done' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                id={`roadmap-filter-${tab.value}`}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === tab.value
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2 flex-1 sm:max-w-md">
            <div className="relative flex-1">
              <Search className="h-3.5 w-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="roadmap-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search book or era..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-8 pr-3 py-1.5 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
              />
            </div>

            <select
              id="roadmap-book-select"
              aria-label="Filter by Bible book"
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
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
      </header>

      {/* 16 Eras List */}
      {filteredByEra.length === 0 ? (
        <div className="editorial-card p-8 text-center space-y-2">
          <Compass className="h-6 w-6 mx-auto text-[var(--ink-muted)]" />
          <p className="text-sm text-[var(--ink-secondary)]">No matching sessions.</p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setSelectedBookId('all');
              setSearchQuery('');
            }}
            className="rounded-lg border border-[var(--border)] px-3 py-1 text-xs text-[var(--ink)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            Reset
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredByEra.map(
            ({
              era,
              totalSessions,
              completedInEra,
              firstWeek,
              lastWeek,
              matchingSessions,
            }) => {
              const isOpen = hasActiveFilters || Boolean(expandedEras[era.id]);
              const isEraComplete = completedInEra === totalSessions && totalSessions > 0;
              const isEraCurrent = era.id === currentEraId;

              return (
                <article
                  key={era.id}
                  className="editorial-card overflow-hidden"
                  style={{
                    borderColor: isEraCurrent
                      ? 'var(--accent-border)'
                      : isEraComplete
                      ? 'var(--sage-border)'
                      : undefined,
                  }}
                >
                  <button
                    id={`era-toggle-${era.id}`}
                    type="button"
                    onClick={() => toggleEra(era.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left hover:bg-[var(--surface-hover)] transition-colors cursor-pointer flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="font-mono-meta text-xs text-[var(--ink-muted)] w-5 shrink-0">
                        {String(era.number).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-serif-editorial text-lg font-medium text-[var(--ink)] truncate">
                          {era.title}
                        </h2>
                        <p className="font-mono-meta text-[11px] text-[var(--ink-muted)] truncate">
                          W{firstWeek === lastWeek ? firstWeek : `${firstWeek}–${lastWeek}`} · {era.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono-meta text-xs text-[var(--ink-secondary)]">
                        {completedInEra}/{totalSessions}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-[var(--ink-muted)]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[var(--ink-muted)]" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-3 border-t border-[var(--border)] bg-[var(--bg)]/50">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {matchingSessions.map((session) => {
                          const prog = state.sessions[session.sessionNumber];
                          const isDone = Boolean(prog?.completed);
                          const isActive = session.sessionNumber === activeSessionNumber;
                          const hasNote = Boolean(prog?.reflectionText?.trim());
                          const doneDateLabel = isDone ? formatIsoShortDate(prog?.completedAt) : null;

                          return (
                            <button
                              key={session.sessionNumber}
                              id={`roadmap-session-${session.sessionNumber}`}
                              type="button"
                              onClick={() => jumpToSession(session.sessionNumber)}
                              className="group text-left rounded-xl border px-3.5 py-2.5 transition-colors hover:border-[var(--border-strong)] cursor-pointer flex items-center justify-between gap-3"
                              style={{
                                backgroundColor: isDone ? 'var(--sage-soft)' : 'var(--surface)',
                                borderColor: isActive
                                  ? 'var(--accent)'
                                  : isDone
                                  ? 'var(--sage-border)'
                                  : 'var(--border)',
                              }}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 font-mono-meta text-[11px]">
                                  <span className="font-semibold text-[var(--ink)]">
                                    S{session.sessionNumber}
                                  </span>
                                  <span className="text-[var(--ink-muted)]">
                                    W{session.weekNumber}
                                  </span>
                                  {doneDateLabel && (
                                    <span className="text-[var(--sage-strong)]">
                                      · {doneDateLabel}
                                    </span>
                                  )}
                                  {hasNote && (
                                    <Feather className="h-3 w-3 text-[var(--sage-strong)]" />
                                  )}
                                </div>
                                <p className="text-xs sm:text-sm font-medium text-[var(--ink)] mt-0.5 truncate">
                                  {formatSessionSummaryEs(session)}
                                </p>
                              </div>

                              <div className="shrink-0">
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 text-[var(--sage)]" />
                                ) : isActive ? (
                                  <BookOpen className="h-4 w-4 text-[var(--accent)]" />
                                ) : (
                                  <Circle className="h-4 w-4 text-[var(--border-strong)] group-hover:text-[var(--ink-muted)]" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            }
          )}
        </div>
      )}
    </div>
  );
}
