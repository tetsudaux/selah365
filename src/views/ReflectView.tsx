import { useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  Check,
  CheckCircle2,
  Feather,
  Heart,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wind,
} from 'lucide-react';
import type { PrayerCategory } from '../types';
import {
  SCHEDULE_260,
  formatSessionSummaryEn,
  formatSessionSummaryEs,
  getSessionByNumber,
} from '../data/scheduleEngine';
import { getStudyGuideForSession } from '../data/studyGuides';
import { useApp } from '../context/useApp';
import { LanguagePill } from '../components/LanguagePill';

type ReflectTab = 'lectio' | 'prayers' | 'archive';
type PrayerFilter = 'all' | 'active' | 'answered' | PrayerCategory;

const CATEGORY_META: Record<PrayerCategory, { label: string; tone: 'sage' | 'accent' }> = {
  gratitude: { label: 'Gratitude', tone: 'sage' },
  guidance: { label: 'Guidance', tone: 'accent' },
  intercession: { label: 'Intercession', tone: 'accent' },
  lament: { label: 'Honest Lament', tone: 'sage' },
};

const BREATH_PHASES = [
  { label: 'Inhale slowly', seconds: 4, scale: 1.18 },
  { label: 'Hold gently', seconds: 4, scale: 1.18 },
  { label: 'Exhale & release', seconds: 6, scale: 0.88 },
] as const;

