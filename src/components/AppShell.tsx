import React from 'react';
import {
  BookOpen,
  Cloud,
  Compass,
  Feather,
  Flame,
  Layers,
  Moon,
  Settings,
  Shield,
  Sun,
} from 'lucide-react';
import type { NavRoute } from '../types';
import { useApp } from '../context/useApp';
import { StreakDrawer } from './StreakDrawer';

interface NavItem {
  route: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { route: 'today', label: 'Today', icon: BookOpen },
  { route: 'review', label: 'Review', icon: Layers },
  { route: 'reflect', label: 'Reflect', icon: Feather },
];

const SECONDARY_NAV: NavItem[] = [
  { route: 'roadmap', label: 'Roadmap', icon: Compass },
  { route: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    state,
    route,
    navigate,
    toggleTheme,
    completedSessionsCount,
    completedChaptersCount,
    uncompletedReviewWeeks,
    deckStats,
    cloudUser,
    cloudStatus,
    firebaseConfigSource,
    signInWithGoogle,
    streak,
    setStreakDrawerOpen,
  } = useApp();

  const isDark = state.settings.theme === 'dark';
  const progressPct = Math.round((completedChaptersCount / 1189) * 100);
  const reviewBadge =
    uncompletedReviewWeeks.length > 0
      ? `${uncompletedReviewWeeks.length}`
      : deckStats.dueToday > 0
      ? `${deckStats.dueToday}`
      : null;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col lg:flex-row">
      {/* Desktop Minimalist Sidebar */}
      <aside
        className="hidden lg:flex lg:w-[244px] lg:shrink-0 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border)] bg-[var(--surface)] z-30"
        aria-label="Primary Navigation"
      >
        {/* Brand Row */}
        <div className="px-5 h-16 flex items-center justify-between">
          <button
            id="brand-home-btn"
            type="button"
            onClick={() => navigate('today')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <img
              src="./selah-icon.svg"
              alt=""
              className="h-7 w-7 rounded-lg border border-[var(--border)]"
            />
            <span className="font-serif-editorial text-xl font-semibold tracking-tight text-[var(--ink)]">
              Selah365
            </span>
          </button>

          <button
            id="desktop-theme-toggle"
            type="button"
            onClick={toggleTheme}
            className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="px-3 flex-1 overflow-y-auto space-y-5 pt-2">
          <div className="space-y-0.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = route === item.route;
              const isReflect = item.route === 'reflect';
              const showBadge = item.route === 'review' && reviewBadge;

              return (
                <button
                  key={item.route}
                  id={`nav-desktop-${item.route}`}
                  type="button"
                  onClick={() => navigate(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? isReflect
                        ? 'var(--sage-soft)'
                        : 'var(--accent-soft)'
                      : 'transparent',
                    color: active
                      ? isReflect
                        ? 'var(--sage-strong)'
                        : 'var(--accent-strong)'
                      : 'var(--ink)',
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {showBadge && (
                    <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                      {reviewBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-0.5 pt-4 border-t border-[var(--border)]">
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  id={`nav-desktop-${item.route}`}
                  type="button"
                  onClick={() => navigate(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-subtle)] text-[var(--ink)] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] font-medium'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Quiet Footer: Progress · Streak · Cloud */}
        <div className="p-4 border-t border-[var(--border)] space-y-2.5">
          {/* Minimalist Progress Line */}
          <div className="px-1 space-y-1.5">
            <div className="flex items-center justify-between font-mono-meta text-[11px] text-[var(--ink-secondary)]">
              <span>{completedSessionsCount}/260 sessions</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: 'var(--sage)',
                }}
              />
            </div>
          </div>

          {/* Single Streak & Protectors Trigger */}
          <button
            id="desktop-streak-btn"
            type="button"
            onClick={() => setStreakDrawerOpen(true)}
            className="w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors cursor-pointer"
            style={{
              backgroundColor: streak.isActiveToday ? 'var(--accent-soft)' : 'var(--bg)',
              borderColor: streak.isActiveToday ? 'var(--accent-border)' : 'var(--border)',
            }}
            title="Daily Rhythm & Streak Protectors"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
              <Flame className="h-3.5 w-3.5 text-[var(--accent)]" />
              {streak.currentStreak > 0 ? `${streak.currentStreak}d streak` : '0d streak'}
            </span>
            <span className="inline-flex items-center gap-1 font-mono-meta text-[11px] font-medium text-[var(--sage-strong)]">
              <Shield className="h-3 w-3" />
              {streak.protectorsAvailable}/{streak.maxProtectors}
            </span>
          </button>

          {/* Single Google Sync Trigger */}
          <button
            id="sidebar-cloud-sync-btn"
            type="button"
            onClick={() => {
              if (!cloudUser && firebaseConfigSource !== 'none') {
                void signInWithGoogle();
              } else {
                navigate('settings');
              }
            }}
            className="w-full flex items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <Cloud
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: cloudUser ? 'var(--sage)' : undefined }}
              />
              <span className="truncate">
                {cloudUser
                  ? cloudUser.displayName ?? cloudUser.email ?? 'Synced'
                  : firebaseConfigSource !== 'none'
                  ? 'Sign in with Google'
                  : 'Cloud Sync'}
              </span>
            </span>
            {cloudUser && (
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor:
                    cloudStatus === 'error' ? 'var(--accent)' : 'var(--sage)',
                }}
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
        <div className="px-4 h-13 flex items-center justify-between">
          <button
            id="mobile-brand-btn"
            type="button"
            onClick={() => navigate('today')}
            className="flex items-center gap-2 cursor-pointer"
          >
            <img
              src="./selah-icon.svg"
              alt=""
              className="h-6 w-6 rounded-md border border-[var(--border)]"
            />
            <span className="font-serif-editorial text-lg font-semibold text-[var(--ink)]">
              Selah365
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              id="mobile-streak-btn"
              type="button"
              onClick={() => setStreakDrawerOpen(true)}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-mono-meta font-semibold cursor-pointer"
              style={{
                backgroundColor: streak.isActiveToday ? 'var(--accent-soft)' : 'var(--bg)',
                borderColor: streak.isActiveToday ? 'var(--accent-border)' : 'var(--border)',
                color: streak.isActiveToday ? 'var(--accent-strong)' : 'var(--ink)',
              }}
              aria-label="Open Streak and Protectors"
            >
              <Flame className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{streak.currentStreak}</span>
              <span className="opacity-35">·</span>
              <Shield className="h-3 w-3 text-[var(--sage-strong)]" />
              <span className="text-[var(--sage-strong)]">{streak.protectorsAvailable}</span>
            </button>

            <button
              id="mobile-cloud-sync-btn"
              type="button"
              onClick={() => navigate('settings')}
              className="p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              style={{ color: cloudUser ? 'var(--sage-strong)' : undefined }}
              aria-label="Cloud Sync"
            >
              <Cloud className="h-4 w-4" />
            </button>

            <button
              id="mobile-theme-toggle"
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 lg:pl-[244px] pb-20 lg:pb-12 min-w-0">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-10 py-6 lg:py-9">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md pb-safe"
        aria-label="Mobile Navigation"
      >
        <div className="grid grid-cols-5 h-15 max-w-lg mx-auto px-1">
          {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
            const Icon = item.icon;
            const active = route === item.route;
            const showDot = item.route === 'review' && Boolean(reviewBadge);
            return (
              <button
                key={item.route}
                id={`nav-mobile-${item.route}`}
                type="button"
                onClick={() => navigate(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors cursor-pointer ${
                  active
                    ? item.route === 'reflect'
                      ? 'text-[var(--sage-strong)] font-semibold'
                      : 'text-[var(--accent-strong)] font-semibold'
                    : 'text-[var(--ink-secondary)] font-medium'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {showDot && (
                    <span
                      className="absolute -top-0.5 -right-1 h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--sage)' }}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <StreakDrawer />
    </div>
  );
}
