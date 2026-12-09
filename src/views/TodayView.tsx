import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  Eye,
  Feather,
  Flame,
  Heart,
  Lightbulb,
  Shield,
  Sparkles,
} from 'lucide-react';
import type { ReaderMode } from '../types';
import { ERA_BY_ID } from '../data/eras';
import {
  formatSessionSummaryEn,
  formatSessionSummaryEs,
  getSessionByNumber,
  getSessionsForWeek,
} from '../data/scheduleEngine';
import { getVideosForSession } from '../data/bibleProjectRegistry';
import { getStudyGuideForSession } from '../data/studyGuides';
import { formatIsoShortDate } from '../lib/dateUtils';
import { useApp } from '../context/useApp';
import { LanguagePill } from '../components/LanguagePill';
import { BibleProjectCard } from '../components/BibleProjectCard';
import { BilingualBridgeDrawer } from '../components/BilingualTooltip';
import { FocusTimer } from '../components/FocusTimer';
import { Rvr60PassageCard } from '../components/Rvr60PassageCard';
import { ProgressRing } from '../components/ProgressRing';
import { AiGuideModal } from '../components/AiGuideModal';

type RitualStep = 1 | 2 | 3 | 4;

const STEPS: Array<{ num: RitualStep; label: string; short: string; lang: 'en' | 'es' }> = [
  { num: 1, label: 'Pre-Flight', short: 'Context', lang: 'en' },
  { num: 2, label: 'Read in RVR60', short: 'Read ES', lang: 'es' },
  { num: 3, label: 'Head & Heart', short: 'Debrief', lang: 'en' },
  { num: 4, label: 'Complete', short: 'Done', lang: 'en' },
];

