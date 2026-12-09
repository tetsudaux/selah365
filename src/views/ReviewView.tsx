import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Feather,
  Gamepad2,
  Layers,
  Library,
  Lock,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { ReviewTab } from '../types';
import {
  formatSessionSummaryEs,
  getSessionByNumber,
  getSessionsForWeek,
} from '../data/scheduleEngine';
import { getWeeklyReviewData } from '../data/weeklyReviews';
import {
  computeSessionScopedStudy,
  getScopedVideosWithSessionMeta,
  getUnlockedDrillsData,
  isCardUnlockedByCompletedSessions,
} from '../lib/completedScope';
import {
  buildSprintQuestionsForScope,
  getAvailableMatchTopics,
} from '../lib/reviewGames';
import { computeDeckStats } from '../lib/spacedRepetition';
import { useApp } from '../context/useApp';
import { StudyFlashcardsPanel } from '../components/StudyFlashcardsPanel';
import { InteractiveDrillsPanel } from '../components/InteractiveDrillsPanel';
import { LibraryView } from './LibraryView';

export function ReviewView() {
  const {
    state,
    reviewTab,
    setReviewTab,
    completedScope,
    unlockedStudyCards,
    nextUncompletedSessionNumber,
    unlockedReviewWeeks,
    uncompletedReviewWeeks,
    saveWeeklyReview,
    jumpToSession,
    gamification,
  } = useApp();

  // Quizlet-style Completed-Session Study Set filter (null = All Completed)
  const [selectedSessionRaw, setSelectedSessionRaw] = useState<number | null>(null);
  const selectedSession =
    selectedSessionRaw !== null &&
    completedScope.completedSessionNumbers.has(selectedSessionRaw)
      ? selectedSessionRaw
      : null;

  const activeScope = useMemo(
    () =>
      computeSessionScopedStudy(state.sessions, completedScope, selectedSession),
    [completedScope, selectedSession, state.sessions]
  );

  // Live counts for the active session scope (powers Study Set summary & Cards badge)
  const scopedCards = useMemo(
    () =>
      unlockedStudyCards.filter((card) =>
        isCardUnlockedByCompletedSessions(card, activeScope)
      ),
    [activeScope, unlockedStudyCards]
  );

  const scopedDeckStats = useMemo(
    () => computeDeckStats(scopedCards, state.cardMastery),
    [scopedCards, state.cardMastery]
  );

  const scopedVideosCount = useMemo(
    () => getScopedVideosWithSessionMeta(completedScope, selectedSession).length,
    [completedScope, selectedSession]
  );

  const scopedGamesCount = useMemo(() => {
    let count = 0;
    if (getAvailableMatchTopics(activeScope).length > 0) count += 1;
    if (buildSprintQuestionsForScope(activeScope, completedScope, 1).length > 0)
      count += 1;
    if (getUnlockedDrillsData(activeScope).canPlayTimeline) count += 1;
    return count;
  }, [activeScope, completedScope]);

  const selectedSessionPlan = useMemo(
    () => (selectedSession !== null ? getSessionByNumber(selectedSession) : null),
    [selectedSession]
  );

  // Weekly Consolidation selection (auto-syncs to selectedSession's week if completed)
  const defaultWeek = useMemo(() => {
    if (selectedSessionPlan && unlockedReviewWeeks.includes(selectedSessionPlan.weekNumber)) {
      return selectedSessionPlan.weekNumber;
    }
    if (uncompletedReviewWeeks.length > 0) return uncompletedReviewWeeks[0];
    if (unlockedReviewWeeks.length > 0) {
      return unlockedReviewWeeks[unlockedReviewWeeks.length - 1];
    }
    return null;
  }, [selectedSessionPlan, uncompletedReviewWeeks, unlockedReviewWeeks]);

  const [manualWeek, setManualWeek] = useState<number | null>(null);
  const [draftAnswersByWeek, setDraftAnswersByWeek] = useState<
    Record<number, Record<string, number>>
  >({});
  const [weeklyStepByWeek, setWeeklyStepByWeek] = useState<Record<number, number>>({});
  const [badgesOpen, setBadgesOpen] = useState(false);

  const selectedWeek =
    manualWeek !== null && unlockedReviewWeeks.includes(manualWeek)
      ? manualWeek
      : defaultWeek;

  const weekSessions = useMemo(
    () => (selectedWeek !== null ? getSessionsForWeek(selectedWeek) : []),
    [selectedWeek]
  );
  const reviewData = useMemo(
    () => (selectedWeek !== null ? getWeeklyReviewData(selectedWeek) : null),
    [selectedWeek]
  );

  const nextSessionWeek = useMemo(
    () => getSessionByNumber(nextUncompletedSessionNumber).weekNumber,
    [nextUncompletedSessionNumber]
  );
  const nextWeekCompletedCount = useMemo(
    () =>
      getSessionsForWeek(nextSessionWeek).filter((s) =>
        completedScope.completedSessionNumbers.has(s.sessionNumber)
      ).length,
    [completedScope.completedSessionNumbers, nextSessionWeek]
  );

  const savedReview = selectedWeek !== null ? state.weeklyReviews[selectedWeek] : undefined;
  const answers =
    selectedWeek !== null
      ? draftAnswersByWeek[selectedWeek] ?? savedReview?.answers ?? {}
      : {};

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (selectedWeek === null || !reviewData) return;

    const nextAnswers = { ...answers, [questionId]: optionIdx };
    setDraftAnswersByWeek((prev) => ({
      ...prev,
      [selectedWeek]: nextAnswers,
    }));

    const allAnsweredNow = reviewData.questions.every((q) => nextAnswers[q.id] !== undefined);
    const score = reviewData.questions.reduce(
      (acc, q) => acc + (nextAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );

    if (allAnsweredNow) {
      saveWeeklyReview(selectedWeek, {
        completed: true,
        completedAt: new Date().toISOString(),
        answers: nextAnswers,
        score,
      });
    }
  };

  const allAnswered = reviewData
    ? reviewData.questions.every((q) => answers[q.id] !== undefined)
    : false;
  const currentScore = reviewData
    ? reviewData.questions.reduce(
        (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
        0
      )
    : 0;

  const activeWeeklyStep =
    selectedWeek !== null && reviewData
      ? Math.min(weeklyStepByWeek[selectedWeek] ?? 0, reviewData.questions.length - 1)
      : 0;

  const weekJournals = weekSessions
    .map((s) => ({
      session: s,
      text: state.sessions[s.sessionNumber]?.reflectionText?.trim() ?? '',
    }))
    .filter((item) => item.text.length > 0);

  const tabs: Array<{
    id: ReviewTab;
    label: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'cards',
      label: 'Cards',
      badge: scopedDeckStats.dueToday > 0 ? `${scopedDeckStats.dueToday}` : undefined,
      icon: Layers,
    },
    {
      id: 'drills',
      label: 'Play',
      icon: Gamepad2,
    },
    {
      id: 'weekly',
      label: 'Weekly',
      badge:
        uncompletedReviewWeeks.length > 0
          ? `${uncompletedReviewWeeks.length}`
          : undefined,
      icon: Sparkles,
    },
    {
      id: 'library',
      label: 'Videos',
      badge: scopedVideosCount > 0 ? `${scopedVideosCount}` : undefined,
      icon: Library,
    },
  ];

  // Strict completed-sessions gate: nothing appears in Review until at least 1 session is completed
  if (completedScope.completedCount === 0) {
    return (
      <div className="space-y-6 animate-fade-in">
        <header>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
            Review
          </h1>
        </header>

        <section
          id="review-empty-state"
          className="editorial-card p-8 sm:p-10 text-center space-y-4"
        >
          <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-[var(--accent-strong)]" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
              Complete your first session to unlock Review
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              Flashcards, Match games, weekly challenges, and BibleProject videos appear here strictly for sessions you’ve completed.
            </p>
          </div>
          <div className="pt-1">
            <button
              id="review-start-first-session-btn"
              type="button"
              onClick={() => jumpToSession(nextUncompletedSessionNumber)}
              className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold text-white dark:text-[#111214] transition-opacity hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-strong)' }}
            >
              Start Session {nextUncompletedSessionNumber}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  const visibleSessionPills = completedScope.completedSessions.slice(-6);
  const visibleWeekPills = unlockedReviewWeeks.slice(-6);
  const currentWeeklyQuestion = reviewData ? reviewData.questions[activeWeeklyStep] : null;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Minimal Header */}
      <header className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
              Review
            </h1>
            <span className="font-mono-meta text-xs text-[var(--ink-muted)]">
              {completedScope.completedCount}{' '}
              {completedScope.completedCount === 1 ? 'session' : 'sessions'}
            </span>
          </div>

          <button
            id="review-badges-toggle-btn"
            type="button"
            onClick={() => setBadgesOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-3 py-1 font-mono-meta text-xs text-[var(--ink-secondary)] cursor-pointer"
          >
            <Award className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>{gamification.totalXp} XP</span>
            <span className="opacity-35">·</span>
            <span>
              {gamification.unlockedBadgesCount}/{gamification.badges.length} badges
            </span>
          </button>
        </div>

        {/* Progressive Disclosure: Rank & Badges Drawer */}
        {badgesOpen && (
          <div className="editorial-card p-4 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--ink)]">
                Level {gamification.rank.level} · {gamification.rank.title}
              </span>
              <span className="font-mono-meta text-[var(--ink-muted)]">
                {gamification.rank.nextMinXp
                  ? `${gamification.rank.nextMinXp - gamification.totalXp} XP to next`
                  : 'Max rank'}
              </span>
            </div>
            <div className="h-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${gamification.progressToNextPct}%`,
                  backgroundColor: 'var(--accent)',
                }}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {gamification.badges.map((badge) => (
                <span
                  key={badge.id}
                  title={badge.description}
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px]"
                  style={{
                    backgroundColor: badge.unlocked ? 'var(--sage-soft)' : 'var(--bg)',
                    borderColor: badge.unlocked ? 'var(--sage-border)' : 'var(--border)',
                    color: badge.unlocked ? 'var(--sage-strong)' : 'var(--ink-muted)',
                  }}
                >
                  {badge.unlocked ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Lock className="h-2.5 w-2.5" />
                  )}
                  {badge.title}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Clean 4-Tab Bar */}
        <div
          role="tablist"
          aria-label="Review sections"
          className="grid grid-cols-4 gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-1"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = reviewTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`review-subtab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setReviewTab(tab.id)}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 rounded-lg py-2 px-1.5 sm:px-2 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--surface)] text-[var(--ink)] font-semibold shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon className="hidden sm:block h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
                {tab.badge && (
                  <span className="font-mono-meta text-[10px] text-[var(--sage-strong)] shrink-0">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quizlet-Style Completed-Session Study Set Strip (Cards · Play · Videos) */}
        {reviewTab !== 'weekly' && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter Review by completed session"
              >
                <button
                  id="review-session-pill-all"
                  type="button"
                  onClick={() => setSelectedSessionRaw(null)}
                  className={`rounded-full border px-2.5 py-1 font-mono-meta text-[11px] font-medium transition-colors cursor-pointer ${
                    selectedSession === null
                      ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)] font-semibold'
                      : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
                  }`}
                >
                  All ({completedScope.completedCount})
                </button>

                {visibleSessionPills.map((sNum) => {
                  const isActive = selectedSession === sNum;
                  return (
                    <button
                      key={sNum}
                      id={`review-session-pill-${sNum}`}
                      type="button"
                      onClick={() => setSelectedSessionRaw(sNum)}
                      className={`rounded-full border px-2.5 py-1 font-mono-meta text-[11px] font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent)] font-semibold'
                          : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
                      }`}
                    >
                      S{sNum}
                    </button>
                  );
                })}
              </div>

              {completedScope.completedCount > 6 && (
                <select
                  id="review-session-select"
                  aria-label="Select any completed session"
                  value={selectedSession ?? ''}
                  onChange={(e) =>
                    setSelectedSessionRaw(e.target.value ? Number(e.target.value) : null)
                  }
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono-meta text-[11px] text-[var(--ink)]"
                >
                  <option value="">All completed ({completedScope.completedCount})</option>
                  {completedScope.completedSessions.map((sNum) => (
                    <option key={sNum} value={sNum}>
                      S{sNum} · {formatSessionSummaryEs(getSessionByNumber(sNum))}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Quiet 1-Line Study Set Summary when a single Session is selected */}
            {selectedSessionPlan && (
              <div
                id="review-session-summary-bar"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs animate-fade-in"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-mono-meta font-semibold text-[var(--accent-strong)]">
                    Session {selectedSessionPlan.sessionNumber}
                  </span>
                  <span className="text-[var(--ink-secondary)] truncate">
                    {formatSessionSummaryEs(selectedSessionPlan)}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 font-mono-meta text-[11px] text-[var(--ink-muted)] shrink-0">
                  <span>{scopedCards.length} cards</span>
                  <span>·</span>
                  <span>{scopedGamesCount} games</span>
                  <span>·</span>
                  <span>{scopedVideosCount} videos</span>
                  <button
                    type="button"
                    onClick={() => jumpToSession(selectedSessionPlan.sessionNumber)}
                    className="inline-flex items-center gap-0.5 text-[var(--accent-strong)] hover:underline cursor-pointer ml-1"
                  >
                    Open
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {/* TAB 1: QUIZLET-STYLE 3D FLIP STUDY CARDS */}
      {reviewTab === 'cards' && (
        <StudyFlashcardsPanel
          key={`cards-${selectedSession ?? 'all'}`}
          activeScope={activeScope}
          selectedSession={selectedSession}
          onLaunchMatch={() => setReviewTab('drills')}
        />
      )}

      {/* TAB 2: PLAY — MATCH BOARD, QUICK SPRINT & TIMELINE QUEST */}
      {reviewTab === 'drills' && (
        <InteractiveDrillsPanel
          activeScope={activeScope}
          fullCompletedScope={completedScope}
          selectedSession={selectedSession}
        />
      )}

      {/* TAB 3: WEEKLY STORY REPLAY & INTERACTIVE CHALLENGE (COMPLETED WEEKS ONLY) */}
      {reviewTab === 'weekly' && (
        <div className="space-y-5 animate-fade-in">
          {unlockedReviewWeeks.length === 0 || selectedWeek === null || !reviewData ? (
            <section
              id="weekly-empty-state"
              className="editorial-card p-6 sm:p-8 text-center space-y-3"
            >
              <Sparkles className="h-6 w-6 mx-auto text-[var(--accent)]" />
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
                  No completed weeks yet
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                  Weekly challenges unlock here once all 5 sessions of a week are complete.
                </p>
                <p className="font-mono-meta text-xs text-[var(--ink-muted)] pt-1">
                  Week {nextSessionWeek} · {nextWeekCompletedCount}/5 sessions completed
                </p>
              </div>
              <div className="pt-1">
                <button
                  id="weekly-continue-session-btn"
                  type="button"
                  onClick={() => jumpToSession(nextUncompletedSessionNumber)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white dark:text-[#111214] cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-strong)' }}
                >
                  Continue Session {nextUncompletedSessionNumber}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>
          ) : (
            <div className="space-y-5">
              {/* Completed Weeks Selector ONLY */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {visibleWeekPills.map((wk) => {
                    const wkDone = Boolean(state.weeklyReviews[wk]?.completed);
                    const isSelected = selectedWeek === wk;
                    return (
                      <button
                        key={wk}
                        id={`review-week-pill-${wk}`}
                        type="button"
                        onClick={() => setManualWeek(wk)}
                        className="inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono-meta text-xs font-medium transition-colors cursor-pointer"
                        style={{
                          backgroundColor: isSelected
                            ? 'var(--accent-soft)'
                            : wkDone
                            ? 'var(--sage-soft)'
                            : 'var(--surface)',
                          borderColor: isSelected
                            ? 'var(--accent)'
                            : wkDone
                            ? 'var(--sage-border)'
                            : 'var(--border)',
                          color: isSelected
                            ? 'var(--accent-strong)'
                            : wkDone
                            ? 'var(--sage-strong)'
                            : 'var(--ink-secondary)',
                        }}
                      >
                        {wkDone ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Sparkles className="h-3 w-3" />
                        )}
                        W{wk}
                      </button>
                    );
                  })}
                </div>

                {unlockedReviewWeeks.length > 6 && (
                  <select
                    id="review-week-select"
                    aria-label="Select a completed week"
                    value={selectedWeek}
                    onChange={(e) => setManualWeek(Number(e.target.value))}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono-meta text-xs text-[var(--ink)]"
                  >
                    {unlockedReviewWeeks.map((wk) => {
                      const done = Boolean(state.weeklyReviews[wk]?.completed);
                      return (
                        <option key={wk} value={wk}>
                          Week {wk} {done ? '✓' : '★'}
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>

              <section className="editorial-card p-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
                      {reviewData.title}
                    </h2>
                    <p className="font-mono-meta text-[11px] text-[var(--ink-muted)] mt-0.5">
                      Sessions S{(selectedWeek - 1) * 5 + 1}–S{selectedWeek * 5}
                    </p>
                  </div>
                  {savedReview?.completed && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--sage-border)] bg-[var(--sage-soft)] px-2.5 py-0.5 font-mono-meta text-xs font-semibold text-[var(--sage-strong)]">
                      <Trophy className="h-3 w-3" />
                      {savedReview.score}/{reviewData.questions.length}
                    </span>
                  )}
                </div>

                <p className="text-sm sm:text-[15px] text-[var(--ink)] prose-editorial">
                  {reviewData.storyRecap}
                </p>

                <blockquote
                  className="border-l-2 pl-4 py-0.5 text-sm text-[var(--ink-secondary)] prose-editorial"
                  style={{ borderColor: 'var(--accent)' }}
                >
                  <strong className="text-[var(--ink)]">OT ↔ NT Thread: </strong>
                  {reviewData.bigStoryThread}
                </blockquote>

                <div className="editorial-card-subtle p-3.5 flex items-start gap-2.5 text-xs sm:text-sm">
                  <BookMarked className="h-4 w-4 text-[var(--sage)] shrink-0 mt-0.5" />
                  <div className="prose-editorial space-y-0.5">
                    <div className="font-semibold text-[var(--ink)]">
                      {reviewData.spanishSpotlight.termEs}
                    </div>
                    <p className="text-[var(--ink-secondary)]">
                      {reviewData.spanishSpotlight.takeaway}
                    </p>
                  </div>
                </div>
              </section>

              {/* Playful 1-Card-at-a-Time Weekly Story Challenge */}
              {currentWeeklyQuestion && (
                <section className="editorial-card p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
                      Weekly Story Challenge
                    </h2>

                    {/* Interactive Step Dots */}
                    <div className="flex items-center gap-1.5">
                      {reviewData.questions.map((q, idx) => {
                        const ans = answers[q.id];
                        const isCur = idx === activeWeeklyStep;
                        const answered = ans !== undefined;
                        const right = answered && ans === q.correctIndex;
                        return (
                          <button
                            key={q.id}
                            id={`weekly-step-dot-${idx}`}
                            type="button"
                            onClick={() =>
                              setWeeklyStepByWeek((prev) => ({
                                ...prev,
                                [selectedWeek]: idx,
                              }))
                            }
                            className="h-7 w-7 rounded-full border font-mono-meta text-xs font-semibold transition-all cursor-pointer"
                            style={{
                              backgroundColor: right
                                ? 'var(--sage-soft)'
                                : answered
                                ? 'var(--accent-soft)'
                                : isCur
                                ? 'var(--ink)'
                                : 'var(--bg)',
                              borderColor: right
                                ? 'var(--sage)'
                                : answered
                                ? 'var(--accent)'
                                : isCur
                                ? 'var(--ink)'
                                : 'var(--border)',
                              color: right
                                ? 'var(--sage-strong)'
                                : answered
                                ? 'var(--accent-strong)'
                                : isCur
                                ? 'var(--bg)'
                                : 'var(--ink-muted)',
                            }}
                            aria-label={`Question ${idx + 1}`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {allAnswered && (
                    <div
                      id="weekly-quiz-score-badge"
                      className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)] px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-[var(--sage-strong)] animate-fade-in"
                    >
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Trophy className="h-4 w-4" />
                        Week {selectedWeek} Consolidated!
                      </span>
                      <span className="font-mono-meta font-semibold">
                        {currentScore} / {reviewData.questions.length}
                      </span>
                    </div>
                  )}

                  {(() => {
                    const q = currentWeeklyQuestion;
                    const chosen = answers[q.id];
                    const isAnswered = chosen !== undefined;
                    const isRight = chosen === q.correctIndex;
                    const hasNext = activeWeeklyStep < reviewData.questions.length - 1;

                    return (
                      <div key={q.id} className="space-y-3.5 animate-fade-in">
                        <p className="font-serif-editorial text-lg sm:text-xl font-medium text-[var(--ink)] leading-snug prose-editorial">
                          {q.question}
                        </p>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = chosen === optIdx;
                            const isCorrectOpt = optIdx === q.correctIndex;
                            let borderColor = 'var(--border)';
                            let backgroundColor = 'var(--bg)';
                            if (isAnswered) {
                              if (isCorrectOpt) {
                                borderColor = 'var(--sage)';
                                backgroundColor = 'var(--sage-soft)';
                              } else if (isSelected) {
                                borderColor = 'var(--accent)';
                                backgroundColor = 'var(--accent-soft)';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                id={`weekly-q-${activeWeeklyStep}-opt-${optIdx}`}
                                type="button"
                                onClick={() => handleSelectOption(q.id, optIdx)}
                                className="w-full text-left rounded-xl border px-3.5 py-3 text-sm transition-colors flex items-start gap-3 cursor-pointer hover:border-[var(--border-strong)]"
                                style={{ borderColor, backgroundColor }}
                              >
                                <span className="shrink-0 h-5 w-5 rounded-md border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center font-mono-meta text-[10px] font-semibold text-[var(--ink-muted)] mt-0.5">
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <span className="flex-1 text-[var(--ink)] leading-snug">{opt}</span>
                                {isAnswered && isCorrectOpt && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[var(--sage)]" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
                            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] prose-editorial">
                              <strong className="text-[var(--ink)]">
                                {isRight ? 'Spot on — ' : 'Key insight — '}
                              </strong>
                              {q.explanation}
                            </p>
                            {hasNext && (
                              <button
                                id="weekly-next-question-btn"
                                type="button"
                                onClick={() =>
                                  setWeeklyStepByWeek((prev) => ({
                                    ...prev,
                                    [selectedWeek]: activeWeeklyStep + 1,
                                  }))
                                }
                                className="shrink-0 inline-flex items-center justify-center gap-1 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                                style={{ backgroundColor: 'var(--sage)' }}
                              >
                                Next
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </section>
              )}

              {weekJournals.length > 0 && (
                <section className="editorial-card p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <Feather className="h-4 w-4 text-[var(--sage)]" />
                    <h2 className="font-serif-editorial text-lg font-medium text-[var(--ink)]">
                      Week {selectedWeek} Notes
                    </h2>
                  </div>

                  <div className="space-y-2.5">
                    {weekJournals.map(({ session, text }) => (
                      <article
                        key={session.sessionNumber}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-meta text-xs font-semibold text-[var(--accent-strong)]">
                            S{session.sessionNumber} · {formatSessionSummaryEs(session)}
                          </span>
                          <button
                            type="button"
                            onClick={() => jumpToSession(session.sessionNumber)}
                            className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                          >
                            Open
                          </button>
                        </div>
                        <p className="text-sm text-[var(--ink)] whitespace-pre-wrap prose-editorial">
                          {text}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: BIBLEPROJECT VIDEO LIBRARY (COMPLETED SESSIONS + SESSION FILTER) */}
      {reviewTab === 'library' && (
        <LibraryView embedded selectedSession={selectedSession} />
      )}
    </div>
  );
}
