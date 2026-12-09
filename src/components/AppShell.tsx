import React from 'react';
import {
  Award,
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
import { ProgressRing } from './ProgressRing';
import { StreakDrawer } from './StreakDrawer';

interface PillarNavItem {
  route: NavRoute;
  label: string;
  shortLabel: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_PILLARS: PillarNavItem[] = [
  {
    route: 'today',
    label: 'Today’s Reading',
    shortLabel: 'Today',
    subtitle: 'Daily RVR60 ritual',
    icon: BookOpen,
  },
  {
    route: 'review',
    label: 'Review & Study',
    shortLabel: 'Review',
    subtitle: 'Cards, drills & videos',
    icon: Layers,
  },
  {
    route: 'reflect',
    label: 'Reflect & Pray',
    shortLabel: 'Reflect',
    subtitle: 'Pray & meditate the Word',
    icon: Feather,
  },
];

const SECONDARY_NAV: Array<{
  route: NavRoute;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { route: 'roadmap', label: '1-Year Roadmap', shortLabel: 'Roadmap', icon: Compass },
  { route: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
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
    gamification,
    cloudUser,
    cloudStatus,
    firebaseConfigSource,
    signInWithGoogle,
    streak,
    setStreakDrawerOpen,
  } = useApp();

  const isDark = state.settings.theme === 'dark';
  const reviewBadgeText =
    uncompletedReviewWeeks.length > 0
      ? `${uncompletedReviewWeeks.length} quiz`
      : deckStats.dueToday > 0
      ? `${deckStats.dueToday} due`
      : null;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col lg:flex-row">
      {/* Desktop Persistent Editorial Sidebar */}
      <aside
        className="hidden lg:flex lg:w-[280px] lg:shrink-0 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border)] bg-[var(--surface)] z-30"
        aria-label="Primary Navigation"
      >
        <div className="p-6 pb-4 flex items-center justify-between">
          <button
            id="brand-home-btn"
            type="button"
            onClick={() => navigate('today')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <img
              src="./selah-icon.svg"
              alt=""
              className="h-9 w-9 rounded-xl border border-[var(--border)] shadow-xs"
            />
            <div>
              <div className="font-serif-editorial text-xl font-semibold tracking-tight leading-none text-[var(--ink)]">
                Selah365
              </div>
              <div className="font-mono-meta text-[10px] tracking-wider uppercase text-[var(--ink-muted)] mt-1">
                EN Study · ES RVR60
              </div>
            </div>
          </button>

          <button
            id="desktop-theme-toggle"
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            aria-label={isDark ? 'Switch to Warm Paper light mode' : 'Switch to Deep Ink dark mode'}
            title={isDark ? 'Warm Paper (Light)' : 'Deep Ink (Dark)'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {/* 3 Core Daily Rhythm Pillars */}
        <nav className="px-3.5 flex-1 overflow-y-auto space-y-5">
          <div className="space-y-1.5">
            <div className="px-3 pt-1 font-mono-meta text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
              Daily Practice
            </div>
            {PRIMARY_PILLARS.map((item) => {
              const Icon = item.icon;
              const active = route === item.route;
              const isReflect = item.route === 'reflect';
              const showBadge = item.route === 'review' && reviewBadgeText;

              return (
                <button
                  key={item.route}
                  id={`nav-desktop-${item.route}`}
                  type="button"
                  onClick={() => navigate(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-2xl text-left border transition-all cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? isReflect
                        ? 'var(--sage-soft)'
                        : 'var(--accent-soft)'
                      : 'transparent',
                    borderColor: active
                      ? isReflect
                        ? 'var(--sage-border)'
                        : 'var(--accent-border)'
                      : 'transparent',
                  }}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-8 w-8 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                      style={{
                        backgroundColor: active
                          ? isReflect
                            ? 'var(--sage)'
                            : 'var(--accent-strong)'
                          : 'var(--bg-subtle)',
                        color: active ? '#FFFFFF' : 'var(--ink-secondary)',
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block text-sm font-semibold leading-tight truncate ${
                          active ? 'text-[var(--ink)]' : 'text-[var(--ink)]'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="block text-[11px] text-[var(--ink-secondary)] mt-0.5 truncate">
                        {item.subtitle}
                      </span>
                    </span>
                  </span>

                  {showBadge && (
                    <span
                      className="shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-mono-meta font-semibold"
                      style={{
                        backgroundColor: 'var(--sage-soft)',
                        color: 'var(--sage-strong)',
                      }}
                    >
                      {reviewBadgeText}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Secondary Journey & Setup Links */}
          <div className="space-y-1 pt-3 border-t border-[var(--border)]">
            <div className="px-3 pb-1 font-mono-meta text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
              Journey &amp; Setup
            </div>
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
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-subtle)] text-[var(--ink)] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Icon className="h-[17px] w-[17px]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom Mastery & Grace-Aware Progress Footer */}
        <div className="p-4 m-3.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] space-y-3">
          <ProgressRing
            completedSessions={completedSessionsCount}
            completedChapters={completedChaptersCount}
            size={50}
            strokeWidth={4.5}
          />

          {/* Calm Mastery XP Rank Strip */}
          <div className="pt-2.5 border-t border-[var(--border)] space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 font-medium text-[var(--ink)]">
                <Award className="h-3.5 w-3.5 text-[var(--accent)]" />
                {gamification.rank.title}
              </span>
              <span className="font-mono-meta text-[var(--accent-strong)] font-semibold">
                {gamification.totalXp} XP
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${gamification.progressToNextPct}%`,
                  backgroundColor: 'var(--accent)',
                }}
              />
            </div>
          </div>

          {/* Zero-Guilt Daily Rhythm & Streak Protectors Trigger */}
          <button
            id="desktop-streak-btn"
            type="button"
            onClick={() => setStreakDrawerOpen(true)}
            className="w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors cursor-pointer"
            style={{
              backgroundColor: streak.isActiveToday ? 'var(--accent-soft)' : 'var(--surface)',
              borderColor: streak.isActiveToday ? 'var(--accent-border)' : 'var(--border)',
            }}
            title="Open Daily Rhythm & Streak Protectors"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <Flame
                className="h-3.5 w-3.5 shrink-0"
                style={{
                  color: streak.isActiveToday ? 'var(--accent-strong)' : 'var(--accent)',
                }}
              />
              <span className="font-semibold text-[var(--ink)] truncate">
                {streak.currentStreak > 0
                  ? `${streak.currentStreak}-day streak`
                  : 'Start rhythm'}
              </span>
            </span>

            <span className="inline-flex items-center gap-1 font-mono-meta text-[10px] font-semibold text-[var(--sage-strong)] shrink-0">
              <Shield className="h-3 w-3" />
              {streak.protectorsAvailable}/{streak.maxProtectors}
            </span>
          </button>

          {/* Google Account / Cloud Sync Quick Button */}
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
            className="w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors cursor-pointer"
            style={{
              backgroundColor: cloudUser ? 'var(--sage-soft)' : 'var(--surface)',
              borderColor: cloudUser ? 'var(--sage-border)' : 'var(--border)',
              color: cloudUser ? 'var(--sage-strong)' : 'var(--ink-secondary)',
            }}
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <Cloud className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate font-medium">
                {cloudUser
                  ? cloudUser.displayName ?? cloudUser.email ?? 'Google Synced'
                  : firebaseConfigSource !== 'none'
                  ? 'Sign in with Google'
                  : 'Connect Google Sync'}
              </span>
            </span>
            {cloudUser && (
              <span className="font-mono-meta text-[10px] shrink-0">
                {cloudStatus === 'syncing' ? 'Syncing' : 'Synced'}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
        <div className="px-4 h-14 flex items-center justify-between">
          <button
            id="mobile-brand-btn"
            type="button"
            onClick={() => navigate('today')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <img
              src="./selah-icon.svg"
              alt=""
              className="h-7 w-7 rounded-lg border border-[var(--border)]"
            />
            <span className="font-serif-editorial text-lg font-semibold text-[var(--ink)]">
              Selah365
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              id="mobile-cloud-sync-btn"
              type="button"
              onClick={() => navigate('settings')}
              className="p-2 rounded-xl border cursor-pointer"
              style={{
                backgroundColor: cloudUser ? 'var(--sage-soft)' : 'var(--bg)',
                borderColor: cloudUser ? 'var(--sage-border)' : 'var(--border)',
                color: cloudUser ? 'var(--sage-strong)' : 'var(--ink-secondary)',
              }}
              aria-label={cloudUser ? 'Google Cloud Sync Active' : 'Configure Google Cloud Sync'}
              title={cloudUser ? `Synced: ${cloudUser.email ?? ''}` : 'Google Cloud Sync'}
            >
              <Cloud className="h-4 w-4" />
            </button>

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
              aria-label="Open Daily Rhythm and Streak Protectors"
            >
              <Flame className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{streak.currentStreak}</span>
              <span className="opacity-35">·</span>
              <Shield className="h-3 w-3 text-[var(--sage-strong)]" />
              <span className="text-[var(--sage-strong)]">{streak.protectorsAvailable}</span>
            </button>

            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-mono-meta font-medium text-[var(--ink-secondary)]">
              <Award className="h-3 w-3 text-[var(--accent)]" />
              {gamification.totalXp}
            </span>

            <button
              id="mobile-theme-toggle"
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-[var(--border)] text-[var(--ink-secondary)] cursor-pointer"
              aria-label={isDark ? 'Switch to Warm Paper light mode' : 'Switch to Deep Ink dark mode'}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 lg:pl-[280px] pb-24 lg:pb-14 min-w-0">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10 py-6 lg:py-10">
          {children}
        </div>
      </main>

      {/* Mobile Sticky Bottom Navigation: 3 Core Pillars (Today · Review · Reflect) + Roadmap & Settings */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md pb-safe"
        aria-label="Mobile Navigation"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
          {[...PRIMARY_PILLARS, ...SECONDARY_NAV].map((item) => {
            const Icon = item.icon;
            const active = route === item.route;
            const isPillar =
              item.route === 'today' || item.route === 'review' || item.route === 'reflect';
            const showDot = item.route === 'review' && Boolean(reviewBadgeText);
            return (
              <button
                key={item.route}
                id={`nav-mobile-${item.route}`}
                type="button"
                onClick={() => navigate(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 text-[11px] transition-colors cursor-pointer ${
                  active
                    ? item.route === 'reflect'
                      ? 'text-[var(--sage-strong)] font-semibold'
                      : 'text-[var(--accent-strong)] font-semibold'
                    : isPillar
                    ? 'text-[var(--ink)] font-medium'
                    : 'text-[var(--ink-secondary)] font-medium'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {showDot && (
                    <span
                      className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full"
                      style={{ backgroundColor: 'var(--sage)' }}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <StreakDrawer />
    </div>
  );
}
