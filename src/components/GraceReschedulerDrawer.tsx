import { useState } from 'react';
import { Calendar, Check, HeartHandshake, RefreshCw, X } from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  formatLongDate,
  getProjectedDateForSession,
} from '../lib/dateUtils';

export function GraceReschedulerDrawer() {
  const {
    state,
    graceDrawerOpen,
    setGraceDrawerOpen,
    nextUncompletedSessionNumber,
    graceDriftDays,
    recalibrateScheduleToToday,
    shiftScheduleByDays,
    updateSettings,
  } = useApp();

  const [feedback, setFeedback] = useState<string | null>(null);

  if (!graceDrawerOpen) return null;

  const currentNextDate = getProjectedDateForSession(
    state.settings.startDateIso,
    nextUncompletedSessionNumber,
    state.settings.graceDaysShifted
  );

  const projectedFinishDate = getProjectedDateForSession(
    state.settings.startDateIso,
    260,
    state.settings.graceDaysShifted
  );

  const handleCatchUpToday = () => {
    recalibrateScheduleToToday();
    setFeedback(
      `Your schedule is refreshed—Session ${nextUncompletedSessionNumber} is now anchored to today. Zero progress was lost.`
    );
  };

  const handleShift = (days: number) => {
    shiftScheduleByDays(days);
    setFeedback(`Added +${days} grace ${days === 1 ? 'day' : 'days'}. Breathe easy and pick up right where you left off.`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grace-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setGraceDrawerOpen(false);
      }}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 animate-fade-in"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--sage-soft)', color: 'var(--sage-strong)' }}
            >
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="grace-drawer-title"
                className="font-serif-editorial text-xl font-medium text-[var(--ink)]"
              >
                Grace Recalibration
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Life happens. Shift your dates forward with zero guilt and zero reset.
              </p>
            </div>
          </div>
          <button
            id="close-grace-drawer-btn"
            type="button"
            onClick={() => setGraceDrawerOpen(false)}
            className="p-1.5 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] transition-colors"
            aria-label="Close Grace Recalibration drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 editorial-card-subtle p-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[var(--ink-secondary)]">Next active session</span>
            <span className="font-mono-meta font-semibold text-[var(--ink)]">
              Session {nextUncompletedSessionNumber} of 260
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--ink-secondary)]">Current target date</span>
            <span className="font-mono-meta text-xs text-[var(--ink)]">
              {formatLongDate(currentNextDate)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--ink-secondary)]">Projected year completion</span>
            <span className="font-mono-meta text-xs text-[var(--sage-strong)] font-medium">
              {formatLongDate(projectedFinishDate)}
            </span>
          </div>
          {graceDriftDays > 0 && (
            <p className="text-xs pt-2 border-t border-[var(--border)] text-[var(--ink-secondary)]">
              You’ve had <span className="font-mono-meta font-semibold">{graceDriftDays}</span> quiet{' '}
              {graceDriftDays === 1 ? 'day' : 'days'} since your last target date—tap below to smoothly realign Session{' '}
              {nextUncompletedSessionNumber} with today.
            </p>
          )}
        </div>

        <div className="mt-5 space-y-3">
          <button
            id="recalibrate-to-today-btn"
            type="button"
            onClick={handleCatchUpToday}
            className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 cursor-pointer"
            style={{ backgroundColor: 'var(--sage)' }}
          >
            <RefreshCw className="h-4 w-4" />
            Make Session {nextUncompletedSessionNumber} Today’s Target
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="shift-grace-2-days-btn"
              type="button"
              onClick={() => handleShift(2)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--ink)] transition-colors cursor-pointer"
            >
              Add +2 Grace Days
            </button>
            <button
              id="shift-grace-7-days-btn"
              type="button"
              onClick={() => handleShift(7)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--ink)] transition-colors cursor-pointer"
            >
              Pause 1 Full Week (+7d)
            </button>
          </div>

          <div className="pt-2">
            <label
              htmlFor="grace-start-date-input"
              className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              <Calendar className="h-3.5 w-3.5" />
              Or choose a custom plan start date
            </label>
            <input
              id="grace-start-date-input"
              type="date"
              value={state.settings.startDateIso}
              onChange={(e) => {
                if (e.target.value) {
                  updateSettings({ startDateIso: e.target.value, graceDaysShifted: 0 });
                  setFeedback('Plan start date updated smoothly.');
                }
              }}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-mono-meta text-[var(--ink)]"
            />
          </div>
        </div>

        {feedback && (
          <div
            className="mt-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs border animate-fade-in"
            style={{
              backgroundColor: 'var(--sage-soft)',
              borderColor: 'var(--sage-border)',
              color: 'var(--sage-strong)',
            }}
          >
            <Check className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{feedback}</span>
          </div>
        )}
      </div>
    </div>
  );
}
