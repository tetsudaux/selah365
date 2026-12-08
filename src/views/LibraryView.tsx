import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Search, Video } from 'lucide-react';
import type { VideoCategory } from '../types';
import { ALL_BIBLE_PROJECT_VIDEOS } from '../data/bibleProjectRegistry';
import { useApp } from '../context/useApp';
import { BibleProjectCard } from '../components/BibleProjectCard';
import { LanguagePill } from '../components/LanguagePill';

type CategoryFilter = 'ALL' | VideoCategory;
type WatchFilter = 'all' | 'unwatched' | 'watched' | 'verified';

export function LibraryView({ embedded = false }: { embedded?: boolean }) {
  const { state, jumpToSession } = useApp();
  const [category, setCategory] = useState<CategoryFilter>('ALL');
  const [watchFilter, setWatchFilter] = useState<WatchFilter>('all');
  const [query, setQuery] = useState('');

  const watchedCount = state.watchedVideoIds.length;
  const totalCount = ALL_BIBLE_PROJECT_VIDEOS.length;
  const verifiedCount = ALL_BIBLE_PROJECT_VIDEOS.filter(
    (v) => Boolean(state.customVideoIds[v.id] ?? v.youtubeId)
  ).length;

  const filteredVideos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_BIBLE_PROJECT_VIDEOS.filter((v) => {
      if (category !== 'ALL' && v.category !== category) return false;

      const isWatched = state.watchedVideoIds.includes(v.id);
      const isVerified = Boolean(state.customVideoIds[v.id] ?? v.youtubeId);

      if (watchFilter === 'watched' && !isWatched) return false;
      if (watchFilter === 'unwatched' && isWatched) return false;
      if (watchFilter === 'verified' && !isVerified) return false;

      if (q) {
        const hay = `${v.title} ${v.description} ${v.genre ?? ''} ${v.themeTag ?? ''} ${v.bookId ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [category, query, state.customVideoIds, state.watchedVideoIds, watchFilter]);

  return (
    <div className="space-y-5 animate-fade-in">
      {!embedded && (
        <header className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
                The BibleProject Hub
              </span>
              <LanguagePill lang="en" label="EN Video Library" />
            </div>
            <div className="flex items-center gap-2 font-mono-meta text-xs text-[var(--ink-secondary)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--sage)]" />
              <span>
                {watchedCount} / {totalCount} watched
              </span>
              <span className="text-[var(--border-strong)]">·</span>
              <span>{verifiedCount} verified embeds</span>
            </div>
          </div>

          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
            Video &amp; Literary Genre Library
          </h1>
          <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] prose-editorial">
            Explore Book Overviews, How to Read the Bible genre primers, and Biblical Theme studies.
            Verified videos embed privately via <code className="font-mono-meta text-xs">youtube-nocookie.com</code>;
            any unverified title links straight to the official <code className="font-mono-meta text-xs">@bibleproject</code> channel
            and lets you attach its verified URL.
          </p>
        </header>
      )}

      {embedded && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
          <span>
            Official BibleProject videos (<code className="font-mono-meta">youtube-nocookie.com</code>) &amp; verified search links.
          </span>
          <span className="inline-flex items-center gap-2 font-mono-meta">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--sage)]" />
            {watchedCount} / {totalCount} watched · {verifiedCount} verified embeds
          </span>
        </div>
      )}

      {/* Filter Controls */}
      <section className="editorial-card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: 'ALL', label: 'All Videos' },
              { value: 'HOW_TO_READ', label: 'How to Read the Bible' },
              { value: 'BOOK_OVERVIEW', label: 'Book Overviews' },
              { value: 'THEME_WORD_STUDY', label: 'Themes & Word Studies' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              id={`library-cat-${tab.value.toLowerCase()}`}
              type="button"
              onClick={() => setCategory(tab.value)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                category === tab.value
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)] font-semibold'
                  : 'bg-[var(--bg)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="library-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Genesis, Poetry, Shalom, Justice, Matthew..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          <select
            id="library-watch-filter"
            aria-label="Filter by watch status"
            value={watchFilter}
            onChange={(e) => setWatchFilter(e.target.value as WatchFilter)}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-medium text-[var(--ink)]"
          >
            <option value="all">All Statuses</option>
            <option value="verified">Verified Embeds Ready</option>
            <option value="unwatched">Unwatched Only</option>
            <option value="watched">Watched Only</option>
          </select>
        </div>
      </section>

      {/* Results List */}
      <div className="flex items-center justify-between text-xs font-mono-meta text-[var(--ink-muted)]">
        <span>Showing {filteredVideos.length} videos</span>
      </div>

      {filteredVideos.length === 0 ? (
        <div className="editorial-card p-8 text-center space-y-2">
          <Video className="h-7 w-7 mx-auto text-[var(--ink-muted)]" />
          <p className="font-serif-editorial text-lg text-[var(--ink)]">
            No videos match your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('ALL');
              setWatchFilter('all');
              setQuery('');
            }}
            className="mt-2 rounded-xl border border-[var(--border)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            Show All Videos
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredVideos.map((video) => (
            <div key={video.id} className="space-y-1.5">
              <BibleProjectCard video={video} />
              {video.recommendedSession && (
                <div className="flex justify-end px-1">
                  <button
                    type="button"
                    onClick={() => jumpToSession(video.recommendedSession!)}
                    className="inline-flex items-center gap-1 font-mono-meta text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent-strong)] cursor-pointer"
                  >
                    Paired with Session {video.recommendedSession}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
