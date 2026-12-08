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
  ShieldCheck,
} from 'lucide-react';
import { BIBLE_BOOKS } from '../data/books';
import { BIBLICAL_ERAS } from '../data/eras';
import {
  SCHEDULE_260,
  SCHEDULE_INTEGRITY,
  formatSessionSummaryEn,
  formatSessionSummaryEs,
} from '../data/scheduleEngine';
import { formatShortDate, getProjectedDateForSession } from '../lib/dateUtils';
import { useApp } from '../context/useApp';
import { LanguagePill } from '../components/LanguagePill';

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

  // Determine the era containing the user's current active session
  const currentEraId = SCHEDULE_260[activeSessionNumber - 1]?.eraId ?? 'era-1';
  const [expandedEras, setExpandedEras] = useState<Record<string, boolean>>({
    [currentEraId]: true,
    'era-1': true,
    'era-2': true,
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
            era.movement,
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
      {/* Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
              16 Biblical Eras · 52 Weeks
            </span>
            <LanguagePill lang="en" label="Big Story Map" />
          </div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-meta text-[11px] border"
            style={{
              backgroundColor: 'var(--sage-soft)',
              color: 'var(--sage-strong)',
              borderColor: 'var(--sage-border)',
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {SCHEDULE_INTEGRITY.totalBooksCovered} Books ·{' '}
            {SCHEDULE_INTEGRITY.uniqueChaptersScheduled.toLocaleString()} Unique Chapters
          </span>
        </div>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
          The 1-Year Big Story Roadmap
        </h1>
        <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] prose-editorial">
          Walk through the Old Testament in coherent chronological-literary movements while reading
          one New Testament chapter every session and praying through all 150 Psalms.
        </p>

        {/* Compact Progress Strip */}
        <div className="editorial-card p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-[var(--ink)]">Year Journey Progress</span>
              <span className="font-mono-meta text-[var(--ink-secondary)]">
                {completedSessionsCount}/260 Sessions · {completedChaptersCount.toLocaleString()}/1,189 Chapters
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.round((completedChaptersCount / 1189) * 100)}%`,
                  backgroundColor: 'var(--sage)',
                }}
              />
            </div>
          </div>

          <button
            id="roadmap-jump-current-btn"
            type="button"
            onClick={() => jumpToSession(nextUncompletedSessionNumber)}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-strong)' }}
          >
            Continue Session {nextUncompletedSessionNumber}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Filters Toolbar */}
      <section
        aria-label="Roadmap Filters"
        className="editorial-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between"
      >
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1 self-start">
          {(
            [
              { value: 'all', label: 'All Eras' },
              { value: 'current', label: 'Current' },
              { value: 'completed', label: 'Completed' },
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

        <div className="flex flex-col sm:flex-row gap-2.5 flex-1 md:max-w-lg">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="roadmap-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search era, week, or chapter..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          <select
            id="roadmap-book-select"
            aria-label="Filter by Bible book"
            value={selectedBookId}
            onChange={(e) => setSelectedBookId(e.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-medium text-[var(--ink)]"
          >
            <option value="all">All 66 Books</option>
            <optgroup label="Old Testament (39)">
              {BIBLE_BOOKS.filter((b) => b.testament === 'OT').map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nameEn} ({b.nameEs})
                </option>
              ))}
            </optgroup>
            <optgroup label="New Testament (27)">
              {BIBLE_BOOKS.filter((b) => b.testament === 'NT').map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nameEn} ({b.nameEs})
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      </section>

      {/* 16 Biblical Eras Vertical Timeline */}
      {filteredByEra.length === 0 ? (
        <div className="editorial-card p-8 text-center space-y-2">
          <Compass className="h-7 w-7 mx-auto text-[var(--ink-muted)]" />
          <p className="font-serif-editorial text-lg text-[var(--ink)]">
            No sessions match this filter yet.
          </p>
          <p className="text-xs text-[var(--ink-secondary)]">
            {statusFilter === 'completed'
              ? 'Complete your first session in Today’s Ritual and it will appear here.'
              : 'Try clearing your book filter or search query.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setSelectedBookId('all');
              setSearchQuery('');
            }}
            className="mt-2 rounded-xl border border-[var(--border)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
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
                    className="w-full p-5 text-left hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className="h-9 w-9 rounded-xl flex items-center justify-center font-mono-meta text-xs font-semibold shrink-0 mt-0.5 border"
                          style={{
                            backgroundColor: isEraComplete
                              ? 'var(--sage-soft)'
                              : isEraCurrent
                              ? 'var(--accent-soft)'
                              : 'var(--bg-subtle)',
                            color: isEraComplete
                              ? 'var(--sage-strong)'
                              : isEraCurrent
                              ? 'var(--accent-strong)'
                              : 'var(--ink-secondary)',
                            borderColor: isEraComplete
                              ? 'var(--sage-border)'
                              : isEraCurrent
                              ? 'var(--accent-border)'
                              : 'var(--border)',
                          }}
                        >
                          {String(era.number).padStart(2, '0')}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-meta text-[11px] text-[var(--accent-strong)] font-medium">
                              {era.movement}
                            </span>
                            <span className="text-[var(--border-strong)]">·</span>
                            <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                              Weeks {firstWeek === lastWeek ? firstWeek : `${firstWeek}–${lastWeek}`}
                            </span>
                            <span className="text-[var(--border-strong)]">·</span>
                            <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                              {era.timeframe}
                            </span>
                          </div>
                          <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)] mt-0.5">
                            {era.title}{' '}
                            <span className="text-base font-normal text-[var(--ink-secondary)]">
                              ({era.subtitle})
                            </span>
                          </h2>
                          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1 prose-editorial">
                            {era.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono-meta text-xs text-[var(--ink-secondary)]">
                          {completedInEra}/{totalSessions}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-[var(--ink-muted)]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-[var(--ink-muted)]" />
                        )}
                      </div>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-2 border-t border-[var(--border)] bg-[var(--bg)]/60">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                        {matchingSessions.map((session) => {
                          const prog = state.sessions[session.sessionNumber];
                          const isDone = Boolean(prog?.completed);
                          const isActive = session.sessionNumber === activeSessionNumber;
                          const hasNote = Boolean(prog?.reflectionText?.trim());
                          const targetDate = getProjectedDateForSession(
                            state.settings.startDateIso,
                            session.sessionNumber,
                            state.settings.graceDaysShifted
                          );

                          return (
                            <button
                              key={session.sessionNumber}
                              id={`roadmap-session-${session.sessionNumber}`}
                              type="button"
                              onClick={() => jumpToSession(session.sessionNumber)}
                              className="group text-left rounded-xl border p-3.5 transition-all hover:border-[var(--border-strong)] cursor-pointer flex items-start justify-between gap-3"
                              style={{
                                backgroundColor: isActive
                                  ? 'var(--surface)'
                                  : isDone
                                  ? 'var(--sage-soft)'
                                  : 'var(--surface)',
                                borderColor: isActive
                                  ? 'var(--accent)'
                                  : isDone
                                  ? 'var(--sage-border)'
                                  : 'var(--border)',
                              }}
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5 font-mono-meta text-[11px]">
                                  <span className="font-semibold text-[var(--ink)]">
                                    S{session.sessionNumber}
                                  </span>
                                  <span className="text-[var(--ink-muted)]">
                                    W{session.weekNumber}·D{session.dayOfWeek}
                                  </span>
                                  <span className="text-[var(--ink-muted)]">
                                    ({formatShortDate(targetDate)})
                                  </span>
                                  {isActive && (
                                    <span className="rounded px-1.5 py-0.2 bg-[var(--accent-soft)] text-[var(--accent-strong)] font-semibold">
                                      Active
                                    </span>
                                  )}
                                  {hasNote && (
                                    <span
                                      title="Has personal journal note"
                                      className="inline-flex items-center text-[var(--sage-strong)]"
                                    >
                                      <Feather className="h-3 w-3" />
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm font-medium text-[var(--ink)] mt-1 truncate">
                                  {formatSessionSummaryEs(session)}
                                </p>
                                <p className="font-mono-meta text-[11px] text-[var(--ink-secondary)] truncate">
                                  {formatSessionSummaryEn(session)}
                                </p>
                              </div>

                              <div className="shrink-0 mt-0.5">
                                {isDone ? (
                                  <CheckCircle2 className="h-4.5 w-4.5 text-[var(--sage)]" />
                                ) : isActive ? (
                                  <BookOpen className="h-4.5 w-4.5 text-[var(--accent)]" />
                                ) : (
                                  <Circle className="h-4.5 w-4.5 text-[var(--border-strong)] group-hover:text-[var(--ink-muted)]" />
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
