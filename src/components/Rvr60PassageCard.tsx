import { useState } from 'react';
import {
  BookOpen,
  Check,
  ExternalLink,
  FileText,
  Loader2,
  Settings2,
} from 'lucide-react';
import type { PassageGroup } from '../types';
import {
  buildPassageLinks,
  fetchChapterFromApiBible,
} from '../lib/rvr60Links';
import { useApp } from '../context/useApp';
import { LanguagePill } from './LanguagePill';

interface Rvr60PassageCardProps {
  sessionNumber: number;
  passage: PassageGroup;
  checkedKeys: string[];
  onToggleChapter: (chapterKey: string) => void;
}

const TRACK_LABELS: Record<PassageGroup['track'], string> = {
  OT: 'Old Testament Narrative & Prophets',
  NT: 'New Testament Anchor',
  PSALMS: 'Psalms Contemplative Anchor',
};

/**
 * Minimal HTML sanitizer for API.Bible chapter responses so inline Scripture
 * renders safely without scripts or event handlers.
 */
function sanitizeApiBibleHtml(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const blocked = doc.querySelectorAll('script, style, iframe, object, embed, form');
  blocked.forEach((el) => el.remove());
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.toLowerCase().startsWith('on') || attr.name.toLowerCase() === 'href') {
        el.removeAttribute(attr.name);
      }
    }
  });
  return doc.body.innerHTML;
}

