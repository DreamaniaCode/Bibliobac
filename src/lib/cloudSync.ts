import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import type {AudioVoiceId, NovelId, StudentProgress} from '../types';
import {OperationType, auth, db, handleFirestoreError} from './firebase';

export interface CloudExamAttempt {
  id: string;
  examId: string;
  dateIso: string;
  durationUsedMin: number;
  durationLimitMin: number;
  studyScore: number;
  writingScore: number;
  totalScore: number;
  strictMode: boolean;
}

function clampList(items: string[], maxLen: number): string[] {
  return Array.from(new Set(items.filter((x) => typeof x === 'string' && x.length > 0))).slice(
    0,
    maxLen
  );
}

function clampNum(value: number | undefined, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export async function saveCloudProgress(uid: string, progress: StudentProgress): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified || auth.currentUser.uid !== uid) return;
  const path = `users/${uid}/progress/summary`;
  const ref = doc(db, 'users', uid, 'progress', 'summary');

  const payload = {
    ownerId: uid,
    readBoite: clampList(progress.readChapters['boite-merveilles'], 20),
    readAntigone: clampList(progress.readChapters.antigone, 20),
    readDernierJour: clampList(progress.readChapters['dernier-jour'], 20),
    listenedBoite: clampList(progress.listenedAudio['boite-merveilles'], 25),
    listenedAntigone: clampList(progress.listenedAudio.antigone, 25),
    listenedDernierJour: clampList(progress.listenedAudio['dernier-jour'], 25),
    bookmarkedQuotes: clampList(progress.bookmarkedQuotes, 40),
    studyDates: clampList(progress.studyDates, 120),
    bestScoreBoite: clampNum(progress.bestScores['boite-merveilles'], -1, 100, -1),
    bestScoreAntigone: clampNum(progress.bestScores.antigone, -1, 100, -1),
    bestScoreDernierJour: clampNum(progress.bestScores['dernier-jour'], -1, 100, -1),
    bestScoreMixed: clampNum(progress.bestScores.mixed, -1, 100, -1),
    studioVoice: (['Kore', 'Charon', 'Zephyr', 'Puck'].includes(progress.studioVoice)
      ? progress.studioVoice
      : 'Kore') as AudioVoiceId,
    speechRate: clampNum(progress.speechRate, 0.7, 1.6, 1),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCloudProgress(uid: string): Promise<Partial<StudentProgress> | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return null;
  const path = `users/${uid}/progress/summary`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'progress', 'summary'));
    if (!snap.exists()) return null;
    const d = snap.data();
    const bestScores: Partial<Record<NovelId | 'mixed', number>> = {};
    if (typeof d.bestScoreBoite === 'number' && d.bestScoreBoite >= 0) {
      bestScores['boite-merveilles'] = d.bestScoreBoite;
    }
    if (typeof d.bestScoreAntigone === 'number' && d.bestScoreAntigone >= 0) {
      bestScores.antigone = d.bestScoreAntigone;
    }
    if (typeof d.bestScoreDernierJour === 'number' && d.bestScoreDernierJour >= 0) {
      bestScores['dernier-jour'] = d.bestScoreDernierJour;
    }
    if (typeof d.bestScoreMixed === 'number' && d.bestScoreMixed >= 0) {
      bestScores.mixed = d.bestScoreMixed;
    }
    return {
      readChapters: {
        'boite-merveilles': Array.isArray(d.readBoite) ? d.readBoite : [],
        antigone: Array.isArray(d.readAntigone) ? d.readAntigone : [],
        'dernier-jour': Array.isArray(d.readDernierJour) ? d.readDernierJour : [],
      },
      listenedAudio: {
        'boite-merveilles': Array.isArray(d.listenedBoite) ? d.listenedBoite : [],
        antigone: Array.isArray(d.listenedAntigone) ? d.listenedAntigone : [],
        'dernier-jour': Array.isArray(d.listenedDernierJour) ? d.listenedDernierJour : [],
      },
      bookmarkedQuotes: Array.isArray(d.bookmarkedQuotes) ? d.bookmarkedQuotes : [],
      studyDates: Array.isArray(d.studyDates) ? d.studyDates : [],
      bestScores,
      studioVoice: typeof d.studioVoice === 'string' ? (d.studioVoice as AudioVoiceId) : 'Kore',
      speechRate: typeof d.speechRate === 'number' ? d.speechRate : 1,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudExamAttempt(
  uid: string,
  attempt: Omit<CloudExamAttempt, 'dateIso'>
): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified || auth.currentUser.uid !== uid) return;
  const safeId = attempt.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100) || `ex-${Date.now()}`;
  const path = `users/${uid}/examAttempts/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'examAttempts', safeId), {
      ownerId: uid,
      examId: attempt.examId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80),
      durationUsedMin: clampNum(attempt.durationUsedMin, 0, 300, 0),
      durationLimitMin: clampNum(attempt.durationLimitMin, 1, 300, 120),
      studyScore: clampNum(attempt.studyScore, 0, 10, 0),
      writingScore: clampNum(attempt.writingScore, 0, 10, 0),
      totalScore: clampNum(attempt.totalScore, 0, 20, 0),
      strictMode: Boolean(attempt.strictMode),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadCloudExamAttempts(uid: string): Promise<CloudExamAttempt[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
  const path = `users/${uid}/examAttempts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'examAttempts'),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt && typeof d.createdAt.toDate === 'function' ? d.createdAt.toDate() : new Date();
      return {
        id: docSnap.id,
        examId: typeof d.examId === 'string' ? d.examId : '',
        dateIso: ts.toISOString(),
        durationUsedMin: typeof d.durationUsedMin === 'number' ? d.durationUsedMin : 0,
        durationLimitMin: typeof d.durationLimitMin === 'number' ? d.durationLimitMin : 120,
        studyScore: typeof d.studyScore === 'number' ? d.studyScore : 0,
        writingScore: typeof d.writingScore === 'number' ? d.writingScore : 0,
        totalScore: typeof d.totalScore === 'number' ? d.totalScore : 0,
        strictMode: Boolean(d.strictMode),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudQuizAttempt(
  uid: string,
  payload: {
    id: string;
    novelId: NovelId | 'mixed';
    category: string;
    score: number;
    total: number;
  }
): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified || auth.currentUser.uid !== uid) return;
  const safeId = payload.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100) || `qz-${Date.now()}`;
  const path = `users/${uid}/quizAttempts/${safeId}`;
  const total = Math.max(1, Math.min(50, Math.round(payload.total)));
  const score = Math.max(0, Math.min(total, Math.round(payload.score)));
  try {
    await setDoc(doc(db, 'users', uid, 'quizAttempts', safeId), {
      ownerId: uid,
      novelId: payload.novelId,
      category: payload.category.slice(0, 40) || 'Toutes',
      score,
      total,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
