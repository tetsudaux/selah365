import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  NavRoute,
  PrayerCategory,
  RecallRating,
  ReviewTab,
  SelahStorageState,
  SessionUserProgress,
  StudyCard,
  UserSettings,
  WeeklyReviewProgress,
} from '../types';
import { SCHEDULE_260, getSessionByNumber, getSessionsForWeek } from '../data/scheduleEngine';
import { BUILTIN_STUDY_CARDS, isCardInJourneyScope } from '../data/studyDeck';
import { getTodayIso } from '../lib/dateUtils';
import {
  clearRuntimeFirebaseConfig,
  getActiveFirebaseConfig,
  parseFirebaseConfigInput,
  pullCloudState,
  pushCloudState,
  resetFirebaseInstance,
  saveRuntimeFirebaseConfig,
  signInWithGoogleAccount,
  signOutGoogleAccount,
  subscribeCloudState,
  subscribeGoogleAuth,
  type CloudSyncStatus,
  type CloudUserProfile,
} from '../lib/firebaseSync';
import { mergeSelahStates, stripLocalSecretsForCloud } from '../lib/stateMerge';
import {
  computeDeckStats,
  computeGamificationSummary,
  evaluateCardRecall,
} from '../lib/spacedRepetition';
import {
  getEmptySessionProgress,
  storageRepository,
} from '../lib/storage';
import { computeStreakSummary, recordDailyActivity } from '../lib/streakEngine';
import { AppContext, type AppContextValue } from './useApp';

const VALID_ROUTES: NavRoute[] = ['today', 'review', 'reflect', 'roadmap', 'settings'];

function serializeForDiff(state: SelahStorageState): string {
  const clean = stripLocalSecretsForCloud(state);
  return JSON.stringify({ ...clean, updatedAt: '' });
}