export function ReflectView() {
  const {
    state,
    activeSessionNumber,
    addPrayer,
    togglePrayerAnswered,
    deletePrayer,
    logLectioSession,
    jumpToSession,
  } = useApp();

  const [tab, setTab] = useState<ReflectTab>('lectio');

  // Active session context for Guided Selah / Lectio Divina
  const session = useMemo(() => getSessionByNumber(activeSessionNumber), [activeSessionNumber]);
  const guide = useMemo(() => getStudyGuideForSession(session), [session]);

  // Breathing Pacer state (4-4-6 calm rhythm)
  const [breathing, setBreathing] = useState(false);
  const [breathTick, setBreathTick] = useState(0);

  useEffect(() => {
    if (!breathing) return;
    const id = window.setInterval(() => {
      setBreathTick((t) => (t + 1) % 14);
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathing]);

  const currentBreath = useMemo(() => {
    if (breathTick < 4) return { ...BREATH_PHASES[0], remaining: 4 - breathTick };
    if (breathTick < 8) return { ...BREATH_PHASES[1], remaining: 8 - breathTick };
    return { ...BREATH_PHASES[2], remaining: 14 - breathTick };
  }, [breathTick]);

  // Guided Lectio Divina form
  const [anchorWord, setAnchorWord] = useState(guide.bilingualBridge[0]?.termEs ?? 'Selah');
  const [lectioPrayer, setLectioPrayer] = useState('');
  const [alsoAddPrayer, setAlsoAddPrayer] = useState(true);
  const [lectioSavedBanner, setLectioSavedBanner] = useState(false);

  // Prayer Notebook form & filters
  const [prayerTitle, setPrayerTitle] = useState('');
  const [prayerBody, setPrayerBody] = useState('');
  const [prayerCategory, setPrayerCategory] = useState<PrayerCategory>('gratitude');
  const [prayerFilter, setPrayerFilter] = useState<PrayerFilter>('all');

  // Archive search
  const [archiveQuery, setArchiveQuery] = useState('');

  const handleCompleteLectio = () => {
    if (!lectioPrayer.trim()) return;
    logLectioSession({
      sessionNumber: session.sessionNumber,
      anchorWord: anchorWord || 'Selah',
      prayerText: lectioPrayer,
    });
    if (alsoAddPrayer) {
      addPrayer({
        title: `Lectio Prayer · ${anchorWord || 'Selah'}`,
        body: lectioPrayer,
        category: 'gratitude',
        sessionNumber: session.sessionNumber,
      });
    }
    setLectioPrayer('');
    setLectioSavedBanner(true);
    window.setTimeout(() => setLectioSavedBanner(false), 3500);
  };

  const handleAddPrayer = () => {
    if (!prayerBody.trim()) return;
    addPrayer({
      title: prayerTitle.trim() || `${CATEGORY_META[prayerCategory].label} Prayer`,
      body: prayerBody,
      category: prayerCategory,
      sessionNumber: session.sessionNumber,
    });
    setPrayerTitle('');
    setPrayerBody('');
  };

  const filteredPrayers = useMemo(() => {
    return state.prayers.filter((p) => {
      if (prayerFilter === 'all') return true;
      if (prayerFilter === 'active') return !p.answered;
      if (prayerFilter === 'answered') return p.answered;
      return p.category === prayerFilter;
    });
  }, [prayerFilter, state.prayers]);

  const compiledJournal = useMemo(() => {
    const q = archiveQuery.trim().toLowerCase();
    const entries: Array<{
      id: string;
      kind: 'session' | 'lectio';
      sessionNumber: number;
      title: string;
      subtitle: string;
      body: string;
    }> = [];

    for (const log of state.lectioLogs) {
      entries.push({
        id: log.id,
        kind: 'lectio',
        sessionNumber: log.sessionNumber,
        title: `Selah Lectio · “${log.anchorWord}”`,
        subtitle: `${log.dateIso} · Session ${log.sessionNumber}`,
        body: log.prayerText,
      });
    }

    for (const s of SCHEDULE_260) {
      const text = state.sessions[s.sessionNumber]?.reflectionText?.trim();
      if (text) {
        entries.push({
          id: `journal-s${s.sessionNumber}`,
          kind: 'session',
          sessionNumber: s.sessionNumber,
          title: `Session ${s.sessionNumber} · ${formatSessionSummaryEs(s)}`,
          subtitle: `Week ${s.weekNumber} · ${formatSessionSummaryEn(s)}`,
          body: text,
        });
      }
    }

    if (!q) return entries;
    return entries.filter((e) =>
      `${e.title} ${e.subtitle} ${e.body}`.toLowerCase().includes(q)
    );
  }, [archiveQuery, state.lectioLogs, state.sessions]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Serene Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--sage-strong)] font-semibold">
              Orar y Meditar · Contemplative Sanctuary
            </span>
            <LanguagePill lang="es" label="Selah · Pause" />
          </div>
          <span className="font-mono-meta text-xs text-[var(--ink-secondary)]">
            {state.lectioLogs.length} Meditations · {state.prayers.length} Prayers
          </span>
        </div>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
          Reflect &amp; Pray
        </h1>
        <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] prose-editorial">
          Move Scripture from head to heart. Slow down with guided Lectio Divina breathing, keep a
          living prayer &amp; gratitude notebook, and revisit your personal reflections across the year.
        </p>

        {/* Sub-Tab Selector */}
        <div className="inline-flex flex-wrap rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1 gap-1">
          {(
            [
              { value: 'lectio', label: 'Guided Meditation (Lectio)', icon: Wind },
              {
                value: 'prayers',
                label: `Prayer Notebook (${state.prayers.length})`,
                icon: Heart,
              },
              {
                value: 'archive',
                label: `Journal Archive (${compiledJournal.length})`,
                icon: BookHeart,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.value;
            return (
              <button
                key={item.value}
                id={`reflect-tab-${item.value}`}
                type="button"
                onClick={() => setTab(item.value)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--sage-soft)] text-[var(--sage-strong)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* =================================================================
          TAB 1: GUIDED SELAH / LECTIO DIVINA MEDITATION
         ================================================================= */}
      {tab === 'lectio' && (
        <section className="space-y-5 animate-fade-in">
          {/* Step 1: Silencio — Calm Breathing Pacer */}
          <div className="editorial-card p-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative h-28 w-28 flex items-center justify-center shrink-0">
              <div
                className="absolute inset-2 rounded-full transition-transform duration-1000 ease-in-out"
                style={{
                  backgroundColor: 'var(--sage-soft)',
                  border: '1.5px solid var(--sage-border)',
                  transform: `scale(${breathing ? currentBreath.scale : 1})`,
                }}
              />
              <div className="relative z-10 text-center">
                <div className="font-mono-meta text-lg font-semibold text-[var(--sage-strong)]">
                  {breathing ? `${currentBreath.remaining}s` : 'Selah'}
                </div>
                <div className="text-[10px] font-mono-meta text-[var(--ink-secondary)]">
                  {breathing ? currentBreath.label : '4 · 4 · 6'}
                </div>
              </div>
            </div>

            <div className="flex-1 text-center sm:text-left space-y-2">
              <span className="font-mono-meta text-[10px] uppercase tracking-widest text-[var(--sage-strong)]">
                01 · Silencio (Be Still)
              </span>
              <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
                Quiet Your Breathing Before God
              </h2>
              <p className="text-sm text-[var(--ink-secondary)] prose-editorial">
                Take three unhurried breaths before praying. Let go of hurry—Scripture is meant to
                be savored like bread, not raced like a checklist.
              </p>
              <div className="pt-1">
                <button
                  id="breathing-pacer-toggle"
                  type="button"
                  onClick={() => {
                    setBreathing((b) => !b);
                    if (breathing) setBreathTick(0);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--sage)' }}
                >
                  {breathing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {breathing ? 'Pause Breathing Pacer' : 'Start 4-4-6 Breathing Pacer'}
                </button>
              </div>
            </div>
          </div>

          {/* Step 2 & 3: Lectio (Anchor Word) + Meditatio */}
          <div className="editorial-card p-6 space-y-5">
            <div>
              <span className="font-mono-meta text-[10px] uppercase tracking-widest text-[var(--accent-strong)]">
                02 · Lectio &amp; Meditatio · Session {session.sessionNumber}
              </span>
              <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)] mt-1">
                Savor One Spanish Word or Phrase
              </h2>
              <p className="font-mono-meta text-xs text-[var(--ink-secondary)] mt-0.5">
                Today’s anchor: {formatSessionSummaryEs(session)}
              </p>
            </div>

            {/* Pick an anchor term from today's Bilingual Bridge */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--ink-secondary)]">
                Tap a word from today’s reading to hold in meditation (or type your own):
              </div>
              <div className="flex flex-wrap gap-2">
                {guide.bilingualBridge.map((term) => {
                  const chosen = anchorWord === term.termEs;
                  return (
                    <button
                      key={term.termEs}
                      type="button"
                      onClick={() => setAnchorWord(term.termEs)}
                      className="rounded-full border px-3.5 py-1.5 text-xs transition-colors cursor-pointer"
                      style={{
                        backgroundColor: chosen ? 'var(--sage-soft)' : 'var(--bg)',
                        borderColor: chosen ? 'var(--sage)' : 'var(--border)',
                        color: chosen ? 'var(--sage-strong)' : 'var(--ink)',
                      }}
                    >
                      <span className="font-serif-editorial italic font-semibold">
                        {term.termEs}
                      </span>{' '}
                      <span className="text-[var(--ink-secondary)]">
                        — {term.meaningEn.split('(')[0].trim()}
                      </span>
                    </button>
                  );
                })}
              </div>

              <input
                id="lectio-anchor-word-input"
                type="text"
                value={anchorWord}
                onChange={(e) => setAnchorWord(e.target.value)}
                placeholder="Or enter a verse or phrase that stayed with you..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm font-serif-editorial italic text-[var(--ink)]"
              />
            </div>

            <blockquote
              className="rounded-2xl border p-4 space-y-1.5"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
              }}
            >
              <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
                Contemplative Prompt
              </div>
              <p className="font-serif-editorial italic text-base sm:text-lg text-[var(--ink)]">
                “{guide.reflectionPrompt}”
              </p>
            </blockquote>

            {/* Step 4: Oratio — Prayer Response */}
            <div className="space-y-3 pt-2 border-t border-[var(--border)]">
              <div>
                <span className="font-mono-meta text-[10px] uppercase tracking-widest text-[var(--sage-strong)]">
                  03 · Oratio (Respond in Prayer)
                </span>
                <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                  Turn your reflection into a short, honest prayer—in English, Spanish, or both.
                </p>
              </div>

              <textarea
                id="lectio-prayer-textarea"
                rows={4}
                value={lectioPrayer}
                onChange={(e) => setLectioPrayer(e.target.value)}
                placeholder={`Lord, as I sit with "${anchorWord}" today...`}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-[var(--ink-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={alsoAddPrayer}
                    onChange={(e) => setAlsoAddPrayer(e.target.checked)}
                    className="h-4 w-4 accent-[var(--sage)] cursor-pointer"
                  />
                  Also save to my Prayer Notebook
                </label>

                <button
                  id="complete-lectio-btn"
                  type="button"
                  disabled={!lectioPrayer.trim()}
                  onClick={handleCompleteLectio}
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-45"
                  style={{ backgroundColor: 'var(--sage)' }}
                >
                  <Feather className="h-3.5 w-3.5" />
                  Save Meditation &amp; Prayer (+25 XP)
                </button>
              </div>

              {lectioSavedBanner && (
                <div
                  id="lectio-saved-banner"
                  className="rounded-xl border px-4 py-2.5 text-xs flex items-center gap-2 animate-fade-in"
                  style={{
                    backgroundColor: 'var(--sage-soft)',
                    borderColor: 'var(--sage-border)',
                    color: 'var(--sage-strong)',
                  }}
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>
                    Saved quietly to your Journal Archive{alsoAddPrayer ? ' & Prayer Notebook' : ''}.
                    Go in peace.
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          TAB 2: PRAYER & GRATITUDE NOTEBOOK
         ================================================================= */}
      {tab === 'prayers' && (
        <section className="space-y-5 animate-fade-in">
          {/* Add New Prayer Composer */}
          <div className="editorial-card p-6 space-y-4">
            <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
              Add a Prayer or Gratitude Entry
            </h2>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(CATEGORY_META) as PrayerCategory[]).map((cat) => {
                const active = prayerCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPrayerCategory(cat)}
                    className="rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--sage-soft)' : 'var(--bg)',
                      borderColor: active ? 'var(--sage)' : 'var(--border)',
                      color: active ? 'var(--sage-strong)' : 'var(--ink-secondary)',
                    }}
                  >
                    {CATEGORY_META[cat].label}
                  </button>
                );
              })}
            </div>

            <input
              id="prayer-title-input"
              type="text"
              value={prayerTitle}
              onChange={(e) => setPrayerTitle(e.target.value)}
              placeholder="Short title (e.g., Wisdom for this week, Gratitude for family)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
            />
            <textarea
              id="prayer-body-input"
              rows={3}
              value={prayerBody}
              onChange={(e) => setPrayerBody(e.target.value)}
              placeholder="Write your prayer honestly..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)] leading-relaxed"
            />
            <div className="flex justify-end">
              <button
                id="save-prayer-btn"
                type="button"
                disabled={!prayerBody.trim()}
                onClick={handleAddPrayer}
                className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-45"
                style={{ backgroundColor: 'var(--sage)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                Save Prayer (+15 XP)
              </button>
            </div>
          </div>

          {/* Filter Strip */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { value: 'all', label: 'All' },
                { value: 'active', label: 'Praying' },
                { value: 'answered', label: 'Answered' },
                { value: 'gratitude', label: 'Gratitude' },
                { value: 'guidance', label: 'Guidance' },
                { value: 'intercession', label: 'Intercession' },
                { value: 'lament', label: 'Lament' },
              ] as const
            ).map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setPrayerFilter(f.value)}
                className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                  prayerFilter === f.value
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)] font-semibold'
                    : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Prayer List */}
          {filteredPrayers.length === 0 ? (
            <div className="editorial-card p-8 text-center space-y-2">
              <Heart className="h-7 w-7 mx-auto text-[var(--ink-muted)]" />
              <p className="font-serif-editorial text-lg text-[var(--ink)]">
                Your prayer notebook is quiet and ready.
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Add your first prayer or gratitude entry above—it stays private on your device.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPrayers.map((prayer) => (
                <article
                  key={prayer.id}
                  className="editorial-card p-5 space-y-2.5"
                  style={{
                    borderColor: prayer.answered ? 'var(--sage-border)' : undefined,
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-mono-meta font-semibold border"
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            color: 'var(--ink-secondary)',
                            borderColor: 'var(--border)',
                          }}
                        >
                          {CATEGORY_META[prayer.category].label}
                        </span>
                        <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                          {new Date(prayer.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        {prayer.answered && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono-meta font-semibold"
                            style={{
                              backgroundColor: 'var(--sage-soft)',
                              color: 'var(--sage-strong)',
                            }}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Answered
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif-editorial text-lg font-medium text-[var(--ink)]">
                        {prayer.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => togglePrayerAnswered(prayer.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5 text-[var(--sage)]" />
                        {prayer.answered ? 'Reopen' : 'Mark Answered'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePrayer(prayer.id)}
                        className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                        aria-label="Delete prayer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)] whitespace-pre-wrap prose-editorial">
                    {prayer.body}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =================================================================
          TAB 3: COMPILED REFLECTION & LECTIO ARCHIVE
         ================================================================= */}
      {tab === 'archive' && (
        <section className="space-y-4 animate-fade-in">
          <div className="relative">
            <Search className="h-4 w-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={archiveQuery}
              onChange={(e) => setArchiveQuery(e.target.value)}
              placeholder="Search your past reflections and Lectio meditations..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          {compiledJournal.length === 0 ? (
            <div className="editorial-card p-8 text-center space-y-2">
              <BookHeart className="h-7 w-7 mx-auto text-[var(--ink-muted)]" />
              <p className="font-serif-editorial text-lg text-[var(--ink)]">
                Your reflection journal will grow here automatically.
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Save a Guided Meditation above or write a Heart Reflection during Today’s Reading.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {compiledJournal.map((entry) => (
                <article key={entry.id} className="editorial-card p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-strong)]">
                        {entry.title}
                      </span>
                      <div className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                        {entry.subtitle}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToSession(entry.sessionNumber)}
                      className="text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] underline underline-offset-2 cursor-pointer"
                    >
                      Open Session {entry.sessionNumber}
                    </button>
                  </div>
                  <p className="text-sm text-[var(--ink)] whitespace-pre-wrap prose-editorial">
                    {entry.body}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