export function TodayView() {
  const {
    state,
    activeSessionNumber,
    setActiveSessionNumber,
    getSessionProgress,
    toggleChapterChecked,
    checkAllSessionChapters,
    recordQuizAnswer,
    saveReflection,
    addReadingSeconds,
    completeSession,
    uncompleteSession,
    updateSettings,
    completedSessionsCount,
    completedChaptersCount,
    streak,
    setStreakDrawerOpen,
    navigate,
  } = useApp();

  const session = useMemo(
    () => getSessionByNumber(activeSessionNumber),
    [activeSessionNumber]
  );
  const era = ERA_BY_ID[session.eraId];
  const guide = useMemo(() => getStudyGuideForSession(session), [session]);
  const videos = useMemo(
    () => getVideosForSession(session, guide.suggestedThemeVideoId),
    [session, guide.suggestedThemeVideoId]
  );
  const progress = getSessionProgress(session.sessionNumber);

  const [step, setStep] = useState<RitualStep>(1);
  const [goDeeperOpen, setGoDeeperOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [justSavedNote, setJustSavedNote] = useState(false);

  const completedDateLabel = progress.completed
    ? formatIsoShortDate(progress.completedAt)
    : null;

  const allChaptersChecked = session.allChapters.every((ch) =>
    progress.checkedChapterKeys.includes(ch.key)
  );
  const checkedCount = session.allChapters.filter((ch) =>
    progress.checkedChapterKeys.includes(ch.key)
  ).length;

  const nextSession =
    session.sessionNumber < 260 ? getSessionByNumber(session.sessionNumber + 1) : null;

  // Check if this week's consolidation is now unlocked (all 5 sessions in this week completed)
  const weekSessions = getSessionsForWeek(session.weekNumber);
  const isCurrentWeekUnlocked = weekSessions.every(
    (ws) => state.sessions[ws.sessionNumber]?.completed
  );

  const handleReflectionChange = (val: string) => {
    saveReflection(session.sessionNumber, val);
    setJustSavedNote(true);
    window.setTimeout(() => setJustSavedNote(false), 1200);
  };

  const handleCompleteAndAdvanceStep = () => {
    completeSession(session.sessionNumber);
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoStep = (nextStep: RitualStep) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const readerModes: Array<{ value: ReaderMode; label: string }> = [
    { value: 'deep_link', label: 'Deep-Link RVR60' },
    { value: 'physical', label: 'Physical Bible' },
    { value: 'api_bible', label: 'API.Bible Inline' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Editorial Session Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-meta text-xs font-semibold text-[var(--accent-strong)]">
              Week {session.weekNumber}
            </span>
            <span className="text-[var(--border-strong)]">•</span>
            <span className="font-mono-meta text-xs text-[var(--ink-secondary)]">
              Session {session.sessionNumber} / 260
            </span>
            <span className="text-[var(--border-strong)]">•</span>
            <span className="font-mono-meta text-xs text-[var(--ink-muted)]">
              Part {session.dayOfWeek} of 5
            </span>
          </div>

          {/* Quiet Session Prev/Next Browser */}
          <div className="flex items-center gap-1.5">
            <button
              id="prev-session-btn"
              type="button"
              disabled={session.sessionNumber <= 1}
              onClick={() => setActiveSessionNumber(session.sessionNumber - 1)}
              className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Previous session"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              id="next-session-btn"
              type="button"
              disabled={session.sessionNumber >= 260}
              onClick={() => setActiveSessionNumber(session.sessionNumber + 1)}
              className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Next session"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)]">
              <Compass className="h-3.5 w-3.5 text-[var(--accent)]" />
              Era {era.number}: {era.title}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono-meta text-[11px] text-[var(--ink-secondary)]">
              <Clock className="h-3 w-3" />~{session.estimatedMinutes} min
            </span>
            <button
              id="today-streak-badge-btn"
              type="button"
              onClick={() => setStreakDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono-meta text-[11px] font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: streak.isActiveToday
                  ? 'var(--accent-soft)'
                  : 'var(--surface)',
                borderColor: streak.isActiveToday
                  ? 'var(--accent-border)'
                  : 'var(--border)',
                color: streak.isActiveToday
                  ? 'var(--accent-strong)'
                  : 'var(--ink-secondary)',
              }}
              title="Open Daily Rhythm & Streak Protectors"
            >
              <Flame className="h-3 w-3 text-[var(--accent)]" />
              <span>
                {streak.currentStreak > 0
                  ? `${streak.currentStreak}d streak`
                  : 'Start rhythm'}
              </span>
              <span className="opacity-40">·</span>
              <Shield className="h-3 w-3 text-[var(--sage-strong)]" />
              <span className="text-[var(--sage-strong)]">
                {streak.protectorsAvailable}/{streak.maxProtectors}
              </span>
            </button>
            {progress.completed && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-meta text-[11px] font-medium border"
                style={{
                  backgroundColor: 'var(--sage-soft)',
                  color: 'var(--sage-strong)',
                  borderColor: 'var(--sage-border)',
                }}
              >
                <CheckCircle2 className="h-3 w-3" />
                {completedDateLabel ? `Completed ${completedDateLabel}` : 'Completed'}
              </span>
            )}
          </div>

          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)] leading-[1.15]">
            {guide.title}
          </h1>
          <p className="mt-2 font-mono-meta text-xs sm:text-sm text-[var(--ink-secondary)]">
            {formatSessionSummaryEs(session)}{' '}
            <span className="text-[var(--ink-muted)]">
              ({formatSessionSummaryEn(session)})
            </span>
          </p>
        </div>

        {/* Smooth 4-Step Ritual Stepper */}
        <nav
          aria-label="Daily Ritual Steps"
          className="grid grid-cols-4 gap-2 pt-1"
        >
          {STEPS.map((s) => {
            const isCurrent = step === s.num;
            const isDone =
              (s.num === 2 && allChaptersChecked) ||
              (s.num === 4 && progress.completed) ||
              step > s.num;

            return (
              <button
                key={s.num}
                id={`ritual-step-btn-${s.num}`}
                type="button"
                onClick={() => handleGoStep(s.num)}
                aria-current={isCurrent ? 'step' : undefined}
                className="group text-left rounded-xl border px-3 py-2.5 transition-all cursor-pointer"
                style={{
                  backgroundColor: isCurrent ? 'var(--surface)' : 'var(--bg-subtle)',
                  borderColor: isCurrent
                    ? s.lang === 'es'
                      ? 'var(--sage)'
                      : 'var(--accent)'
                    : 'var(--border)',
                  boxShadow: isCurrent ? 'var(--shadow-card)' : 'none',
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="font-mono-meta text-[11px] font-semibold"
                    style={{
                      color: isCurrent
                        ? s.lang === 'es'
                          ? 'var(--sage-strong)'
                          : 'var(--accent-strong)'
                        : 'var(--ink-muted)',
                    }}
                  >
                    0{s.num}
                  </span>
                  {isDone && (
                    <Check
                      className="h-3.5 w-3.5"
                      style={{ color: 'var(--sage)' }}
                    />
                  )}
                </div>
                <div
                  className={`mt-0.5 text-xs sm:text-[13px] font-medium truncate ${
                    isCurrent ? 'text-[var(--ink)]' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  <span className="hidden sm:inline">{s.label}</span>
                  <span className="sm:hidden">{s.short}</span>
                </div>
              </button>
            );
          })}
        </nav>
      </header>

      {/* =================================================================
          STEP 1: PRE-FLIGHT (ENGLISH)
         ================================================================= */}
      {step === 1 && (
        <section className="space-y-5 animate-fade-in" aria-label="Step 1: Pre-Flight">
          {/* Context & Literary Lens Card */}
          <div className="editorial-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <LanguagePill lang="en" label="EN Study · Pre-Flight" />
                <span className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono-meta text-[11px] font-medium text-[var(--ink-secondary)]">
                  Genre: {guide.primaryGenre}
                </span>
              </div>
              {!guide.isCurated && (
                <button
                  id="open-ai-guide-btn"
                  type="button"
                  onClick={() => setAiModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-strong)] hover:opacity-90 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {progress.customAiGuide ? 'View / Edit Deep Guide' : 'Unlock Deep AI Guide'}
                </button>
              )}
            </div>

            {/* Where we are in the Big Story */}
            <div>
              <h2 className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                Where We Are in the Big Story
              </h2>
              <div className="space-y-2.5 prose-editorial text-[15px] text-[var(--ink)]">
                <p>{guide.bigStoryContext[0]}</p>
                <p className="text-[var(--ink-secondary)]">{guide.bigStoryContext[1]}</p>
              </div>
            </div>

            {/* How to Read This Genre micro-tip */}
            <div
              className="rounded-xl border p-4 flex items-start gap-3"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
              }}
            >
              <Lightbulb
                className="h-4.5 w-4.5 shrink-0 mt-0.5"
                style={{ color: 'var(--accent-strong)' }}
              />
              <div className="prose-editorial text-sm">
                <span className="font-semibold text-[var(--ink)]">
                  How to read {guide.primaryGenre}:{' '}
                </span>
                <span className="text-[var(--ink-secondary)]">{guide.genreTip}</span>
              </div>
            </div>

            {/* 2 Concrete Things to Watch For */}
            <div>
              <h2 className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-3 flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" />
                What to Watch For While Reading
              </h2>
              <ul className="space-y-2.5">
                {guide.watchFor.map((cue, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-[var(--ink)] prose-editorial"
                  >
                    <span
                      className="font-mono-meta text-[11px] font-semibold h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--accent-strong)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Progressive Disclosure: Go Deeper Accordion */}
            <div className="pt-2 border-t border-[var(--border)]">
              <button
                id="go-deeper-toggle"
                type="button"
                onClick={() => setGoDeeperOpen((v) => !v)}
                aria-expanded={goDeeperOpen}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-strong)] hover:underline underline-offset-4 cursor-pointer"
              >
                {goDeeperOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
                Go Deeper: Cultural &amp; Literary Background
              </button>
              {goDeeperOpen && (
                <p className="mt-2.5 text-sm text-[var(--ink-secondary)] prose-editorial animate-fade-in">
                  {guide.goDeeperNote}
                </p>
              )}
            </div>

            {/* Custom Saved AI Guide (for Sessions 11-260) */}
            {progress.customAiGuide && (
              <div className="pt-4 border-t border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-strong)]">
                    Saved Deep Study Guide
                  </span>
                  <button
                    type="button"
                    onClick={() => setAiModalOpen(true)}
                    className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
                <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-4 text-sm text-[var(--ink)] whitespace-pre-wrap prose-editorial">
                  {progress.customAiGuide}
                </div>
              </div>
            )}
          </div>

          {/* BibleProject Contextual Videos */}
          {videos.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
                  BibleProject Companion {videos.length > 1 ? 'Videos' : 'Video'}
                </h2>
                <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                  {session.newBookIds.length > 0
                    ? 'Triggered for new book / genre'
                    : 'Contextual theme study'}
                </span>
              </div>
              <div className="space-y-3">
                {videos.map((video) => (
                  <BibleProjectCard key={video.id} video={video} />
                ))}
              </div>
            </div>
          )}

          {/* Step 1 Footer CTA */}
          <div className="flex justify-end pt-2">
            <button
              id="step1-continue-btn"
              type="button"
              onClick={() => handleGoStep(2)}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              Step 2: Read Today’s Passages in RVR60
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* =================================================================
          STEP 2: READ IN RVR60 (SPANISH)
         ================================================================= */}
      {step === 2 && (
        <section className="space-y-5 animate-fade-in" aria-label="Step 2: Read in RVR60">
          {/* Reader Mode Switcher + Checklist Status */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
              {readerModes.map((m) => {
                const active = state.settings.readerMode === m.value;
                return (
                  <button
                    key={m.value}
                    id={`reader-mode-${m.value}`}
                    type="button"
                    onClick={() => updateSettings({ readerMode: m.value })}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--sage-soft)] text-[var(--sage-strong)] font-semibold'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono-meta text-xs text-[var(--ink-secondary)]">
                {checkedCount} / {session.allChapters.length} chapters checked
              </span>
              {!allChaptersChecked && (
                <button
                  id="check-all-chapters-btn"
                  type="button"
                  onClick={() => checkAllSessionChapters(session.sessionNumber)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5 text-[var(--sage)]" />
                  Mark all read
                </button>
              )}
            </div>
          </div>

          {/* Calm Focus Timer */}
          <FocusTimer
            initialLoggedSeconds={progress.readingSecondsSpent}
            onLogSeconds={(delta) => addReadingSeconds(session.sessionNumber, delta)}
          />

          {/* Passage Cards: OT + NT + Optional Psalm */}
          <div className="space-y-4">
            {session.otPassages.map((passage) => (
              <Rvr60PassageCard
                key={`${passage.track}-${passage.bookId}`}
                sessionNumber={session.sessionNumber}
                passage={passage}
                checkedKeys={progress.checkedChapterKeys}
                onToggleChapter={(key) => toggleChapterChecked(session.sessionNumber, key)}
              />
            ))}

            <Rvr60PassageCard
              sessionNumber={session.sessionNumber}
              passage={session.ntPassage}
              checkedKeys={progress.checkedChapterKeys}
              onToggleChapter={(key) => toggleChapterChecked(session.sessionNumber, key)}
            />

            {session.psalmPassage && (
              <Rvr60PassageCard
                sessionNumber={session.sessionNumber}
                passage={session.psalmPassage}
                checkedKeys={progress.checkedChapterKeys}
                onToggleChapter={(key) => toggleChapterChecked(session.sessionNumber, key)}
              />
            )}

            {/* Contemplative Selah Pause Milestone Card (on the 6 pause slots) */}
            {session.selahPause && (
              <article
                className="rounded-2xl border p-5"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                <div className="flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-strong)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {session.selahPause.subtitle} · Contemplative Pause
                </div>
                <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)] mt-1">
                  {session.selahPause.title}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] mt-1.5 prose-editorial">
                  {session.selahPause.prompt}
                </p>
              </article>
            )}
          </div>

          {/* Bilingual Bridge Glossary Drawer */}
          <BilingualBridgeDrawer terms={guide.bilingualBridge} />

          {/* Step 2 Footer Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => handleGoStep(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Pre-Flight
            </button>
            <button
              id="step2-continue-btn"
              type="button"
              onClick={() => handleGoStep(3)}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-strong)' }}
            >
              Step 3: Head &amp; Heart Debrief
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* =================================================================
          STEP 3: HEAD & HEART DEBRIEF (ENGLISH)
         ================================================================= */}
      {step === 3 && (
        <section className="space-y-5 animate-fade-in" aria-label="Step 3: Head & Heart Debrief">
          {/* Key Takeaway & Big Story Thread */}
          <div className="editorial-card p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <LanguagePill lang="en" label="EN Study · Head & Heart" />
              <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                Consolidate what you read
              </span>
            </div>

            <blockquote
              className="border-l-2 pl-4 py-1"
              style={{ borderColor: 'var(--accent)' }}
            >
              <p className="font-serif-editorial text-xl sm:text-2xl italic text-[var(--ink)] leading-snug">
                “{guide.keyTakeaway}”
              </p>
            </blockquote>

            <div>
              <h2 className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                Big Story Connection
              </h2>
              <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] prose-editorial">
                {guide.bigStoryConnection}
              </p>
            </div>
          </div>

          {/* HEAD: 1 Interactive Comprehension Check */}
          <div className="editorial-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <span
                className="h-7 w-7 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
              >
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-editorial text-lg font-medium text-[var(--ink)]">
                  Head Check · Active Recall
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  One calm question to lock in today’s storyline.
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] font-medium text-[var(--ink)] prose-editorial">
              {guide.comprehensionCheck.question}
            </p>

            <div className="space-y-2.5">
              {guide.comprehensionCheck.options.map((option, idx) => {
                const selected = progress.quizSelectedIndex === idx;
                const answered = progress.quizSelectedIndex !== undefined;
                const isCorrectOption = idx === guide.comprehensionCheck.correctIndex;

                let borderColor = 'var(--border)';
                let bgColor = 'var(--bg)';
                if (answered) {
                  if (isCorrectOption) {
                    borderColor = 'var(--sage)';
                    bgColor = 'var(--sage-soft)';
                  } else if (selected && !isCorrectOption) {
                    borderColor = 'var(--accent)';
                    bgColor = 'var(--accent-soft)';
                  }
                }

                return (
                  <button
                    key={idx}
                    id={`quiz-option-${idx}`}
                    type="button"
                    onClick={() =>
                      recordQuizAnswer(
                        session.sessionNumber,
                        idx,
                        idx === guide.comprehensionCheck.correctIndex
                      )
                    }
                    className="w-full text-left rounded-xl border px-4 py-3 text-sm transition-colors flex items-start gap-3 cursor-pointer hover:border-[var(--border-strong)]"
                    style={{ borderColor, backgroundColor: bgColor }}
                  >
                    <span className="font-mono-meta text-xs font-semibold text-[var(--ink-muted)] mt-0.5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="text-[var(--ink)] flex-1">{option}</span>
                    {answered && isCorrectOption && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[var(--sage)]" />
                    )}
                  </button>
                );
              })}
            </div>

            {progress.quizSelectedIndex !== undefined && (
              <div
                className="rounded-xl border p-4 text-sm animate-fade-in"
                style={{
                  backgroundColor: progress.quizCorrect ? 'var(--sage-soft)' : 'var(--accent-soft)',
                  borderColor: progress.quizCorrect ? 'var(--sage-border)' : 'var(--accent-border)',
                }}
              >
                <p className="font-semibold text-[var(--ink)]">
                  {progress.quizCorrect
                    ? 'Spot on — well noticed.'
                    : 'Good try — here is the key insight:'}
                </p>
                <p className="text-[var(--ink-secondary)] mt-1 prose-editorial">
                  {guide.comprehensionCheck.explanation}
                </p>
              </div>
            )}
          </div>

          {/* HEART: Private Reflection Journal (auto-saved) */}
          <div className="editorial-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-7 w-7 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: 'var(--sage-soft)', color: 'var(--sage-strong)' }}
                >
                  <Heart className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-serif-editorial text-lg font-medium text-[var(--ink)]">
                    Heart Reflection · Private Journal
                  </h2>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    Saved locally on your device and compiled in your Weekly Consolidation.
                  </p>
                </div>
              </div>
              <span className="font-mono-meta text-[11px] text-[var(--sage-strong)]">
                {justSavedNote ? 'Saved' : progress.reflectionText ? 'Auto-saved' : ''}
              </span>
            </div>

            <p className="text-sm sm:text-[15px] text-[var(--ink)] prose-editorial font-serif-editorial italic">
              {guide.reflectionPrompt}
            </p>

            <textarea
              id="session-reflection-input"
              rows={5}
              value={progress.reflectionText}
              onChange={(e) => handleReflectionChange(e.target.value)}
              placeholder="Write a few quiet sentences in English or Spanish... (e.g., a verse that stood out, a Spanish word you want to remember, or a prayer)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] leading-relaxed focus:border-[var(--accent)]"
            />
          </div>

          {/* Step 3 Footer Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => handleGoStep(2)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Reading
            </button>
            <button
              id="complete-session-btn"
              type="button"
              onClick={handleCompleteAndAdvanceStep}
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              <CheckCircle2 className="h-4 w-4" />
              {progress.completed ? 'View Completion Summary' : `Complete Session ${session.sessionNumber}`}
            </button>
          </div>
        </section>
      )}

      {/* =================================================================
          STEP 4: COMPLETE SESSION (CALM CELEBRATION)
         ================================================================= */}
      {step === 4 && (
        <section className="space-y-5 animate-fade-in" aria-label="Step 4: Session Completed">
          <div className="editorial-card p-6 sm:p-8 text-center space-y-5">
            <div
              className="mx-auto h-14 w-14 rounded-2xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--sage-soft)',
                color: 'var(--sage-strong)',
                border: '1px solid var(--sage-border)',
              }}
            >
              <Feather className="h-7 w-7" />
            </div>

            <div className="space-y-2 max-w-lg mx-auto">
              <p className="font-mono-meta text-xs uppercase tracking-widest text-[var(--sage-strong)]">
                Selah · Pause &amp; Rest
              </p>
              <h2 className="font-serif-editorial text-3xl font-medium text-[var(--ink)]">
                Session {session.sessionNumber} Complete
              </h2>
              <p className="text-sm text-[var(--ink-secondary)]">
                You read{' '}
                <strong className="text-[var(--ink)]">
                  {session.allChapters.length} chapters
                </strong>{' '}
                in Reina-Valera 1960 ({formatSessionSummaryEs(session)}). Steady, unhurried faithfulness compounds across the year.
              </p>
            </div>

            <div className="flex flex-wrap justify-center items-center gap-3 pt-1">
              <div className="editorial-card-subtle px-5 py-4">
                <ProgressRing
                  completedSessions={completedSessionsCount}
                  completedChapters={completedChaptersCount}
                  size={64}
                  strokeWidth={5}
                />
              </div>
              <button
                type="button"
                onClick={() => setStreakDrawerOpen(true)}
                className="editorial-card-subtle px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 font-mono-meta text-[11px] font-semibold text-[var(--accent-strong)]">
                  <Flame className="h-4 w-4" />
                  {streak.currentStreak}-Day Rhythm Active
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-mono-meta text-xs text-[var(--sage-strong)]">
                  <Shield className="h-3.5 w-3.5" />
                  {streak.protectorsAvailable}/{streak.maxProtectors} Streak Protectors Ready
                </div>
                <div className="mt-1 text-[11px] text-[var(--ink-muted)]">
                  Tap to view 7-day rhythm →
                </div>
              </button>
            </div>

            {/* Connect into the other 2 Daily Practice Pillars */}
            <div className="max-w-lg mx-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              <button
                id="post-session-study-cards-btn"
                type="button"
                onClick={() => navigate('review', { reviewTab: 'cards' })}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] p-3.5 transition-colors cursor-pointer"
              >
                <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
                  Pillar 2 · Retain
                </div>
                <div className="text-sm font-semibold text-[var(--ink)] mt-0.5">
                  Review Study Cards →
                </div>
                <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                  Lock in today’s RVR60 terms with flashcards.
                </div>
              </button>

              <button
                id="post-session-reflect-pray-btn"
                type="button"
                onClick={() => navigate('reflect')}
                className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)]/70 hover:bg-[var(--sage-soft)] p-3.5 transition-colors cursor-pointer"
              >
                <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--sage-strong)] font-semibold">
                  Pillar 3 · Orar y Meditar
                </div>
                <div className="text-sm font-semibold text-[var(--ink)] mt-0.5">
                  Reflect &amp; Pray →
                </div>
                <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                  Guided Lectio Divina &amp; prayer notebook.
                </div>
              </button>
            </div>

            {/* Weekly Consolidation Unlocked Banner! */}
            {isCurrentWeekUnlocked && (
              <div
                id="weekly-review-unlocked-banner"
                className="max-w-lg mx-auto rounded-2xl border p-4 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                <div>
                  <div className="flex items-center gap-1.5 font-mono-meta text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-strong)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Week {session.weekNumber} Consolidation Unlocked
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] mt-1">
                    All 5 sessions of Week {session.weekNumber} are complete. Take your 3-question active-recall review and revisit your week’s journal.
                  </p>
                </div>
                <button
                  id="go-to-weekly-review-btn"
                  type="button"
                  onClick={() => navigate('review', { reviewTab: 'weekly' })}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-strong)' }}
                >
                  Open Week {session.weekNumber} Review
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Preview of Tomorrow's Session */}
            {nextSession && (
              <div className="max-w-lg mx-auto rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    Up Next · Week {nextSession.weekNumber}, Session {nextSession.sessionNumber}
                  </span>
                  <p className="font-serif-editorial text-lg font-medium text-[var(--ink)] mt-0.5">
                    {formatSessionSummaryEs(nextSession)}
                  </p>
                  <p className="font-mono-meta text-[11px] text-[var(--ink-secondary)]">
                    {formatSessionSummaryEn(nextSession)}
                  </p>
                </div>
                <button
                  id="advance-next-session-btn"
                  type="button"
                  onClick={() => setActiveSessionNumber(nextSession.sessionNumber)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shrink-0 cursor-pointer"
                  style={{ backgroundColor: 'var(--sage)' }}
                >
                  Session {nextSession.sessionNumber}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => handleGoStep(3)}
                className="text-[var(--ink-secondary)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
              >
                Edit reflection or debrief
              </button>
              {progress.completed && (
                <button
                  type="button"
                  onClick={() => uncompleteSession(session.sessionNumber)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Mark incomplete
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      <AiGuideModal
        session={session}
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
      />
    </div>
  );
}
