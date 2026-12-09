import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookMarked,
  CheckCircle2,
  Circle,
  Feather,
  Gamepad2,
  Layers,
  Library,
  Lock,
  Sparkles,
} from 'lucide-react';
import type { ReviewTab } from '../types';
import {
  formatSessionSummaryEn,
  formatSessionSummaryEs,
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
    deckStats,
    unlockedReviewWeeks,
    uncompletedReviewWeeks,
    saveWeeklyReview,
    jumpToSession,
    gamification,
  } = useApp();

  const defaultWeek =
    unlockedReviewWeeks.length > 0
      ? unlockedReviewWeeks[unlockedReviewWeeks.length - 1]
      : 1;

  const [manualWeek, setManualWeek] = useState<number | null>(null);
  const [draftAnswersByWeek, setDraftAnswersByWeek] = useState<
    Record<number, Record<string, number>>
  >({});

  const selectedWeek = manualWeek ?? defaultWeek;

  const weekSessions = useMemo(() => getSessionsForWeek(selectedWeek), [selectedWeek]);
  const reviewData = useMemo(() => getWeeklyReviewData(selectedWeek), [selectedWeek]);

  const completedInWeek = weekSessions.filter(
    (s) => state.sessions[s.sessionNumber]?.completed
  ).length;
  const isUnlocked = completedInWeek === 5;
  const savedReview = state.weeklyReviews[selectedWeek];

  const answers = draftAnswersByWeek[selectedWeek] ?? savedReview?.answers ?? {};

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    const nextAnswers = { ...answers, [questionId]: optionIdx };
    setDraftAnswersByWeek((prev) => ({
      ...prev,
      [selectedWeek]: nextAnswers,
    }));

    const allAnswered = reviewData.questions.every((q) => nextAnswers[q.id] !== undefined);
    const score = reviewData.questions.reduce(
      (acc, q) => acc + (nextAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );

    if (allAnswered) {
      saveWeeklyReview(selectedWeek, {
        completed: true,
        completedAt: new Date().toISOString(),
        answers: nextAnswers,
        score,
      });
    }
  };

  const allAnswered = reviewData.questions.every((q) => answers[q.id] !== undefined);
  const currentScore = reviewData.questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const weekJournals = weekSessions
    .map((s) => ({
      session: s,
      text: state.sessions[s.sessionNumber]?.reflectionText?.trim() ?? '',
    }))
    .filter((item) => item.text.length > 0);

  const [badgesOpen, setBadgesOpen] = useState(false);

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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Minimal Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
            Review
          </h1>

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
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--surface)] text-[var(--ink)] font-semibold shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
                {tab.badge && (
                  <span className="font-mono-meta text-[10px] text-[var(--sage-strong)]">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* TAB 1: SPACED-REPETITION STUDY CARDS */}
      {reviewTab === 'cards' && <StudyFlashcardsPanel />}

      {/* TAB 2: INTERACTIVE LEARNING DRILLS */}
      {reviewTab === 'drills' && <InteractiveDrillsPanel />}

      {/* TAB 3: WEEKLY CONSOLIDATION QUIZZES */}
      {reviewTab === 'weekly' && (
        <div className="space-y-5 animate-fade-in">
          {/* Week Selector Strip */}
          <div className="editorial-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[1, 2, 3, 4, 5, 6].map((wk) => {
                const wkUnlocked = unlockedReviewWeeks.includes(wk);
                const wkDone = Boolean(state.weeklyReviews[wk]?.completed);
                const isSelected = selectedWeek === wk;
                return (
                  <button
                    key={wk}
                    id={`review-week-pill-${wk}`}
                    type="button"
                    onClick={() => setManualWeek(wk)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono-meta text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--accent-soft)'
                        : wkDone
                        ? 'var(--sage-soft)'
                        : 'var(--bg)',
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
                    ) : wkUnlocked ? (
                      <Sparkles className="h-3 w-3" />
                    ) : (
                      <Lock className="h-3 w-3 opacity-60" />
                    )}
                    Week {wk}
                  </button>
                );
              })}
            </div>

            <select
              id="review-week-select"
              aria-label="Jump to any week 1 through 52"
              value={selectedWeek}
              onChange={(e) => setManualWeek(Number(e.target.value))}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono-meta text-xs text-[var(--ink)]"
            >
              {Array.from({ length: 52 }, (_, i) => i + 1).map((wk) => {
                const unlocked = unlockedReviewWeeks.includes(wk);
                const done = Boolean(state.weeklyReviews[wk]?.completed);
                return (
                  <option key={wk} value={wk}>
                    Week {wk} {done ? '✓ Completed' : unlocked ? '★ Unlocked' : '· Locked'}
                  </option>
                );
              })}
            </select>
          </div>

          {!isUnlocked ? (
            <section className="editorial-card p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <div
                  className="h-11 w-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
                >
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
                    Week {selectedWeek} Unlocks After 5 Sessions
                  </h2>
                  <p className="text-sm text-[var(--ink-secondary)] mt-1 prose-editorial">
                    You’ve completed{' '}
                    <strong className="font-mono-meta text-[var(--ink)]">
                      {completedInWeek} of 5
                    </strong>{' '}
                    sessions in Week {selectedWeek}. Finish the remaining sessions below to unlock
                    your story recap and 3-question active-recall quiz.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {weekSessions.map((s) => {
                  const done = Boolean(state.sessions[s.sessionNumber]?.completed);
                  return (
                    <button
                      key={s.sessionNumber}
                      id={`review-unlock-session-${s.sessionNumber}`}
                      type="button"
                      onClick={() => jumpToSession(s.sessionNumber)}
                      className="w-full rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-left hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                      style={{
                        backgroundColor: done ? 'var(--sage-soft)' : 'var(--bg)',
                        borderColor: done ? 'var(--sage-border)' : 'var(--border)',
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {done ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-[var(--sage)] shrink-0" />
                        ) : (
                          <Circle className="h-4.5 w-4.5 text-[var(--ink-muted)] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="font-mono-meta text-xs font-semibold text-[var(--ink)]">
                            Session {s.sessionNumber} · Day {s.dayOfWeek}
                          </div>
                          <div className="text-xs text-[var(--ink-secondary)] truncate">
                            {formatSessionSummaryEs(s)} ({formatSessionSummaryEn(s)})
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-strong)] shrink-0">
                        {done ? 'Review' : 'Read'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            <div className="space-y-5">
              <section className="editorial-card p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-meta text-[11px] font-semibold border"
                    style={{
                      backgroundColor: 'var(--sage-soft)',
                      color: 'var(--sage-strong)',
                      borderColor: 'var(--sage-border)',
                    }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Week {selectedWeek} Unlocked · All 5 Sessions Complete
                  </span>
                  {savedReview?.completed && (
                    <span className="font-mono-meta text-xs font-semibold text-[var(--sage-strong)]">
                      Quiz Score: {savedReview.score} / {reviewData.questions.length}
                    </span>
                  )}
                </div>

                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-medium text-[var(--ink)]">
                  {reviewData.title}
                </h2>

                <div className="space-y-2">
                  <h3 className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    Weekly Story Recap
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[var(--ink)] prose-editorial">
                    {reviewData.storyRecap}
                  </p>
                </div>

                <div
                  className="rounded-2xl border p-4 space-y-1.5"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                  }}
                >
                  <h3 className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
                    Big Story Thread (OT ↔ NT)
                  </h3>
                  <p className="text-sm text-[var(--ink)] prose-editorial">
                    {reviewData.bigStoryThread}
                  </p>
                </div>

                <div className="editorial-card-subtle p-4 flex items-start gap-3">
                  <BookMarked className="h-4.5 w-4.5 text-[var(--sage)] shrink-0 mt-0.5" />
                  <div className="text-sm prose-editorial">
                    <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                      Spanish RVR60 Vocabulary Spotlight
                    </div>
                    <div className="font-serif-editorial italic font-semibold text-[var(--sage-strong)]">
                      {reviewData.spanishSpotlight.termEs}
                    </div>
                    <div className="font-mono-meta text-[11px] text-[var(--ink-muted)] mt-0.5">
                      {reviewData.spanishSpotlight.meaningEn}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1.5">
                      {reviewData.spanishSpotlight.takeaway}
                    </p>
                  </div>
                </div>
              </section>

              <section className="editorial-card p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
                      3-Question Active-Recall Quiz
                    </h2>
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      Calm retrieval practice—testing yourself gently triples long-term retention.
                    </p>
                  </div>
                  {allAnswered && (
                    <span
                      id="weekly-quiz-score-badge"
                      className="rounded-full px-3 py-1 font-mono-meta text-xs font-semibold border"
                      style={{
                        backgroundColor: 'var(--sage-soft)',
                        color: 'var(--sage-strong)',
                        borderColor: 'var(--sage-border)',
                      }}
                    >
                      Completed · {currentScore} / {reviewData.questions.length}
                    </span>
                  )}
                </div>

                <div className="space-y-6">
                  {reviewData.questions.map((q, qIndex) => {
                    const chosen = answers[q.id];
                    const isAnswered = chosen !== undefined;
                    const isRight = chosen === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className="space-y-3 pt-4 first:pt-0 border-t first:border-t-0 border-[var(--border)]"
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
                                className="w-full text-left rounded-xl border px-4 py-3 text-sm transition-colors flex items-start gap-3 cursor-pointer hover:border-[var(--border-strong)]"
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
                          <div
                            className="rounded-xl border px-4 py-3 text-xs sm:text-sm animate-fade-in"
                            style={{
                              backgroundColor: isRight
                                ? 'var(--sage-soft)'
                                : 'var(--accent-soft)',
                              borderColor: isRight
                                ? 'var(--sage-border)'
                                : 'var(--accent-border)',
                            }}
                          >
                            <strong className="text-[var(--ink)]">
                              {isRight ? 'Correct — ' : 'Key takeaway — '}
                            </strong>
                            <span className="text-[var(--ink-secondary)]">{q.explanation}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="editorial-card p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Feather className="h-4.5 w-4.5 text-[var(--sage)]" />
                  <h2 className="font-serif-editorial text-2xl font-medium text-[var(--ink)]">
                    Week {selectedWeek} Personal Journal
                  </h2>
                </div>

                {weekJournals.length === 0 ? (
                  <p className="text-sm text-[var(--ink-secondary)] prose-editorial">
                    No written reflections recorded for Week {selectedWeek} yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {weekJournals.map(({ session, text }) => (
                      <article
                        key={session.sessionNumber}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-meta text-xs font-semibold text-[var(--accent-strong)]">
                            Session {session.sessionNumber} · {formatSessionSummaryEs(session)}
                          </span>
                          <button
                            type="button"
                            onClick={() => jumpToSession(session.sessionNumber)}
                            className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] underline underline-offset-2 cursor-pointer"
                          >
                            Open session
                          </button>
                        </div>
                        <p className="text-sm text-[var(--ink)] whitespace-pre-wrap prose-editorial">
                          {text}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: BIBLEPROJECT VIDEO LIBRARY */}
      {reviewTab === 'library' && <LibraryView embedded />}
    </div>
  );
}
