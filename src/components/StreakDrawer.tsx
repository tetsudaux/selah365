import {
  BookOpen,
  Check,
  Feather,
  Flame,
  Layers,
  Shield,
  ShieldCheck,
  Sparkles,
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
    navigate,
    nextUncompletedSessionNumber,
  } = useApp();

  if (!streakDrawerOpen) return null;

  const statusCopy: Record<
    typeof streak.status,
    { pill: string; tone: 'sage' | 'accent' | 'neutral' }
  > = {
    active_today: { pill: 'Active today', tone: 'sage' },
    protected: { pill: 'Shield active', tone: 'sage' },
    pending_today: { pill: 'Open today', tone: 'accent' },
    ready: { pill: 'Ready to begin', tone: 'neutral' },
    rested: { pill: 'Rested · Zero guilt', tone: 'neutral' },
  };

  const badge = statusCopy[streak.status];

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
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4 animate-fade-in"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: streak.isActiveToday
                  ? 'var(--accent-soft)'
                  : 'var(--sage-soft)',
                color: streak.isActiveToday
                  ? 'var(--accent-strong)'
                  : 'var(--sage-strong)',
              }}
            >
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="streak-drawer-title"
                  className="font-serif-editorial text-xl font-medium text-[var(--ink)]"
                >
                  Daily Rhythm &amp; Streak
                </h2>
                <span
                  className="inline-flex items-center rounded-full px-2.5 py-0.5 font-mono-meta text-[10px] font-semibold border"
                  style={{
                    backgroundColor:
                      badge.tone === 'sage'
                        ? 'var(--sage-soft)'
                        : badge.tone === 'accent'
                        ? 'var(--accent-soft)'
                        : 'var(--bg-subtle)',
                    borderColor:
                      badge.tone === 'sage'
                        ? 'var(--sage-border)'
                        : badge.tone === 'accent'
                        ? 'var(--accent-border)'
                        : 'var(--border)',
                    color:
                      badge.tone === 'sage'
                        ? 'var(--sage-strong)'
                        : badge.tone === 'accent'
                        ? 'var(--accent-strong)'
                        : 'var(--ink-secondary)',
                  }}
                >
                  {badge.pill}
                </span>
              </div>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                Any 1 activity lights today · Max 2 automatic protectors · No fixed deadlines.
              </p>
            </div>
          </div>

          <button
            id="close-streak-drawer-btn"
            type="button"
            onClick={() => setStreakDrawerOpen(false)}
            className="p-1.5 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            aria-label="Close Daily Rhythm & Streak drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Core 3-Metric Row */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="editorial-card-subtle p-3 text-center">
            <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Current
            </div>
            <div
              id="streak-drawer-current-count"
              className="mt-0.5 font-serif-editorial text-2xl font-semibold text-[var(--ink)] tabular-nums"
            >
              {streak.currentStreak}
            </div>
            <div className="font-mono-meta text-[10px] text-[var(--ink-secondary)]">
              {streak.currentStreak === 1 ? 'day' : 'days'}
            </div>
          </div>

          <div className="editorial-card-subtle p-3 text-center">
            <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Best Streak
            </div>
            <div className="mt-0.5 font-serif-editorial text-2xl font-semibold text-[var(--accent-strong)] tabular-nums">
              {streak.bestStreak}
            </div>
            <div className="font-mono-meta text-[10px] text-[var(--ink-secondary)]">
              {streak.bestStreak === 1 ? 'day' : 'days'}
            </div>
          </div>

          <div className="editorial-card-subtle p-3 text-center">
            <div className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Total Active
            </div>
            <div className="mt-0.5 font-serif-editorial text-2xl font-semibold text-[var(--sage-strong)] tabular-nums">
              {streak.totalActiveDays}
            </div>
            <div className="font-mono-meta text-[10px] text-[var(--ink-secondary)]">
              {streak.totalActiveDays === 1 ? 'day' : 'days'}
            </div>
          </div>
        </div>

        {/* Last 7 Days Calm Rhythm Strip */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-secondary)] font-semibold">
              Last 7 Days
            </span>
            <div className="flex items-center gap-3 font-mono-meta text-[10px] text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
                Active
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--sage)' }}
                />
                Shielded
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--border-strong)' }}
                />
                Rest
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {streak.recentDays.map((day) => {
              const titleText =
                day.state === 'active'
                  ? `${day.dateIso}: ${day.activityCount} ${
                      day.activityCount === 1 ? 'activity' : 'activities'
                    } (${day.activityTypes.map((t) => ACTIVITY_LABELS[t]).join(', ')})`
                  : day.state === 'protected'
                  ? `${day.dateIso}: Protected automatically by a streak shield`
                  : day.state === 'today_open'
                  ? `${day.dateIso} (Today): Complete 1 activity to activate`
                  : `${day.dateIso}: Quiet rest day`;

              return (
                <div
                  key={day.dateIso}
                  title={titleText}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-xl"
                  style={{
                    backgroundColor: day.isToday ? 'var(--surface)' : 'transparent',
                    border: day.isToday ? '1px solid var(--border)' : '1px solid transparent',
                  }}
                >
                  <span className="font-mono-meta text-[10px] uppercase text-[var(--ink-muted)]">
                    {day.dayShort}
                  </span>

                  <div
                    className="h-8 w-8 rounded-full flex items-center justify-center transition-colors"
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
                    ) : day.state === 'today_open' ? (
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: 'var(--accent)' }}
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: 'var(--border-strong)' }}
                        aria-hidden="true"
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
        </div>

        {/* Streak Protectors (Max 2) */}
        <div
          className="rounded-2xl border p-4 space-y-3"
          style={{
            backgroundColor: 'var(--sage-soft)',
            borderColor: 'var(--sage-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-[var(--sage-strong)]" />
              <span className="text-sm font-semibold text-[var(--ink)]">
                Streak Protectors
              </span>
            </div>
            <span
              id="streak-drawer-shields-count"
              className="font-mono-meta text-xs font-semibold text-[var(--sage-strong)]"
            >
              {streak.protectorsAvailable} / {streak.maxProtectors} ready
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {Array.from({ length: streak.maxProtectors }).map((_, idx) => {
              const filled = idx < streak.protectorsAvailable;
              return (
                <div
                  key={idx}
                  className="rounded-xl border px-3 py-2.5 flex items-center gap-2.5"
                  style={{
                    backgroundColor: filled ? 'var(--surface)' : 'transparent',
                    borderColor: filled ? 'var(--sage-border)' : 'var(--border)',
                    opacity: filled ? 1 : 0.65,
                  }}
                >
                  <Shield
                    className="h-4 w-4 shrink-0"
                    style={{
                      color: filled ? 'var(--sage-strong)' : 'var(--ink-muted)',
                    }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--ink)]">
                      Shield {idx + 1}
                    </div>
                    <div className="font-mono-meta text-[10px] text-[var(--ink-secondary)]">
                      {filled ? 'Armed automatically' : 'Recharging...'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
            {streak.protectorsAvailable === streak.maxProtectors ? (
              <>
                Up to <strong>2 missed days</strong> are protected automatically so life’s busy
                seasons never erase your rhythm.
              </>
            ) : (
              <>
                Complete{' '}
                <strong className="text-[var(--ink)]">
                  {streak.daysUntilNextProtector} more active{' '}
                  {streak.daysUntilNextProtector === 1 ? 'day' : 'days'}
                </strong>{' '}
                to recharge +1 shield (earns +1 every {ACTIVE_DAYS_PER_PROTECTOR_RECHARGE} active
                days, max {streak.maxProtectors}).
              </>
            )}
          </p>
        </div>

        {/* Status-Specific Reassurance or Today's Completed Activities */}
        {streak.status === 'rested' && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs text-[var(--ink-secondary)] leading-relaxed">
            <strong className="text-[var(--ink)]">Welcome back — zero guilt.</strong> Your best
            streak ({streak.bestStreak} {streak.bestStreak === 1 ? 'day' : 'days'}) and every
            completed chapter stay with you forever. Both protectors (2/2) are freshly ready when
            you begin again.
          </div>
        )}

        {streak.status === 'protected' && (
          <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/70 p-3.5 text-xs text-[var(--ink-secondary)] leading-relaxed">
            <strong className="text-[var(--accent-strong)]">Protected!</strong> Your streak stayed
            safe at <strong>{streak.currentStreak}</strong> while you rested. Do any 1 quick
            activity today to continue growing it.
          </div>
        )}

        {streak.isActiveToday ? (
          <div className="rounded-2xl border border-[var(--sage-border)] bg-[var(--surface)] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--sage-strong)]">
              <Check className="h-4 w-4" />
              Today’s Streak Activated ({streak.todayActivityCount}{' '}
              {streak.todayActivityCount === 1 ? 'activity' : 'activities'})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {streak.todayActivityTypes.map((type) => (
                <span
                  key={type}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium border"
                  style={{
                    backgroundColor: 'var(--sage-soft)',
                    borderColor: 'var(--sage-border)',
                    color: 'var(--sage-strong)',
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  {ACTIVITY_LABELS[type]}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              Activate Today With Any 1 Activity
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                id="streak-quick-read-btn"
                type="button"
                onClick={() => handleQuickLaunch('today')}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] p-3 text-left transition-colors cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-[var(--accent-strong)] mb-1.5" />
                <div className="text-xs font-semibold text-[var(--ink)]">Read 1 Chapter</div>
                <div className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                  Session {nextUncompletedSessionNumber}
                </div>
              </button>

              <button
                id="streak-quick-cards-btn"
                type="button"
                onClick={() => handleQuickLaunch('cards')}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] p-3 text-left transition-colors cursor-pointer"
              >
                <Layers className="h-4 w-4 text-[var(--accent-strong)] mb-1.5" />
                <div className="text-xs font-semibold text-[var(--ink)]">Flip 1 Card</div>
                <div className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                  30-sec review
                </div>
              </button>

              <button
                id="streak-quick-pray-btn"
                type="button"
                onClick={() => handleQuickLaunch('reflect')}
                className="rounded-xl border border-[var(--sage-border)] bg-[var(--sage-soft)]/60 hover:bg-[var(--sage-soft)] p-3 text-left transition-colors cursor-pointer"
              >
                <Feather className="h-4 w-4 text-[var(--sage-strong)] mb-1.5" />
                <div className="text-xs font-semibold text-[var(--ink)]">Pray the Word</div>
                <div className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                  1-min reflection
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Zero-Guilt Self-Paced Affirmation */}
        <p className="text-[11px] text-center text-[var(--ink-muted)] pt-1 border-t border-[var(--border)]">
          Selah365 never assigns ideal calendar dates. Walk through all 260 sessions at your own
          unhurried pace.
        </p>
      </div>
    </div>
  );
}
