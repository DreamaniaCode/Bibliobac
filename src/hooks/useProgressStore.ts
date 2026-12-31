import {useCallback, useEffect, useState} from 'react';
import type {AudioVoiceId, NovelId, QuizAttempt, QuizCategory, StudentProgress} from '../types';

const STORAGE_KEY = 'bibliobac_1bac_progress_v1';
const VALID_VOICES: AudioVoiceId[] = ['Kore', 'Charon', 'Zephyr', 'Puck'];

const DEFAULT_PROGRESS: StudentProgress = {
  readChapters: {
    'boite-merveilles': [],
    antigone: [],
    'dernier-jour': [],
  },
  listenedAudio: {
    'boite-merveilles': [],
    antigone: [],
    'dernier-jour': [],
  },
  bookmarkedQuotes: [],
  quizAttempts: [],
  bestScores: {},
  studyDates: [],
  lastVisited: null,
  speechRate: 1,
  preferredVoiceURI: '',
  studioVoice: 'Kore',
};

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadInitialProgress(): StudentProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    const rawVoice = parsed.studioVoice;
    return {
      readChapters: {
        'boite-merveilles': Array.isArray(parsed.readChapters?.['boite-merveilles'])
          ? parsed.readChapters['boite-merveilles']
          : [],
        antigone: Array.isArray(parsed.readChapters?.antigone) ? parsed.readChapters.antigone : [],
        'dernier-jour': Array.isArray(parsed.readChapters?.['dernier-jour'])
          ? parsed.readChapters['dernier-jour']
          : [],
      },
      listenedAudio: {
        'boite-merveilles': Array.isArray(parsed.listenedAudio?.['boite-merveilles'])
          ? parsed.listenedAudio['boite-merveilles']
          : [],
        antigone: Array.isArray(parsed.listenedAudio?.antigone) ? parsed.listenedAudio.antigone : [],
        'dernier-jour': Array.isArray(parsed.listenedAudio?.['dernier-jour'])
          ? parsed.listenedAudio['dernier-jour']
          : [],
      },
      bookmarkedQuotes: Array.isArray(parsed.bookmarkedQuotes) ? parsed.bookmarkedQuotes : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      studyDates: Array.isArray(parsed.studyDates) ? parsed.studyDates : [],
      lastVisited: parsed.lastVisited ?? null,
      speechRate: typeof parsed.speechRate === 'number' ? parsed.speechRate : 1,
      preferredVoiceURI: typeof parsed.preferredVoiceURI === 'string' ? parsed.preferredVoiceURI : '',
      studioVoice: rawVoice && VALID_VOICES.includes(rawVoice) ? rawVoice : 'Kore',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function computeStreak(studyDates: string[]): number {
  if (studyDates.length === 0) return 0;
  const set = new Set(studyDates);
  const cursor = new Date();
  let streak = 0;

  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  if (!set.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(fmt(cursor))) return 0;
  }

  while (set.has(fmt(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function useProgressStore() {
  const [progress, setProgress] = useState<StudentProgress>(loadInitialProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  const touchStudyDate = (dates: string[]): string[] => {
    const today = todayKey();
    if (dates.includes(today)) return dates;
    return [...dates.slice(-90), today];
  };

  const toggleChapterRead = useCallback((novelId: NovelId, chapterId: string) => {
    setProgress((prev) => {
      const list = prev.readChapters[novelId] || [];
      const exists = list.includes(chapterId);
      const nextList = exists ? list.filter((id) => id !== chapterId) : [...list, chapterId];
      return {
        ...prev,
        readChapters: {...prev.readChapters, [novelId]: nextList},
        studyDates: exists ? prev.studyDates : touchStudyDate(prev.studyDates),
        lastVisited: {novelId, chapterId},
      };
    });
  }, []);

  const markAudioListened = useCallback((novelId: NovelId, trackId: string) => {
    setProgress((prev) => {
      const list = prev.listenedAudio[novelId] || [];
      if (list.includes(trackId)) return prev;
      return {
        ...prev,
        listenedAudio: {...prev.listenedAudio, [novelId]: [...list, trackId]},
        studyDates: touchStudyDate(prev.studyDates),
      };
    });
  }, []);

  const toggleBookmarkQuote = useCallback((quoteId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedQuotes.includes(quoteId);
      return {
        ...prev,
        bookmarkedQuotes: exists
          ? prev.bookmarkedQuotes.filter((id) => id !== quoteId)
          : [...prev.bookmarkedQuotes, quoteId],
      };
    });
  }, []);

  const recordQuizAttempt = useCallback(
    (payload: {
      novelId: NovelId | 'mixed';
      category: QuizCategory | 'Toutes';
      score: number;
      total: number;
      missedIds: string[];
    }): string => {
      const id = `qa-${Date.now()}`;
      setProgress((prev) => {
        const pct = payload.total > 0 ? Math.round((payload.score / payload.total) * 100) : 0;
        const currentBest = prev.bestScores[payload.novelId] ?? 0;
        const attempt: QuizAttempt = {
          id,
          dateIso: new Date().toISOString(),
          ...payload,
        };
        return {
          ...prev,
          quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 40),
          bestScores: {
            ...prev.bestScores,
            [payload.novelId]: Math.max(currentBest, pct),
          },
          studyDates: touchStudyDate(prev.studyDates),
        };
      });
      return id;
    },
    []
  );

  const mergeCloudProgress = useCallback((cloud: Partial<StudentProgress>) => {
    setProgress((prev) => {
      const union = (a: string[] = [], b: string[] = []) => Array.from(new Set([...a, ...b]));
      const bestScores: Partial<Record<NovelId | 'mixed', number>> = {...prev.bestScores};
      if (cloud.bestScores) {
        (Object.keys(cloud.bestScores) as Array<NovelId | 'mixed'>).forEach((key) => {
          const val = cloud.bestScores?.[key];
          if (typeof val === 'number') {
            bestScores[key] = Math.max(bestScores[key] ?? 0, val);
          }
        });
      }
      return {
        ...prev,
        readChapters: {
          'boite-merveilles': union(
            prev.readChapters['boite-merveilles'],
            cloud.readChapters?.['boite-merveilles']
          ),
          antigone: union(prev.readChapters.antigone, cloud.readChapters?.antigone),
          'dernier-jour': union(
            prev.readChapters['dernier-jour'],
            cloud.readChapters?.['dernier-jour']
          ),
        },
        listenedAudio: {
          'boite-merveilles': union(
            prev.listenedAudio['boite-merveilles'],
            cloud.listenedAudio?.['boite-merveilles']
          ),
          antigone: union(prev.listenedAudio.antigone, cloud.listenedAudio?.antigone),
          'dernier-jour': union(
            prev.listenedAudio['dernier-jour'],
            cloud.listenedAudio?.['dernier-jour']
          ),
        },
        bookmarkedQuotes: union(prev.bookmarkedQuotes, cloud.bookmarkedQuotes),
        studyDates: union(prev.studyDates, cloud.studyDates).slice(-90),
        bestScores,
        studioVoice:
          cloud.studioVoice && VALID_VOICES.includes(cloud.studioVoice)
            ? cloud.studioVoice
            : prev.studioVoice,
        speechRate: typeof cloud.speechRate === 'number' ? cloud.speechRate : prev.speechRate,
      };
    });
  }, []);

  const setLastVisited = useCallback((novelId: NovelId, chapterId?: string) => {
    setProgress((prev) => {
      if (prev.lastVisited?.novelId === novelId && prev.lastVisited?.chapterId === chapterId) {
        return prev;
      }
      return {...prev, lastVisited: {novelId, chapterId}};
    });
  }, []);

  const setSpeechSettings = useCallback((rate: number, studioVoice?: AudioVoiceId) => {
    setProgress((prev) => ({
      ...prev,
      speechRate: rate,
      studioVoice: studioVoice ?? prev.studioVoice,
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    progress,
    streak: computeStreak(progress.studyDates),
    toggleChapterRead,
    markAudioListened,
    toggleBookmarkQuote,
    recordQuizAttempt,
    mergeCloudProgress,
    setLastVisited,
    setSpeechSettings,
    resetProgress,
  };
}
