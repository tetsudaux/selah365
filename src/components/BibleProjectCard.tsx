import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Link2,
  Play,
  Search,
  Video,
  X,
} from 'lucide-react';
import type { BibleProjectVideo } from '../types';
import {
  buildNoCookieEmbedUrl,
  extractYouTubeVideoId,
} from '../data/bibleProjectRegistry';
import { useApp } from '../context/useApp';

const CATEGORY_LABELS: Record<BibleProjectVideo['category'], string> = {
  BOOK_OVERVIEW: 'Book Overview',
  HOW_TO_READ: 'How to Read',
  THEME_WORD_STUDY: 'Theme & Word Study',
};

interface BibleProjectCardProps {
  video: BibleProjectVideo;
  compact?: boolean;
  sessionBadge?: string;
  onSessionClick?: () => void;
}

export function BibleProjectCard({
  video,
  compact = false,
  sessionBadge,
  onSessionClick,
}: BibleProjectCardProps) {
  const { state, toggleVideoWatched, setCustomVideoId } = useApp();
  const [showEmbed, setShowEmbed] = useState(false);
  const [editingUrl, setEditingUrl] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);

  const effectiveYoutubeId = state.customVideoIds[video.id] ?? video.youtubeId;
  const isCustomVerified = Boolean(state.customVideoIds[video.id]);
  const isWatched = state.watchedVideoIds.includes(video.id);

  const handleSaveCustomUrl = () => {
    const parsed = extractYouTubeVideoId(urlDraft);
    if (!parsed) {
      setUrlError('Paste a valid YouTube URL (youtube.com/watch?v=..., youtu.be/...) or 11-char ID.');
      return;
    }
    setCustomVideoId(video.id, parsed);
    setUrlDraft('');
    setUrlError(null);
    setEditingUrl(false);
    setShowEmbed(true);
  };

  return (
    <article className="editorial-card overflow-hidden">
      <div className={compact ? 'p-4' : 'p-5'}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              {sessionBadge &&
                (onSessionClick ? (
                  <button
                    type="button"
                    onClick={onSessionClick}
                    className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-strong)] hover:border-[var(--accent-border)] px-2 py-0.5 font-mono-meta text-[11px] font-semibold text-[var(--ink)] transition-colors cursor-pointer"
                    title="Open this session"
                  >
                    {sessionBadge}
                  </button>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-meta text-[11px] font-semibold text-[var(--ink)]">
                    {sessionBadge}
                  </span>
                ))}
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-mono-meta font-medium border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-strong)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                <Video className="h-3 w-3" />
                {CATEGORY_LABELS[video.category]}
              </span>
              <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                {video.duration}
              </span>
              {effectiveYoutubeId ? (
                <span
                  className="font-mono-meta text-[10px] px-2 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'var(--sage-soft)',
                    color: 'var(--sage-strong)',
                    borderColor: 'var(--sage-border)',
                  }}
                >
                  {isCustomVerified ? 'User-Verified' : 'Verified Embed'}
                </span>
              ) : (
                <span className="font-mono-meta text-[10px] px-2 py-0.5 rounded-full border border-[var(--border)] text-[var(--ink-secondary)]">
                  Official Search Link
                </span>
              )}
            </div>

            <h3 className="font-serif-editorial text-lg font-medium text-[var(--ink)] leading-snug">
              {video.title}
            </h3>
            <p className="text-sm text-[var(--ink-secondary)] mt-1 prose-editorial">
              {video.description}
            </p>
          </div>

          <button
            id={`video-watch-toggle-${video.id}`}
            type="button"
            onClick={() => toggleVideoWatched(video.id)}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
              isWatched
                ? 'border-[var(--sage-border)] bg-[var(--sage-soft)] text-[var(--sage-strong)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
            aria-pressed={isWatched}
          >
            {isWatched ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Watched
              </>
            ) : (
              <>
                <Circle className="h-3.5 w-3.5" />
                Mark Watched
              </>
            )}
          </button>
        </div>

        {/* Video Embed Area (click-to-load youtube-nocookie.com) OR Official Search Fallback */}
        <div className="mt-4">
          {effectiveYoutubeId ? (
            showEmbed ? (
              <div className="space-y-2">
                <div className="relative w-full overflow-hidden rounded-xl border border-[var(--border)] bg-black aspect-video">
                  <iframe
                    src={buildNoCookieEmbedUrl(effectiveYoutubeId)}
                    title={video.title}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                  <span>Privacy-enhanced embed via youtube-nocookie.com</span>
                  <div className="flex items-center gap-3">
                    <a
                      href={`https://www.youtube.com/watch?v=${effectiveYoutubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[var(--ink)] underline underline-offset-2"
                    >
                      Open on YouTube <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setShowEmbed(false)}
                      className="hover:text-[var(--ink)] cursor-pointer"
                    >
                      Collapse
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  id={`video-play-${video.id}`}
                  type="button"
                  onClick={() => setShowEmbed(true)}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-strong)' }}
                >
                  <Play className="h-4 w-4 fill-current" />
                  Watch BibleProject Video ({video.duration})
                </button>
                <a
                  href={`https://www.youtube.com/watch?v=${effectiveYoutubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors"
                >
                  YouTube <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setEditingUrl((v) => !v);
                    setUrlError(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] px-2 py-1.5 cursor-pointer"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Edit URL
                </button>
              </div>
            )
          ) : (
            <div className="editorial-card-subtle p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[var(--ink-secondary)]">
                <span className="font-medium text-[var(--ink)]">Anti-broken-embed safeguard:</span>{' '}
                Open the official BibleProject search or attach the verified YouTube URL to embed inline.
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={video.searchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95"
                  style={{ backgroundColor: 'var(--accent-strong)' }}
                >
                  <Search className="h-3.5 w-3.5" />
                  Find on @bibleproject
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  id={`video-attach-btn-${video.id}`}
                  type="button"
                  onClick={() => {
                    setEditingUrl((v) => !v);
                    setUrlError(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-3 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Attach YouTube URL
                </button>
              </div>
            </div>
          )}

          {/* Attach / Verify YouTube URL Inline Editor */}
          {editingUrl && (
            <div className="mt-3 p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] space-y-2.5 animate-fade-in">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`attach-url-input-${video.id}`}
                  className="text-xs font-medium text-[var(--ink)]"
                >
                  Attach / Verify Official BibleProject YouTube URL
                </label>
                <button
                  type="button"
                  onClick={() => setEditingUrl(false)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  aria-label="Cancel editing URL"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id={`attach-url-input-${video.id}`}
                  type="text"
                  value={urlDraft}
                  onChange={(e) => {
                    setUrlDraft(e.target.value);
                    setUrlError(null);
                  }}
                  placeholder="https://www.youtube.com/watch?v=... or 11-char ID"
                  className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-mono-meta text-[var(--ink)]"
                />
                <button
                  id={`save-url-btn-${video.id}`}
                  type="button"
                  onClick={handleSaveCustomUrl}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--sage)' }}
                >
                  Verify &amp; Embed
                </button>
                {isCustomVerified && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomVideoId(video.id, null);
                      setEditingUrl(false);
                    }}
                    className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
              {urlError && <p className="text-xs text-amber-700 dark:text-amber-400">{urlError}</p>}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
