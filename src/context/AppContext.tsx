import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { BUILTIN_STUDY_CARDS } from '../data/studyDeck';
import { getGraceDriftDays, getTodayIso } from '../lib/dateUtils';
import {
  computeDeckStats,
  computeGamificationSummary,
  evaluateCardRecall,
} from '../lib/spacedRepetition';
import {
  getEmptySessionProgress,
  storageRepository,
} from '../lib/storage';
import { AppContext, type AppContextValue } from './useApp';

const VALID_ROUTES: NavRoute[] = ['today', 'review', 'reflect', 'roadmap', 'settings'];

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
  const [state, setState] = useState<SelahStorageState>(() => storageRepository.load());
  const [route, setRoute] = useState<NavRoute>(initialLoc.route);
  const [reviewTab, setReviewTab] = useState<ReviewTab>(initialLoc.reviewTab);
  const [reflectCardId, setReflectCardId] = useState<string | null>(null);
  const [graceDrawerOpen, setGraceDrawerOpen] = useState(false);

  // Persist every state change cleanly
  useEffect(() => {
    storageRepository.save(state);
  }, [state]);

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
      };
    });
  }, []);

  const checkAllSessionChapters = useCallback((sessionNum: number) => {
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
            checkedChapterKeys: allKeys,
          },
        },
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
        };
      });
    },
    []
  );

  const saveReflection = useCallback((sessionNum: number, text: string) => {
    setState((prev) => {
      const current = prev.sessions[sessionNum] ?? getEmptySessionProgress();
      return {
        ...prev,
        sessions: {
          ...prev.sessions,
          [sessionNum]: {
            ...current,
            reflectionText: text,
          },
        },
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
      const log = {
        id: `lectio-${Date.now()}`,
        dateIso: getTodayIso(),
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
  } = state;

  const allStudyCards = useMemo(
    () => [...stateCustomCards, ...BUILTIN_STUDY_CARDS],
    [stateCustomCards]
  );

  const deckStats = useMemo(
    () => computeDeckStats(allStudyCards, stateCardMastery),
    [allStudyCards, stateCardMastery]
  );

  const {
    completedSessionsCount,
    completedChaptersCount,
    nextUncompletedSessionNumber,
    unlockedReviewWeeks,
    uncompletedReviewWeeks,
  } = useMemo(() => {
    let completedCount = 0;
    const chapterSet = new Set<string>();
    let firstIncomplete = 260;
    let foundIncomplete = false;

    for (const s of SCHEDULE_260) {
      const p = stateSessions[s.sessionNumber];
      if (p?.completed) {
        completedCount += 1;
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
      unlockedReviewWeeks: unlocked,
      uncompletedReviewWeeks: uncompleted,
    };
  }, [stateSessions, stateWeeklyReviews]);

  const gamification = useMemo(
    () => computeGamificationSummary(state, completedSessionsCount, completedChaptersCount),
    [state, completedSessionsCount, completedChaptersCount]
  );

  const graceDriftDays = useMemo(
    () =>
      getGraceDriftDays(
        state.settings.startDateIso,
        nextUncompletedSessionNumber,
        state.settings.graceDaysShifted
      ),
    [state.settings.startDateIso, nextUncompletedSessionNumber, state.settings.graceDaysShifted]
  );

  const recalibrateScheduleToToday = useCallback(() => {
    const index = Math.max(0, nextUncompletedSessionNumber - 1);
    const weekOffset = Math.floor(index / 5);
    const dayInWeek = index % 5;
    const baseOffset = weekOffset * 7 + dayInWeek;

    const today = new Date();
    const startParts = state.settings.startDateIso.split('-').map(Number);
    const startDate = new Date(startParts[0], (startParts[1] || 1) - 1, startParts[2] || 1);
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const diffDays = Math.round(
      (todayMidnight.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const neededGraceShift = Math.max(0, diffDays - baseOffset);

    if (diffDays < baseOffset) {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          startDateIso: getTodayIso(),
          graceDaysShifted: 0,
        },
      }));
    } else {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          graceDaysShifted: neededGraceShift,
        },
      }));
    }
  }, [nextUncompletedSessionNumber, state.settings.startDateIso]);

  const shiftScheduleByDays = useCallback((days: number) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        graceDaysShifted: Math.max(0, prev.settings.graceDaysShifted + days),
      },
    }));
  }, []);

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
    updateSettings,
    toggleTheme,
    recalibrateScheduleToToday,
    shiftScheduleByDays,
    exportBackupJson,
    importBackupJson,
    resetAllProgress,
    graceDrawerOpen,
    setGraceDrawerOpen,
    completedSessionsCount,
    completedChaptersCount,
    nextUncompletedSessionNumber,
    unlockedReviewWeeks,
    uncompletedReviewWeeks,
    graceDriftDays,
    gamification,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
