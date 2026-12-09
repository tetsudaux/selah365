import { useMemo, useState } from 'react';
import { Search, Video } from 'lucide-react';
import type { VideoCategory } from '../types';
import { getScopedVideosWithSessionMeta } from '../lib/completedScope';
import { useApp } from '../context/useApp';
import { BibleProjectCard } from '../components/BibleProjectCard';

type CategoryFilter = 'ALL' | VideoCategory;
type WatchFilter = 'all' | 'unwatched' | 'watched' | 'verified';

export function LibraryView({
  embedded = false,
  selectedSession = null,
}: {
  embedded?: boolean;
  selectedSession?: number | null;
}) {
  const { state, completedScope, jumpToSession } = useApp();
  const [category, setCategory] = useState<CategoryFilter>('ALL');
  const [watchFilter, setWatchFilter] = useState<WatchFilter>('all');
  const [query, setQuery] = useState('');

  // Strictly ONLY BibleProject videos belonging to completed sessions (optionally narrowed to selectedSession)
  const scopedItems = useMemo(
    () => getScopedVideosWithSessionMeta(completedScope, selectedSession),
    [completedScope, selectedSession]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<VideoCategory, number> = {
      BOOK_OVERVIEW: 0,
      HOW_TO_READ: 0,
      THEME_WORD_STUDY: 0,
    };
    for (const item of scopedItems) {
      counts[item.video.category] += 1;
    }
    return counts;
  }, [scopedItems]);

  const effectiveCategory: CategoryFilter =
    category === 'ALL' || categoryCounts[category] > 0 ? category : 'ALL';

  const totalCount = scopedItems.length;
  const watchedCount = useMemo(
    () =>
      scopedItems.filter((item) => state.watchedVideoIds.includes(item.video.id)).length,
    [scopedItems, state.watchedVideoIds]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedItems.filter((item) => {
      const v = item.video;
      if (effectiveCategory !== 'ALL' && v.category !== effectiveCategory) {
        return false;
      }

      const isWatched = state.watchedVideoIds.includes(v.id);
      const isVerified = Boolean(state.customVideoIds[v.id] ?? v.youtubeId);

      if (watchFilter === 'watched' && !isWatched) return false;
      if (watchFilter === 'unwatched' && isWatched) return false;
      if (watchFilter === 'verified' && !isVerified) return false;

      if (q) {
        const hay = `${v.title} ${v.description} ${v.genre ?? ''} ${v.themeTag ?? ''} ${v.bookId ?? ''} ${item.badgeLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [
    effectiveCategory,
    query,
    scopedItems,
    state.customVideoIds,
    state.watchedVideoIds,
    watchFilter,
  ]);

  const categoryTabs = useMemo(() => {
    const tabs: Array<{ value: CategoryFilter; label: string }> = [
      { value: 'ALL', label: `All (${totalCount})` },
    ];
    if (categoryCounts.BOOK_OVERVIEW > 0) {
      tabs.push({
        value: 'BOOK_OVERVIEW',
        label: `Books (${categoryCounts.BOOK_OVERVIEW})`,
      });
    }
    if (categoryCounts.HOW_TO_READ > 0) {
      tabs.push({
        value: 'HOW_TO_READ',
        label: `How to Read (${categoryCounts.HOW_TO_READ})`,
      });
    }
    if (categoryCounts.THEME_WORD_STUDY > 0) {
      tabs.push({
        value: 'THEME_WORD_STUDY',
        label: `Themes (${categoryCounts.THEME_WORD_STUDY})`,
      });
    }
    return tabs;
  }, [
    categoryCounts.BOOK_OVERVIEW,
    categoryCounts.HOW_TO_READ,
    categoryCounts.THEME_WORD_STUDY,
    totalCount,
  ]);

  return (
    <div className="space-y-4 animate-fade-in">
      {!embedded && (
        <header className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-serif-editorial text-3xl font-medium tracking-tight text-[var(--ink)]">
            Videos
          </h1>
          <span className="font-mono-meta text-xs text-[var(--ink-muted)]">
            {watchedCount}/{totalCount} watched
          </span>
        </header>
      )}

      {/* Minimalist Filter Row (ONLY completed-session videos) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {categoryTabs.map((tab) => (
            <button
              key={tab.value}
              id={`library-cat-${tab.value.toLowerCase()}`}
              type="button"
              onClick={() => setCategory(tab.value)}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                effectiveCategory === tab.value
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)] font-semibold'
                  : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
          {watchedCount}/{totalCount} watched
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="h-3.5 w-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="library-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              selectedSession !== null
                ? `Search Session ${selectedSession} videos...`
                : 'Search completed videos or session (e.g. S1, Genesis)...'
            }
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-8 pr-3 py-1.5 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        <select
          id="library-watch-filter"
          aria-label="Filter by watch status"
          value={watchFilter}
          onChange={(e) => setWatchFilter(e.target.value as WatchFilter)}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)]"
        >
          <option value="all">All ({filteredItems.length})</option>
          <option value="verified">Ready to play</option>
          <option value="unwatched">Unwatched</option>
          <option value="watched">Watched</option>
        </select>
      </div>

      {filteredItems.length === 0 ? (
        <div className="editorial-card p-8 text-center space-y-2">
          <Video className="h-6 w-6 mx-auto text-[var(--ink-muted)]" />
          <p className="text-sm text-[var(--ink-secondary)]">
            {totalCount === 0
              ? 'No videos unlocked yet for this session.'
              : 'No matching videos.'}
          </p>
          {totalCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setCategory('ALL');
                setWatchFilter('all');
                setQuery('');
              }}
              className="rounded-xl border border-[var(--border)] px-3 py-1 text-xs text-[var(--ink)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              Show all ({totalCount})
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <BibleProjectCard
              key={item.video.id}
              video={item.video}
              sessionBadge={item.badgeLabel}
              onSessionClick={() => jumpToSession(item.originSession)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
