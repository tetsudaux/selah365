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
} from 'lucide-react';
import type { ReviewTab } from '../types';
import {
  formatSessionSummaryEs,
  getSessionByNumber,
  getSessionsForWeek,
} from '../data/scheduleEngine';
import { getWeeklyReviewData } from '../data/weeklyReviews';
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
    deckStats,
    nextUncompletedSessionNumber,
    unlockedReviewWeeks,
    uncompletedReviewWeeks,
    saveWeeklyReview,
    jumpToSession,
    gamification,
  } = useApp();

  const defaultWeek =
    uncompletedReviewWeeks.length > 0
      ? uncompletedReviewWeeks[0]
      : unlockedReviewWeeks.length > 0
      ? unlockedReviewWeeks[unlockedReviewWeeks.length - 1]
      : null;

  const [manualWeek, setManualWeek] = useState<number | null>(null);
  const [draftAnswersByWeek, setDraftAnswersByWeek] = useState<
    Record<number, Record<string, number>>
  >({});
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

  // When no full week is complete yet, show quiet progress of the active week in progress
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
      badge: deckStats.dueToday > 0 ? `${deckStats.dueToday}` : undefined,
      icon: Layers,
    },
    {
      id: 'drills',
      label: 'Drills',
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
              Study cards, interactive drills, weekly quizzes, and BibleProject videos appear here strictly for sessions you’ve completed.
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

  // Visible completed week pills (up to last 6 completed weeks for minimalist cleanliness)
  const visibleWeekPills = unlockedReviewWeeks.slice(-6);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Minimal Header */}
      <header className="space-y-4">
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
      </header>

      {/* TAB 1: SPACED-REPETITION STUDY CARDS (COMPLETED SESSIONS ONLY) */}
      {reviewTab === 'cards' && <StudyFlashcardsPanel />}

      {/* TAB 2: INTERACTIVE LEARNING DRILLS (COMPLETED SESSIONS ONLY) */}
      {reviewTab === 'drills' && <InteractiveDrillsPanel />}

      {/* TAB 3: WEEKLY CONSOLIDATION QUIZZES (COMPLETED WEEKS ONLY) */}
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
                  Weekly consolidation appears here once all 5 sessions of a week are complete.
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
              {/* Completed Weeks Selector ONLY (zero uncompleted weeks listed) */}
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
                  <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
                    {reviewData.title}
                  </h2>
                  {savedReview?.completed && (
                    <span className="font-mono-meta text-xs font-semibold text-[var(--sage-strong)]">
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

              <section className="editorial-card p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
                    Biblical Recall Quiz
                  </h2>
                  {allAnswered && (
                    <span
                      id="weekly-quiz-score-badge"
                      className="font-mono-meta text-xs font-semibold text-[var(--sage-strong)]"
                    >
                      {currentScore} / {reviewData.questions.length}
                    </span>
                  )}
                </div>

                <div className="space-y-5">
                  {reviewData.questions.map((q, qIndex) => {
                    const chosen = answers[q.id];
                    const isAnswered = chosen !== undefined;
                    const isRight = chosen === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className="space-y-2.5 pt-4 first:pt-0 border-t first:border-t-0 border-[var(--border)]"
                      >
                        <p className="text-sm sm:text-[15px] font-medium text-[var(--ink)] prose-editorial">
                          <span className="font-mono-meta text-xs text-[var(--accent-strong)] mr-2">
                            Q{qIndex + 1}.
                          </span>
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
                                id={`weekly-q-${qIndex}-opt-${optIdx}`}
                                type="button"
                                onClick={() => handleSelectOption(q.id, optIdx)}
                                className="w-full text-left rounded-xl border px-3.5 py-2.5 text-sm transition-colors flex items-start gap-3 cursor-pointer hover:border-[var(--border-strong)]"
                                style={{ borderColor, backgroundColor }}
                              >
                                <span className="font-mono-meta text-xs font-semibold text-[var(--ink-muted)] mt-0.5">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <span className="flex-1 text-[var(--ink)]">{opt}</span>
                                {isAnswered && isCorrectOpt && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[var(--sage)]" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] prose-editorial animate-fade-in">
                            <strong className="text-[var(--ink)]">
                              {isRight ? 'Correct — ' : 'Key insight — '}
                            </strong>
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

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

      {/* TAB 4: BIBLEPROJECT VIDEO LIBRARY (COMPLETED SESSIONS ONLY) */}
      {reviewTab === 'library' && <LibraryView embedded />}
    </div>
  );
}
