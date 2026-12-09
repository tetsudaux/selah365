import {
  BookOpen,
  Check,
  Feather,
  Flame,
  Layers,
  Shield,
  X,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  ACTIVE_DAYS_PER_PROTECTOR_RECHARGE,
  ACTIVITY_LABELS,
} from '../lib/streakEngine';

export function StreakDrawer() {
  const {
    streak,
    streakDrawerOpen,
    setStreakDrawerOpen,
    unlockedStudyCards,
    navigate,
  } = useApp();

  if (!streakDrawerOpen) return null;

  const hasUnlockedCards = unlockedStudyCards.length > 0;

  const handleQuickLaunch = (target: 'today' | 'cards' | 'reflect') => {
    setStreakDrawerOpen(false);
    if (target === 'today') {
      navigate('today');
    } else if (target === 'cards') {
      navigate('review', { reviewTab: 'cards' });
    } else {
      navigate('reflect');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="streak-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setStreakDrawerOpen(false);
      }}
    >
      <div
        id="streak-drawer-panel"
        className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4 animate-fade-in"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        {/* Minimal Header: Count + Best inline */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: streak.isActiveToday
                  ? 'var(--accent-soft)'
                  : 'var(--bg-subtle)',
                color: streak.isActiveToday
                  ? 'var(--accent-strong)'
                  : 'var(--ink-secondary)',
              }}
            >
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="streak-drawer-title"
                className="font-serif-editorial text-2xl font-medium text-[var(--ink)] leading-tight"
              >
                <span id="streak-drawer-current-count" className="tabular-nums">
                  {streak.currentStreak}
                </span>{' '}
                {streak.currentStreak === 1 ? 'day' : 'days'}
              </h2>
              <p className="font-mono-meta text-[11px] text-[var(--ink-secondary)] mt-0.5">
                Best {streak.bestStreak} · {streak.totalActiveDays} active{' '}
                {streak.totalActiveDays === 1 ? 'day' : 'days'}
              </p>
            </div>
          </div>

          <button
            id="close-streak-drawer-btn"
            type="button"
            onClick={() => setStreakDrawerOpen(false)}
            className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Last 7 Days Strip */}
        <div className="grid grid-cols-7 gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
          {streak.recentDays.map((day) => {
            const titleText =
              day.state === 'active'
                ? `${day.dateIso}: ${day.activityTypes.map((t) => ACTIVITY_LABELS[t]).join(', ')}`
                : day.state === 'protected'
                ? `${day.dateIso}: Protected`
                : day.isToday
                ? 'Today: 1 activity activates'
                : `${day.dateIso}: Rest`;

            return (
              <div
                key={day.dateIso}
                title={titleText}
                className="flex flex-col items-center gap-1.5 py-1 rounded-lg"
                style={{
                  backgroundColor: day.isToday ? 'var(--surface)' : 'transparent',
                }}
              >
                <span className="font-mono-meta text-[10px] text-[var(--ink-muted)]">
                  {day.dayShort}
                </span>

                <div
                  className="h-7 w-7 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor:
                      day.state === 'active'
                        ? 'var(--accent)'
                        : day.state === 'protected'
                        ? 'var(--sage-soft)'
                        : 'var(--bg-subtle)',
                    color:
                      day.state === 'active'
                        ? '#FFFFFF'
                        : day.state === 'protected'
                        ? 'var(--sage-strong)'
                        : 'var(--ink-muted)',
                    border:
                      day.state === 'today_open'
                        ? '1.5px dashed var(--accent)'
                        : day.state === 'protected'
                        ? '1px solid var(--sage-border)'
                        : '1px solid transparent',
                  }}
                >
                  {day.state === 'active' ? (
                    <Flame className="h-3.5 w-3.5" />
                  ) : day.state === 'protected' ? (
                    <Shield className="h-3.5 w-3.5" />
                  ) : (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          day.state === 'today_open'
                            ? 'var(--accent)'
                            : 'var(--border-strong)',
                      }}
                    />
                  )}
                </div>

                <span className="font-mono-meta text-[10px] text-[var(--ink-muted)]">
                  {day.isToday ? 'Today' : day.dayNum}
                </span>
              </div>
            );
          })}
        </div>

        {/* Streak Protectors (Compact 1-Row Meter) */}
        <div className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)]/70 px-3.5 py-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--ink)]">
              Streak Protectors
            </span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: streak.maxProtectors }).map((_, idx) => (
                  <Shield
                    key={idx}
                    className="h-4 w-4"
                    style={{
                      color:
                        idx < streak.protectorsAvailable
                          ? 'var(--sage-strong)'
                          : 'var(--border-strong)',
                      fill:
                        idx < streak.protectorsAvailable
                          ? 'var(--sage-soft)'
                          : 'transparent',
                    }}
                  />
                ))}
              </div>
              <span
                id="streak-drawer-shields-count"
                className="font-mono-meta text-xs font-semibold text-[var(--sage-strong)]"
              >
                {streak.protectorsAvailable}/{streak.maxProtectors}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-[var(--ink-secondary)]">
            {streak.protectorsAvailable === streak.maxProtectors
              ? 'Auto-protects up to 2 missed days. No fixed deadlines.'
              : `${streak.daysUntilNextProtector} more active ${
                  streak.daysUntilNextProtector === 1 ? 'day' : 'days'
                } to restore +1 shield (recharges every ${ACTIVE_DAYS_PER_PROTECTOR_RECHARGE}d, max 2).`}
          </p>
        </div>

        {/* Today: Active Confirmation OR 3 One-Tap Shortcuts */}
        {streak.isActiveToday ? (
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--sage-strong)] pt-0.5">
            <Check className="h-4 w-4 shrink-0" />
            <span className="font-medium">Active today:</span>
            {streak.todayActivityTypes.map((type) => (
              <span
                key={type}
                className="rounded-full border border-[var(--sage-border)] bg-[var(--sage-soft)] px-2.5 py-0.5 text-[11px]"
              >
                {ACTIVITY_LABELS[type]}
              </span>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {streak.status === 'rested' && (
              <p className="text-xs text-[var(--ink-secondary)]">
                Welcome back — both shields are ready whenever you start again.
              </p>
            )}
            <div
              className={`grid gap-2 ${
                hasUnlockedCards ? 'grid-cols-3' : 'grid-cols-2'
              }`}
            >
              <button
                id="streak-quick-read-btn"
                type="button"
                onClick={() => handleQuickLaunch('today')}
                className="flex flex-col items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] py-2.5 px-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-[var(--accent)]" />
                <span>Read</span>
              </button>
              {hasUnlockedCards && (
                <button
                  id="streak-quick-cards-btn"
                  type="button"
                  onClick={() => handleQuickLaunch('cards')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] py-2.5 px-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
                >
                  <Layers className="h-4 w-4 text-[var(--accent)]" />
                  <span>Cards</span>
                </button>
              )}
              <button
                id="streak-quick-pray-btn"
                type="button"
                onClick={() => handleQuickLaunch('reflect')}
                className="flex flex-col items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] py-2.5 px-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                <Feather className="h-4 w-4 text-[var(--sage)]" />
                <span>Pray</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