function resolveInitialLocation(): { route: NavRoute; reviewTab: ReviewTab } {
  if (typeof window === 'undefined') return { route: 'today', reviewTab: 'cards' };

  const hashRaw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const pathRaw = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const token = hashRaw || pathRaw;

  if (token === 'library' || token === 'review/library') {
    return { route: 'review', reviewTab: 'library' };
  }
  if (token === 'review/drills') {
    return { route: 'review', reviewTab: 'drills' };
  }
  if (token === 'review/weekly') {
    return { route: 'review', reviewTab: 'weekly' };
  }
  if (VALID_ROUTES.includes(token as NavRoute)) {
    return { route: token as NavRoute, reviewTab: 'cards' };
  }
  return { route: 'today', reviewTab: 'cards' };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialLoc = useMemo(() => resolveInitialLocation(), []);
  const initialFb = useMemo(() => getActiveFirebaseConfig(), []);

  const [state, setState] = useState<SelahStorageState>(() => storageRepository.load());
  const [route, setRoute] = useState<NavRoute>(initialLoc.route);
  const [reviewTab, setReviewTab] = useState<ReviewTab>(initialLoc.reviewTab);
  const [reflectCardId, setReflectCardId] = useState<string | null>(null);
  const [streakDrawerOpen, setStreakDrawerOpen] = useState(false);
  const [todayIso, setTodayIso] = useState<string>(() => getTodayIso());

  // Refresh local calendar day automatically if the PWA stays open past midnight
  useEffect(() => {
    const syncToday = () => {
      const latest = getTodayIso();
      setTodayIso((prev) => (prev === latest ? prev : latest));
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncToday();
    };
    window.addEventListener('focus', syncToday);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', syncToday);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Firebase Google Auth & Firestore Cloud Sync state
  const [fbMeta, setFbMeta] = useState<{
    source: 'runtime' | 'env' | 'none';
    projectId: string | null;
    revision: number;
  }>({
    source: initialFb.source,
    projectId: initialFb.config?.projectId ?? null,
    revision: 0,
  });
  const [cloudUser, setCloudUser] = useState<CloudUserProfile | null>(null);
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>(
    initialFb.config ? 'signed_out' : 'unconfigured'
  );
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<string | null>(null);

  const stateRef = useRef<SelahStorageState>(state);
  const lastSyncedDiffRef = useRef<string>('');
  const initialCloudHydratedRef = useRef<boolean>(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Persist every state change cleanly to localStorage
  useEffect(() => {
    storageRepository.save(state);
  }, [state]);

  // Subscribe to Firebase Google Auth + Firestore real-time state
  useEffect(() => {
    if (fbMeta.source === 'none') {
      return undefined;
    }

    let snapshotUnsub: (() => void) | null = null;
    let cancelled = false;

    const authUnsub = subscribeGoogleAuth((user) => {
      if (cancelled) return;
      snapshotUnsub?.();
      snapshotUnsub = null;
      initialCloudHydratedRef.current = false;

      setCloudUser(user);
      setCloudError(null);

      if (!user) {
        setCloudStatus('signed_out');
        return;
      }

      setCloudStatus('syncing');

      void (async () => {
        try {
          const remote = await pullCloudState(user.uid);
          if (cancelled) return;

          const localSnapshot = stateRef.current;
          const merged = remote ? mergeSelahStates(localSnapshot, remote) : localSnapshot;
          const mergedDiff = serializeForDiff(merged);

          lastSyncedDiffRef.current = mergedDiff;
          initialCloudHydratedRef.current = true;

          if (remote) {
            setState(merged);
          }

          if (!remote || serializeForDiff(remote) !== mergedDiff) {
            await pushCloudState(user.uid, merged);
          }

          if (cancelled) return;
          setLastCloudSyncAt(new Date().toISOString());
          setCloudStatus('synced');

          snapshotUnsub = subscribeCloudState(
            user.uid,
            (liveRemote) => {
              if (cancelled) return;
              const liveDiff = serializeForDiff(liveRemote);
              if (liveDiff === lastSyncedDiffRef.current) return;

              const nextMerged = mergeSelahStates(stateRef.current, liveRemote);
              lastSyncedDiffRef.current = serializeForDiff(nextMerged);
              setState(nextMerged);
              setLastCloudSyncAt(new Date().toISOString());
              setCloudStatus('synced');
            },
            (err) => {
              if (cancelled) return;
              setCloudStatus('error');
              setCloudError(err.message || 'Realtime Firestore sync interrupted.');
            }
          );
        } catch (err) {
          if (cancelled) return;
          setCloudStatus('error');
          setCloudError(
            err instanceof Error
              ? err.message
              : 'Could not sync with Firestore. Check your Firestore database and security rules.'
          );
        }
      })();
    });

    return () => {
      cancelled = true;
      snapshotUnsub?.();
      authUnsub?.();
    };
  }, [fbMeta.revision, fbMeta.source]);

  // Debounced automatic Cloud Firestore push whenever state changes while signed in
  useEffect(() => {
    if (!cloudUser || !initialCloudHydratedRef.current) return;

    const currentDiff = serializeForDiff(state);
    if (currentDiff === lastSyncedDiffRef.current) return;

    const timerId = window.setTimeout(() => {
      setCloudStatus('syncing');
      void pushCloudState(cloudUser.uid, stateRef.current)
        .then(() => {
          lastSyncedDiffRef.current = serializeForDiff(stateRef.current);
          setLastCloudSyncAt(new Date().toISOString());
          setCloudStatus('synced');
          setCloudError(null);
        })
        .catch((err) => {
          setCloudStatus('error');
          setCloudError(
            err instanceof Error ? err.message : 'Cloud save failed — your data is safe locally.'
          );
        });
    }, 900);

    return () => window.clearTimeout(timerId);
  }, [cloudUser, state]);

  // Sync HTML dark class
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Sync hash / browser back-forward navigation (GitHub Pages safe!)
  useEffect(() => {
    const onHashChange = () => {
      const loc = resolveInitialLocation();
      setRoute(loc.route);
      if (loc.route === 'review' && window.location.hash.includes('/')) {
        setReviewTab(loc.reviewTab);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  const navigate = useCallback((next: NavRoute, options?: { reviewTab?: ReviewTab }) => {
    setRoute(next);
    if (options?.reviewTab) {
      setReviewTab(options.reviewTab);
    }
    if (typeof window !== 'undefined') {
      const targetHash =
        next === 'review' && options?.reviewTab && options.reviewTab !== 'cards'
          ? `#/review/${options.reviewTab}`
          : `#/${next}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState({}, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const setActiveSessionNumber = useCallback((sessionNum: number) => {
    const clamped = Math.max(1, Math.min(260, Math.round(sessionNum)));
    setState((prev) => ({
      ...prev,
      activeSessionNumber: clamped,
    }));
  }, []);

  const jumpToSession = useCallback(
    (sessionNum: number) => {
      setActiveSessionNumber(sessionNum);
      navigate('today');
    },
    [navigate, setActiveSessionNumber]
  );

  const getSessionProgress = useCallback(
    (sessionNum: number): SessionUserProgress => {
      return state.sessions[sessionNum] ?? getEmptySessionProgress();
    },
    [state.sessions]
  );

  const toggleChapterChecked = useCallback((sessionNum: number, chapterKey: string) => {
    setState((prev) => {
      const current = prev.sessions[sessionNum] ?? getEmptySessionProgress();
      const exists = current.checkedChapterKeys.includes(chapterKey);
      const nextKeys = exists
        ? current.checkedChapterKeys.filter((k) => k !== chapterKey)
        : [...current.checkedChapterKeys, chapterKey];
      return {
        ...prev,
        sessions: {
          ...prev.sessions,
          [sessionNum]: {
            ...current,
            checkedChapterKeys: nextKeys,
          },
        },
        activityLog: exists
          ? prev.activityLog
          : recordDailyActivity(prev.activityLog, 'chapter', getTodayIso()),
      };
    });
  }, []);

  const checkAllSessionChapters = useCallback((sessionNum: number) => {
    const session = getSessionByNumber(sessionNum);
    const allKeys = session.allChapters.map((c) => c.key);
    setState((prev) => {
      const current = prev.sessions[sessionNum] ?? getEmptySessionProgress();
      const hasUnchecked = allKeys.some((k) => !current.checkedChapterKeys.includes(k));
      return {
        ...prev,
        sessions: {
          ...prev.sessions,
          [sessionNum]: {
            ...current,
            checkedChapterKeys: allKeys,
          },
        },
        activityLog: hasUnchecked
          ? recordDailyActivity(prev.activityLog, 'chapter', getTodayIso())
          : prev.activityLog,
      };
    });
  }, []);

  const recordQuizAnswer = useCallback(
    (sessionNum: number, selectedIndex: number, isCorrect: boolean) => {
      setState((prev) => {
        const current = prev.sessions[sessionNum] ?? getEmptySessionProgress();
        return {
          ...prev,
          sessions: {
            ...prev.sessions,
            [sessionNum]: {
              ...current,
              quizSelectedIndex: selectedIndex,
              quizCorrect: isCorrect,
            },
          },
          activityLog: recordDailyActivity(prev.activityLog, 'quiz', getTodayIso()),
        };
      });
    },
    []
  );

  const saveReflection = useCallback((sessionNum: number, text: string) => {
    setState((prev) => {
      const current = prev.sessions[sessionNum] ?? getEmptySessionProgress();
      const today = getTodayIso();
      const shouldRecordReflection =
        text.trim().length >= 3 && !prev.activityLog[today]?.types.includes('reflection');
      return {
        ...prev,
        sessions: {
          ...prev.sessions,
          [sessionNum]: {
            ...current,
            reflectionText: text,
          },
        },
        activityLog: shouldRecordReflection
          ? recordDailyActivity(prev.activityLog, 'reflection', today)
          : prev.activityLog,
      };
    });
  }, []);

  const addReadingSeconds = useCallback((sessionNum: number, deltaSeconds: number) => {
    if (deltaSeconds <= 0) return;
    setState((prev) => {
      const current = prev.sessions[sessionNum] ?? getEmptySessionProgress();
      return {
        ...prev,
        sessions: {
          ...prev.sessions,
          [sessionNum]: {
            ...current,
            readingSecondsSpent: current.readingSecondsSpent + deltaSeconds,
          },
        },
      };
    });
  }, []);

  const completeSession = useCallback((sessionNum: number) => {
    const session = getSessionByNumber(sessionNum);
    const allKeys = session.allChapters.map((c) => c.key);
    setState((prev) => {
      const current = prev.sessions[sessionNum] ?? getEmptySessionProgress();
      return {
        ...prev,
        sessions: {
          ...prev.sessions,
          [sessionNum]: {
            ...current,
            completed: true,
            completedAt: new Date().toISOString(),
            checkedChapterKeys: Array.from(new Set([...current.checkedChapterKeys, ...allKeys])),
          },
        },
        activityLog: recordDailyActivity(prev.activityLog, 'session', getTodayIso()),
      };
    });
  }, []);

  const uncompleteSession = useCallback((sessionNum: number) => {
    setState((prev) => {
      const current = prev.sessions[sessionNum] ?? getEmptySessionProgress();
      return {
        ...prev,
        sessions: {
          ...prev.sessions,
          [sessionNum]: {
            ...current,
            completed: false,
            completedAt: undefined,
          },
        },
      };
    });
  }, []);

  const saveCustomAiGuide = useCallback((sessionNum: number, markdown: string) => {
    setState((prev) => {
      const current = prev.sessions[sessionNum] ?? getEmptySessionProgress();
      return {
        ...prev,
        sessions: {
          ...prev.sessions,
          [sessionNum]: {
            ...current,
            customAiGuide: markdown,
          },
        },
      };
    });
  }, []);

  const toggleVideoWatched = useCallback((videoId: string) => {
    setState((prev) => {
      const exists = prev.watchedVideoIds.includes(videoId);
      return {
        ...prev,
        watchedVideoIds: exists
          ? prev.watchedVideoIds.filter((id) => id !== videoId)
          : [...prev.watchedVideoIds, videoId],
        activityLog: exists
          ? prev.activityLog
          : recordDailyActivity(prev.activityLog, 'video', getTodayIso()),
      };
    });
  }, []);

  const setCustomVideoId = useCallback((videoId: string, youtubeId: string | null) => {
    setState((prev) => {
      const nextMap = { ...prev.customVideoIds };
      if (youtubeId && youtubeId.trim()) {
        nextMap[videoId] = youtubeId.trim();
      } else {
        delete nextMap[videoId];
      }
      return {
        ...prev,
        customVideoIds: nextMap,
      };
    });
  }, []);

  const saveWeeklyReview = useCallback((weekNumber: number, progress: WeeklyReviewProgress) => {
    setState((prev) => ({
      ...prev,
      weeklyReviews: {
        ...prev.weeklyReviews,
        [weekNumber]: progress,
      },
      activityLog: progress.completed
        ? recordDailyActivity(prev.activityLog, 'weekly_review', getTodayIso())
        : prev.activityLog,
    }));
  }, []);

  // === PEDAGOGICAL ACTIONS ===
  const reviewStudyCard = useCallback((cardId: string, rating: RecallRating): number => {
    const { xpEarned: previewXp } = evaluateCardRecall(state.cardMastery[cardId], rating);
    setState((prev) => {
      const { nextState, xpEarned } = evaluateCardRecall(prev.cardMastery[cardId], rating);
      return {
        ...prev,
        cardMastery: {
          ...prev.cardMastery,
          [cardId]: nextState,
        },
        bonusXp: prev.bonusXp + xpEarned,
        activityLog: recordDailyActivity(prev.activityLog, 'flashcard', getTodayIso()),
      };
    });
    return previewXp;
  }, [state.cardMastery]);

  const addCustomStudyCard = useCallback(
    (input: {
      frontPrompt: string;
      backAnswer: string;
      backExplanation: string;
      rootOrRef?: string;
      sessionNumber?: number;
    }) => {
      const card: StudyCard = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'CUSTOM',
        frontPrompt: input.frontPrompt.trim(),
        frontSublabel: input.sessionNumber
          ? `Personal Note · Session ${input.sessionNumber}`
          : 'Personal Study Card',
        backAnswer: input.backAnswer.trim(),
        backExplanation: input.backExplanation.trim() || 'Added to your personal spaced-repetition deck.',
        rootOrRef: input.rootOrRef?.trim() || undefined,
        sessionNumber: input.sessionNumber,
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        customCards: [card, ...prev.customCards],
      }));
    },
    []
  );

  const deleteCustomStudyCard = useCallback((cardId: string) => {
    setState((prev) => {
      const nextMastery = { ...prev.cardMastery };
      delete nextMastery[cardId];
      return {
        ...prev,
        customCards: prev.customCards.filter((c) => c.id !== cardId),
        cardMastery: nextMastery,
      };
    });
  }, []);

  const recordDrillComplete = useCallback((xpBonus = 0) => {
    setState((prev) => ({
      ...prev,
      drillsCompletedCount: prev.drillsCompletedCount + 1,
      bonusXp: prev.bonusXp + Math.max(0, xpBonus),
      activityLog: recordDailyActivity(prev.activityLog, 'drill', getTodayIso()),
    }));
  }, []);

  // === REFLECTION, PRAYER & WORD MEDITATION ACTIONS ===
  const openReflectWithCard = useCallback(
    (cardId: string) => {
      setReflectCardId(cardId);
      navigate('reflect');
    },
    [navigate]
  );

  const addPrayer = useCallback(
    (input: {
      title: string;
      body: string;
      category: PrayerCategory;
      sessionNumber?: number;
      passageRef?: string;
    }) => {
      const entry = {
        id: `prayer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: input.title.trim() || 'Quiet Prayer',
        body: input.body.trim(),
        category: input.category,
        createdAt: new Date().toISOString(),
        sessionNumber: input.sessionNumber,
        passageRef: input.passageRef?.trim() || undefined,
        answered: false,
      };
      setState((prev) => ({
        ...prev,
        prayers: [entry, ...prev.prayers],
        activityLog: recordDailyActivity(prev.activityLog, 'prayer', getTodayIso()),
      }));
    },
    []
  );

  const togglePrayerAnswered = useCallback((prayerId: string, answeredNote?: string) => {
    setState((prev) => ({
      ...prev,
      prayers: prev.prayers.map((p) => {
        if (p.id !== prayerId) return p;
        const nextAnswered = !p.answered;
        return {
          ...p,
          answered: nextAnswered,
          answeredAt: nextAnswered ? new Date().toISOString() : undefined,
          answeredNote: nextAnswered ? answeredNote ?? p.answeredNote : p.answeredNote,
        };
      }),
    }));
  }, []);

  const deletePrayer = useCallback((prayerId: string) => {
    setState((prev) => ({
      ...prev,
      prayers: prev.prayers.filter((p) => p.id !== prayerId),
    }));
  }, []);

  const logLectioSession = useCallback(
    (input: {
      sessionNumber: number;
      passageRef: string;
      anchorWord: string;
      meditationNote?: string;
      prayerText: string;
      sourceKind?: 'today' | 'review';
    }) => {
      const today = getTodayIso();
      const log = {
        id: `lectio-${Date.now()}`,
        dateIso: today,
        sessionNumber: input.sessionNumber,
        passageRef: input.passageRef.trim(),
        anchorWord: input.anchorWord.trim(),
        meditationNote: input.meditationNote?.trim() || undefined,
        prayerText: input.prayerText.trim(),
        sourceKind: input.sourceKind ?? 'today',
      };
      setState((prev) => ({
        ...prev,
        lectioLogs: [log, ...prev.lectioLogs],
        activityLog: recordDailyActivity(prev.activityLog, 'meditation', today),
      }));
    },
    []
  );

  // === SETTINGS & PORTABLE BACKUP ===
  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  // Derived metrics
  const {
    sessions: stateSessions,
    weeklyReviews: stateWeeklyReviews,
    customCards: stateCustomCards,
    cardMastery: stateCardMastery,
    activityLog: stateActivityLog,
  } = state;

  const allStudyCards = useMemo(
    () => [...stateCustomCards, ...BUILTIN_STUDY_CARDS],
    [stateCustomCards]
  );

  const {
    completedSessionsCount,
    completedChaptersCount,
    nextUncompletedSessionNumber,
    maxSessionReached,
    unlockedReviewWeeks,
    uncompletedReviewWeeks,
  } = useMemo(() => {
    let completedCount = 0;
    const chapterSet = new Set<string>();
    let firstIncomplete = 260;
    let foundIncomplete = false;
    let highestCompleted = 1;

    for (const s of SCHEDULE_260) {
      const p = stateSessions[s.sessionNumber];
      if (p?.completed) {
        completedCount += 1;
        if (s.sessionNumber > highestCompleted) {
          highestCompleted = s.sessionNumber;
        }
        for (const ch of s.allChapters) {
          chapterSet.add(ch.key);
        }
      } else {
        if (!foundIncomplete) {
          firstIncomplete = s.sessionNumber;
          foundIncomplete = true;
        }
        if (p?.checkedChapterKeys?.length) {
          for (const key of p.checkedChapterKeys) {
            chapterSet.add(key);
          }
        }
      }
    }

    const unlocked: number[] = [];
    const uncompleted: number[] = [];
    for (let week = 1; week <= 52; week++) {
      const weekSessions = getSessionsForWeek(week);
      const allFiveDone = weekSessions.every((ws) => stateSessions[ws.sessionNumber]?.completed);
      if (allFiveDone) {
        unlocked.push(week);
        if (!stateWeeklyReviews[week]?.completed) {
          uncompleted.push(week);
        }
      }
    }

    return {
      completedSessionsCount: completedCount,
      completedChaptersCount: chapterSet.size,
      nextUncompletedSessionNumber: firstIncomplete,
      maxSessionReached: Math.max(1, state.activeSessionNumber, firstIncomplete, highestCompleted),
      unlockedReviewWeeks: unlocked,
      uncompletedReviewWeeks: uncompleted,
    };
  }, [state.activeSessionNumber, stateSessions, stateWeeklyReviews]);

  const deckStats = useMemo(() => {
    const journeyCards = allStudyCards.filter((card) =>
      isCardInJourneyScope(card, maxSessionReached)
    );
    return computeDeckStats(journeyCards, stateCardMastery, todayIso);
  }, [allStudyCards, maxSessionReached, stateCardMastery, todayIso]);

  const streak = useMemo(
    () => computeStreakSummary(stateActivityLog, todayIso),
    [stateActivityLog, todayIso]
  );

  const gamification = useMemo(
    () =>
      computeGamificationSummary(
        state,
        completedSessionsCount,
        completedChaptersCount,
        streak.bestStreak,
        streak.totalActiveDays
      ),
    [state, completedSessionsCount, completedChaptersCount, streak.bestStreak, streak.totalActiveDays]
  );

  const exportBackupJson = useCallback(() => {
    return storageRepository.exportJson(state);
  }, [state]);

  const importBackupJson = useCallback((rawJson: string) => {
    const result = storageRepository.importJson(rawJson);
    if (result.ok) {
      setState(result.state);
      return { ok: true as const };
    }
    return { ok: false as const, error: result.error };
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = storageRepository.reset();
    setState(fresh);
  }, []);

  // === FIREBASE GOOGLE AUTH & CLOUD SYNC ACTIONS ===
  const signInWithGoogle = useCallback(async () => {
    setCloudError(null);
    setCloudStatus('connecting');
    try {
      const user = await signInWithGoogleAccount();
      if (!user) {
        // Popup closed or redirect started
        setCloudStatus(fbMeta.source === 'none' ? 'unconfigured' : 'signed_out');
      }
    } catch (err) {
      setCloudStatus('error');
      setCloudError(
        err instanceof Error ? err.message : 'Google sign-in could not complete.'
      );
    }
  }, [fbMeta.source]);

  const signOutGoogle = useCallback(async () => {
    setCloudError(null);
    try {
      await signOutGoogleAccount();
      setCloudUser(null);
      setCloudStatus(fbMeta.source === 'none' ? 'unconfigured' : 'signed_out');
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Sign-out failed.');
    }
  }, [fbMeta.source]);

  const syncCloudNow = useCallback(async () => {
    if (!cloudUser) return;
    setCloudError(null);
    setCloudStatus('syncing');
    try {
      const remote = await pullCloudState(cloudUser.uid);
      const merged = remote ? mergeSelahStates(stateRef.current, remote) : stateRef.current;
      lastSyncedDiffRef.current = serializeForDiff(merged);
      setState(merged);
      await pushCloudState(cloudUser.uid, merged);
      setLastCloudSyncAt(new Date().toISOString());
      setCloudStatus('synced');
    } catch (err) {
      setCloudStatus('error');
      setCloudError(
        err instanceof Error ? err.message : 'Could not complete manual cloud sync.'
      );
    }
  }, [cloudUser]);

  const configureFirebaseRuntime = useCallback(
    async (rawConfig: string): Promise<{ ok: true } | { ok: false; error: string }> => {
      const parsed = parseFirebaseConfigInput(rawConfig);
      if (!parsed.ok) {
        return { ok: false, error: parsed.error };
      }
      await resetFirebaseInstance();
      saveRuntimeFirebaseConfig(parsed.config);
      setCloudError(null);
      setCloudStatus('signed_out');
      setFbMeta((prev) => ({
        source: 'runtime',
        projectId: parsed.config.projectId,
        revision: prev.revision + 1,
      }));
      return { ok: true };
    },
    []
  );

  const clearFirebaseRuntime = useCallback(async () => {
    await signOutGoogleAccount().catch(() => {});
    clearRuntimeFirebaseConfig();
    await resetFirebaseInstance();
    const fallback = getActiveFirebaseConfig();
    setCloudUser(null);
    setCloudError(null);
    setLastCloudSyncAt(null);
    setCloudStatus(fallback.config ? 'signed_out' : 'unconfigured');
    setFbMeta((prev) => ({
      source: fallback.source,
      projectId: fallback.config?.projectId ?? null,
      revision: prev.revision + 1,
    }));
  }, []);

  const value: AppContextValue = {
    state,
    route,
    navigate,
    reviewTab,
    setReviewTab,
    activeSessionNumber: state.activeSessionNumber,
    setActiveSessionNumber,
    jumpToSession,
    getSessionProgress,
    toggleChapterChecked,
    checkAllSessionChapters,
    recordQuizAnswer,
    saveReflection,
    addReadingSeconds,
    completeSession,
    uncompleteSession,
    saveCustomAiGuide,
    toggleVideoWatched,
    setCustomVideoId,
    saveWeeklyReview,
    allStudyCards,
    deckStats,
    reviewStudyCard,
    addCustomStudyCard,
    deleteCustomStudyCard,
    recordDrillComplete,
    reflectCardId,
    setReflectCardId,
    openReflectWithCard,
    addPrayer,
    togglePrayerAnswered,
    deletePrayer,
    logLectioSession,
    cloudUser,
    cloudStatus,
    cloudError,
    lastCloudSyncAt,
    firebaseConfigSource: fbMeta.source,
    firebaseProjectId: fbMeta.projectId,
    signInWithGoogle,
    signOutGoogle,
    syncCloudNow,
    configureFirebaseRuntime,
    clearFirebaseRuntime,
    updateSettings,
    toggleTheme,
    exportBackupJson,
    importBackupJson,
    resetAllProgress,
    streakDrawerOpen,
    setStreakDrawerOpen,
    streak,
    completedSessionsCount,
    completedChaptersCount,
    nextUncompletedSessionNumber,
    unlockedReviewWeeks,
    uncompletedReviewWeeks,
    gamification,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
