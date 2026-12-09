import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Feather,
  Flame,
  Shield,
  Sparkles,
} from 'lucide-react';
import type { ReaderMode } from '../types';
import { ERA_BY_ID } from '../data/eras';
import {
  formatSessionSummaryEs,
  getSessionByNumber,
  getSessionsForWeek,
} from '../data/scheduleEngine';
import { getVideosForSession } from '../data/bibleProjectRegistry';
import { getStudyGuideForSession } from '../data/studyGuides';
import { formatIsoShortDate } from '../lib/dateUtils';
import { useApp } from '../context/useApp';
import { BibleProjectCard } from '../components/BibleProjectCard';
import { BilingualBridgeDrawer } from '../components/BilingualTooltip';
import { FocusTimer } from '../components/FocusTimer';
import { Rvr60PassageCard } from '../components/Rvr60PassageCard';
import { AiGuideModal } from '../components/AiGuideModal';

type RitualStep = 1 | 2 | 3 | 4;

const STEPS: Array<{ num: RitualStep; label: string; short: string }> = [
  { num: 1, label: 'Context', short: 'Context' },
  { num: 2, label: 'Read RVR60', short: 'Read' },
  { num: 3, label: 'Debrief', short: 'Debrief' },
  { num: 4, label: 'Done', short: 'Done' },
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
    { value: 'deep_link', label: 'Deep-Link' },
    { value: 'physical', label: 'Physical' },
    { value: 'api_bible', label: 'Inline API' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Minimal Editorial Header */}
      <header className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-meta text-xs text-[var(--ink-secondary)]">
            <span className="font-semibold text-[var(--accent-strong)]">
              Session {session.sessionNumber}/260
            </span>
            <span className="text-[var(--border-strong)]">·</span>
            <span>Week {session.weekNumber}</span>
            <span className="text-[var(--border-strong)]">·</span>
            <span>{era.title}</span>
            <span className="text-[var(--border-strong)]">·</span>
            <span>~{session.estimatedMinutes}m</span>
            {progress.completed && (
              <>
                <span className="text-[var(--border-strong)]">·</span>
                <span className="text-[var(--sage-strong)] font-medium">
                  {completedDateLabel ? `Done ${completedDateLabel}` : 'Done'}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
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
          <h1 className="font-serif-editorial text-2xl sm:text-4xl font-medium tracking-tight text-[var(--ink)] leading-[1.15]">
            {guide.title}
          </h1>
          <p className="mt-1.5 font-mono-meta text-xs sm:text-sm text-[var(--sage-strong)]">
            {formatSessionSummaryEs(session)}
          </p>
        </div>

        {/* Clean Single-Row Stepper */}
        <nav
          aria-label="Daily Ritual Steps"
          className="grid grid-cols-4 gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-1"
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
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs font-medium transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[var(--surface)] text-[var(--ink)] font-semibold shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {isDone && !isCurrent ? (
                  <Check className="h-3.5 w-3.5 text-[var(--sage)] shrink-0" />
                ) : (
                  <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                    {s.num}
                  </span>
                )}
                <span className="hidden sm:inline truncate">{s.label}</span>
                <span className="sm:hidden truncate">{s.short}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* STEP 1: CONTEXT */}
      {step === 1 && (
        <section className="space-y-5 animate-fade-in" aria-label="Step 1: Context">
          <div className="editorial-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                {guide.primaryGenre}
              </span>
              {!guide.isCurated && (
                <button
                  id="open-ai-guide-btn"
                  type="button"
                  onClick={() => setAiModalOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-strong)] hover:underline cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {progress.customAiGuide ? 'Deep Guide' : 'AI Guide'}
                </button>
              )}
            </div>

            <div className="space-y-2.5 prose-editorial text-[15px] text-[var(--ink)]">
              <p>{guide.bigStoryContext[0]}</p>
              <p className="text-[var(--ink-secondary)]">{guide.bigStoryContext[1]}</p>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--border)]">
              <h2 className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Watch For
              </h2>
              <ul className="space-y-2">
                {guide.watchFor.map((cue, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[var(--ink)] prose-editorial"
                  >
                    <span className="font-mono-meta text-xs text-[var(--accent-strong)] mt-0.5">
                      {idx + 1}.
                    </span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Progressive Disclosure: Genre Tip + Cultural Background */}
            <div className="pt-3 border-t border-[var(--border)]">
              <button
                id="go-deeper-toggle"
                type="button"
                onClick={() => setGoDeeperOpen((v) => !v)}
                aria-expanded={goDeeperOpen}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              >
                {goDeeperOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
                Genre tip &amp; background
              </button>
              {goDeeperOpen && (
                <div className="mt-3 space-y-2.5 text-sm text-[var(--ink-secondary)] prose-editorial animate-fade-in">
                  <p>
                    <strong className="text-[var(--ink)]">{guide.primaryGenre}:</strong>{' '}
                    {guide.genreTip}
                  </p>
                  <p>{guide.goDeeperNote}</p>
                </div>
              )}
            </div>

            {progress.customAiGuide && (
              <div className="pt-3 border-t border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-strong)]">
                    Saved AI Guide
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

          {videos.length > 0 && (
            <div className="space-y-3">
              {videos.map((video) => (
                <BibleProjectCard key={video.id} video={video} />
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <button
              id="step1-continue-btn"
              type="button"
              onClick={() => handleGoStep(2)}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              Read in RVR60
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 2: READ IN RVR60 */}
      {step === 2 && (
        <section className="space-y-5 animate-fade-in" aria-label="Step 2: Read in RVR60">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5">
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

            <div className="flex items-center gap-2.5">
              <span className="font-mono-meta text-xs text-[var(--ink-secondary)]">
                {checkedCount}/{session.allChapters.length}
              </span>
              {!allChaptersChecked && (
                <button
                  id="check-all-chapters-btn"
                  type="button"
                  onClick={() => checkAllSessionChapters(session.sessionNumber)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5 text-[var(--sage)]" />
                  Mark all
                </button>
              )}
            </div>
          </div>

          <FocusTimer
            initialLoggedSeconds={progress.readingSecondsSpent}
            onLogSeconds={(delta) => addReadingSeconds(session.sessionNumber, delta)}
          />

          <div className="space-y-3.5">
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

            {session.selahPause && (
              <article
                className="rounded-2xl border p-5"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                <div className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-strong)]">
                  {session.selahPause.subtitle}
                </div>
                <h3 className="font-serif-editorial text-xl font-medium text-[var(--ink)] mt-0.5">
                  {session.selahPause.title}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] mt-1 prose-editorial">
                  {session.selahPause.prompt}
                </p>
              </article>
            )}
          </div>

          <BilingualBridgeDrawer terms={guide.bilingualBridge} />

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => handleGoStep(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-4 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Context
            </button>
            <button
              id="step2-continue-btn"
              type="button"
              onClick={() => handleGoStep(3)}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-strong)' }}
            >
              Debrief
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 3: DEBRIEF */}
      {step === 3 && (
        <section className="space-y-5 animate-fade-in" aria-label="Step 3: Debrief">
          <div className="editorial-card p-6 space-y-4">
            <blockquote
              className="border-l-2 pl-4 py-0.5"
              style={{ borderColor: 'var(--accent)' }}
            >
              <p className="font-serif-editorial text-xl italic text-[var(--ink)] leading-snug">
                “{guide.keyTakeaway}”
              </p>
            </blockquote>
            <p className="text-sm text-[var(--ink-secondary)] prose-editorial">
              {guide.bigStoryConnection}
            </p>
          </div>

          {/* Head Check */}
          <div className="editorial-card p-6 space-y-4">
            <h2 className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
              Head Check
            </h2>
            <p className="text-sm sm:text-[15px] font-medium text-[var(--ink)] prose-editorial">
              {guide.comprehensionCheck.question}
            </p>

            <div className="space-y-2">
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
              <p className="text-sm text-[var(--ink-secondary)] prose-editorial pt-1 animate-fade-in">
                <strong className="text-[var(--ink)]">
                  {progress.quizCorrect ? 'Correct — ' : 'Key insight: '}
                </strong>
                {guide.comprehensionCheck.explanation}
              </p>
            )}
          </div>

          {/* Heart Reflection */}
          <div className="editorial-card p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--sage-strong)] font-semibold">
                Heart Reflection
              </h2>
              <span className="font-mono-meta text-[11px] text-[var(--sage-strong)]">
                {justSavedNote ? 'Saved' : progress.reflectionText ? 'Auto-saved' : ''}
              </span>
            </div>

            <p className="font-serif-editorial italic text-[15px] text-[var(--ink)] prose-editorial">
              {guide.reflectionPrompt}
            </p>

            <textarea
              id="session-reflection-input"
              rows={4}
              value={progress.reflectionText}
              onChange={(e) => handleReflectionChange(e.target.value)}
              placeholder="Write a brief note or prayer..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] leading-relaxed focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => handleGoStep(2)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-4 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Read
            </button>
            <button
              id="complete-session-btn"
              type="button"
              onClick={handleCompleteAndAdvanceStep}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              <CheckCircle2 className="h-4 w-4" />
              {progress.completed ? 'Summary' : `Complete Session ${session.sessionNumber}`}
            </button>
          </div>
        </section>
      )}

      {/* STEP 4: COMPLETE */}
      {step === 4 && (
        <section className="animate-fade-in" aria-label="Step 4: Completed">
          <div className="editorial-card p-6 sm:p-8 text-center space-y-6">
            <div className="space-y-2 max-w-md mx-auto">
              <div className="mx-auto h-11 w-11 rounded-2xl flex items-center justify-center bg-[var(--sage-soft)] text-[var(--sage-strong)]">
                <Feather className="h-5 w-5" />
              </div>
              <h2 className="font-serif-editorial text-3xl font-medium text-[var(--ink)]">
                Session {session.sessionNumber} Complete
              </h2>
              <p className="font-mono-meta text-xs text-[var(--ink-secondary)]">
                {completedSessionsCount}/260 sessions · {completedChaptersCount.toLocaleString()}/1,189 chapters
              </p>
              <button
                type="button"
                onClick={() => setStreakDrawerOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-1 font-mono-meta text-xs font-medium text-[var(--accent-strong)] cursor-pointer"
              >
                <Flame className="h-3.5 w-3.5" />
                {streak.currentStreak}d streak
                <span className="opacity-40">·</span>
                <Shield className="h-3.5 w-3.5 text-[var(--sage-strong)]" />
                <span className="text-[var(--sage-strong)]">
                  {streak.protectorsAvailable}/{streak.maxProtectors}
                </span>
              </button>
            </div>

            {isCurrentWeekUnlocked && (
              <div
                id="weekly-review-unlocked-banner"
                className="max-w-md mx-auto rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 flex items-center justify-between gap-3 text-left"
              >
                <span className="text-xs font-semibold text-[var(--accent-strong)]">
                  Week {session.weekNumber} Quiz unlocked
                </span>
                <button
                  id="go-to-weekly-review-btn"
                  type="button"
                  onClick={() => navigate('review', { reviewTab: 'weekly' })}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white shrink-0 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-strong)' }}
                >
                  Open
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}

            <div className="max-w-md mx-auto flex flex-wrap justify-center gap-2">
              <button
                id="post-session-study-cards-btn"
                type="button"
                onClick={() => navigate('review', { reviewTab: 'cards' })}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-4 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                Review Cards
              </button>
              <button
                id="post-session-reflect-pray-btn"
                type="button"
                onClick={() => navigate('reflect')}
                className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)] px-4 py-2 text-xs font-medium text-[var(--sage-strong)] cursor-pointer"
              >
                Reflect &amp; Pray
              </button>
              {nextSession && (
                <button
                  id="advance-next-session-btn"
                  type="button"
                  onClick={() => setActiveSessionNumber(nextSession.sessionNumber)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--sage)' }}
                >
                  Next: S{nextSession.sessionNumber}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-center gap-4 text-xs text-[var(--ink-muted)]">
              <button
                type="button"
                onClick={() => handleGoStep(3)}
                className="hover:text-[var(--ink)] cursor-pointer"
              >
                Edit notes
              </button>
              {progress.completed && (
                <button
                  type="button"
                  onClick={() => uncompleteSession(session.sessionNumber)}
                  className="hover:text-[var(--ink)] cursor-pointer"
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
