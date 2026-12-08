import { useState } from 'react';
import { BookMarked, ChevronDown, ChevronUp, Languages } from 'lucide-react';
import type { BilingualTerm } from '../types';
import { LanguagePill } from './LanguagePill';

interface BilingualTooltipPillProps {
  term: BilingualTerm;
}

export function BilingualTooltipPill({ term }: BilingualTooltipPillProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
        style={{
          backgroundColor: open ? 'var(--sage-soft)' : 'var(--surface)',
          borderColor: open ? 'var(--sage-border)' : 'var(--border)',
          color: 'var(--ink)',
        }}
      >
        <span className="font-serif-editorial italic text-[13px] font-medium text-[var(--sage-strong)]">
          {term.termEs}
        </span>
        <span className="text-[var(--ink-muted)]">→</span>
        <span className="text-[var(--ink-secondary)]">{term.meaningEn.split('(')[0].trim()}</span>
      </button>

      {open && (
        <div
          role="tooltip"
          className="z-30 mt-2 w-72 sm:w-80 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left animate-fade-in sm:absolute sm:left-0"
          style={{ boxShadow: 'var(--shadow-float)' }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-serif-editorial italic text-base font-semibold text-[var(--sage-strong)]">
              {term.termEs}
            </span>
            {term.hebrewOrGreekRoot && (
              <span className="font-mono-meta text-[10px] text-[var(--ink-muted)]">
                {term.hebrewOrGreekRoot}
              </span>
            )}
          </div>
          <p className="text-xs font-semibold text-[var(--ink)] mt-1">{term.meaningEn}</p>
          {term.literalOrArchaismsNote && (
            <p className="text-[11px] font-mono-meta text-[var(--accent-strong)] mt-1">
              {term.literalOrArchaismsNote}
            </p>
          )}
          <p className="text-xs text-[var(--ink-secondary)] mt-2 leading-relaxed">
            {term.contextExample}
          </p>
        </div>
      )}
    </div>
  );
}

interface BilingualBridgeDrawerProps {
  terms: BilingualTerm[];
  defaultOpen?: boolean;
}

export function BilingualBridgeDrawer({
  terms,
  defaultOpen = false,
}: BilingualBridgeDrawerProps) {
  const [expanded, setExpanded] = useState(defaultOpen);

  return (
    <section className="editorial-card overflow-hidden">
      <button
        id="bilingual-bridge-toggle"
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--sage-soft)', color: 'var(--sage-strong)' }}
          >
            <Languages className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif-editorial text-base font-semibold text-[var(--ink)]">
                Bilingual Bridge Glossary
              </h3>
              <LanguagePill lang="es" label="RVR60 → EN" />
            </div>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {terms.length} Spanish RVR60 key &amp; archaic terms decoded into modern English
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-[var(--ink-muted)] shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[var(--ink-muted)] shrink-0" />
        )}
      </button>

      {!expanded && (
        <div className="px-5 pb-4 flex flex-wrap gap-2">
          {terms.map((term) => (
            <BilingualTooltipPill key={term.termEs} term={term} />
          ))}
        </div>
      )}

      {expanded && (
        <div className="px-5 pb-5 pt-1 border-t border-[var(--border)] divide-y divide-[var(--border)] animate-fade-in">
          {terms.map((term) => (
            <div key={term.termEs} className="py-3.5 first:pt-3 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <BookMarked className="h-3.5 w-3.5 text-[var(--sage)] shrink-0 self-center" />
                  <span className="font-serif-editorial italic text-base font-semibold text-[var(--sage-strong)]">
                    {term.termEs}
                  </span>
                  <span className="text-xs text-[var(--ink-muted)]">→</span>
                  <span className="text-sm font-semibold text-[var(--ink)]">{term.meaningEn}</span>
                </div>
                {term.hebrewOrGreekRoot && (
                  <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                    {term.hebrewOrGreekRoot}
                  </span>
                )}
              </div>
              {term.literalOrArchaismsNote && (
                <p className="font-mono-meta text-[11px] text-[var(--accent-strong)] mt-1 ml-5.5">
                  {term.literalOrArchaismsNote}
                </p>
              )}
              <p className="text-sm text-[var(--ink-secondary)] mt-1.5 ml-5.5 prose-editorial">
                {term.contextExample}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