export function Rvr60PassageCard({
  passage,
  checkedKeys,
  onToggleChapter,
}: Rvr60PassageCardProps) {
  const { state, navigate } = useApp();
  const readerMode = state.settings.readerMode;
  const links = buildPassageLinks(passage);

  const [loadedChapters, setLoadedChapters] = useState<
    Record<string, { reference: string; html: string; copyright: string }>
  >({});
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const allChecked = passage.chapters.every((c) => checkedKeys.includes(c.key));

  const handleLoadInlineChapter = async (chapterKey: string, chapterNum: number) => {
    setLoadingKey(chapterKey);
    setApiError(null);
    try {
      const res = await fetchChapterFromApiBible({
        apiKey: state.settings.apiBibleKey,
        bibleId: state.settings.apiBibleVersionId,
        usfm: passage.usfm,
        chapter: chapterNum,
      });
      setLoadedChapters((prev) => ({
        ...prev,
        [chapterKey]: {
          reference: res.reference,
          html: sanitizeApiBibleHtml(res.contentHtml),
          copyright: res.copyright,
        },
      }));
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to load chapter.');
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <article
      className="editorial-card p-5"
      style={{
        borderColor: allChecked ? 'var(--sage-border)' : undefined,
      }}
    >
      {/* Top Track Meta & Spanish/English Labels */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <LanguagePill lang="es" label="ES RVR60" />
            <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              {TRACK_LABELS[passage.track]}
            </span>
          </div>
          <h3 className="font-serif-editorial text-2xl font-medium text-[var(--ink)] tracking-tight">
            {passage.labelEs}
          </h3>
          <p className="font-mono-meta text-xs text-[var(--ink-secondary)] mt-0.5">
            EN: {passage.labelEn} · {passage.genre}
          </p>
        </div>

        {/* Passage-level Deep Links (Default Mode & fallback) */}
        {readerMode === 'deep_link' && (
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={links.youVersionFirstChapterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              <BookOpen className="h-3.5 w-3.5" />
              YouVersion RVR60
              <ExternalLink className="h-3 w-3 opacity-80" />
            </a>
            <a
              href={links.bibleGatewayRangeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] transition-colors"
            >
              BibleGateway
              <ExternalLink className="h-3 w-3 text-[var(--ink-muted)]" />
            </a>
          </div>
        )}
      </div>

      {/* Physical Bible Mode gentle cue */}
      {readerMode === 'physical' && (
        <div className="mt-3.5 editorial-card-subtle px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-[var(--ink-secondary)]">
          <BookOpen className="h-4 w-4 text-[var(--sage)] shrink-0" />
          <span>
            Open your printed <strong className="text-[var(--ink)]">Reina-Valera 1960</strong> Bible
            to <span className="font-serif-editorial italic font-medium text-[var(--ink)]">{passage.labelEs}</span>{' '}
            and check off each chapter as you finish.
          </span>
        </div>
      )}

      {/* API.Bible Mode notice if key not yet configured */}
      {readerMode === 'api_bible' && !state.settings.apiBibleKey.trim() && (
        <div className="mt-3.5 editorial-card-subtle p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="text-[var(--ink-secondary)]">
            <strong className="text-[var(--ink)]">API.Bible Inline Mode:</strong> Add your free API.Bible
            key in Settings to render Spanish scripture inline, or use the RVR60 deep links below.
          </span>
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)] shrink-0 cursor-pointer"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Configure Key
          </button>
        </div>
      )}

      {apiError && (
        <p className="mt-3 text-xs text-amber-700 dark:text-amber-400">{apiError}</p>
      )}

      {/* Individual Chapter Checkboxes + Per-Chapter Deep Links / Inline Loader */}
      <div className="mt-4 space-y-2">
        {links.perChapter.map(({ ref, youVersionUrl, bibleGatewayUrl }) => {
          const checked = checkedKeys.includes(ref.key);
          const loaded = loadedChapters[ref.key];
          const isLoading = loadingKey === ref.key;

          return (
            <div
              key={ref.key}
              className="rounded-xl border transition-colors"
              style={{
                borderColor: checked ? 'var(--sage-border)' : 'var(--border)',
                backgroundColor: checked ? 'var(--sage-soft)' : 'var(--bg)',
              }}
            >
              <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-3 cursor-pointer select-none flex-1 min-w-[160px]">
                  <button
                    id={`chapter-check-${ref.key.replace(':', '-')}`}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => onToggleChapter(ref.key)}
                    className="h-5 w-5 rounded-md border flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: checked ? 'var(--sage)' : 'var(--surface)',
                      borderColor: checked ? 'var(--sage)' : 'var(--border-strong)',
                      color: '#FFFFFF',
                    }}
                  >
                    {checked && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                  </button>
                  <span
                    className={`text-sm font-medium transition-colors ${
                      checked ? 'line-through text-[var(--sage-strong)]' : 'text-[var(--ink)]'
                    }`}
                  >
                    {passage.bookNameEs} {ref.chapter}
                  </span>
                  <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                    ({passage.bookNameEn} {ref.chapter})
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  {readerMode === 'api_bible' && state.settings.apiBibleKey.trim() && (
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => handleLoadInlineChapter(ref.key, ref.chapter)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      {isLoading ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <FileText className="h-3 w-3" />
                      )}
                      {loaded ? 'Reload Inline' : 'Load Inline'}
                    </button>
                  )}

                  {readerMode !== 'physical' && (
                    <>
                      <a
                        href={youVersionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono-meta text-[11px] text-[var(--sage-strong)] hover:underline underline-offset-2 inline-flex items-center gap-0.5"
                        title={`Open ${passage.bookNameEs} ${ref.chapter} on YouVersion RVR1960`}
                      >
                        YV <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                      <span className="text-[var(--border-strong)]">·</span>
                      <a
                        href={bibleGatewayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono-meta text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:underline underline-offset-2 inline-flex items-center gap-0.5"
                        title={`Open ${passage.bookNameEs} ${ref.chapter} on BibleGateway RVR1960`}
                      >
                        BG <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </>
                  )}
                </div>
              </div>

              {loaded && (
                <div className="px-4 pb-4 pt-2 border-t border-[var(--border)] bg-[var(--surface)] rounded-b-xl">
                  <div
                    className="api-bible-prose prose-editorial text-sm text-[var(--ink)]"
                    dangerouslySetInnerHTML={{ __html: loaded.html }}
                  />
                  <p className="mt-3 pt-2 border-t border-[var(--border)] font-mono-meta text-[10px] text-[var(--ink-muted)]">
                    {loaded.reference} · {loaded.copyright}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
}
