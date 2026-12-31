import {useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  FileDown,
  FileText,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {EXAM_PAPERS, type ExamPaper, type ExamQuestion} from '../data/exams';
import {NOVEL_MAP, NOVELS} from '../data/novels';
import {OFFICIAL_RUBRIC} from '../data/productionEcrite';
import {loadCloudExamAttempts, saveCloudExamAttempt} from '../lib/cloudSync';
import {exportExamPaperPDF, exportExamPaperWord} from '../lib/exporters';
import type {NovelId} from '../types';
import {CoverArt} from './CoverArt';

interface ExamDraftState {
  tableAnswers: Record<string, string>;
  choiceAnswers: Record<string, number>;
  openAnswers: Record<string, string>;
  openSelfScores: Record<string, number>;
  writingDraft: string;
  // Exact 7 official Cadre Référentiel criteria scores
  rubricScores: Record<string, number>;
  // Active session tracking
  durationSeconds: number;
  secondsLeft: number;
  strictMode: boolean;
  submitted: boolean;
  autoSubmitted?: boolean;
}

interface ExamAttemptRecord {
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

interface StoredExamsData {
  drafts: Record<string, ExamDraftState>;
  bestScores: Record<string, number>;
  history: ExamAttemptRecord[];
}

const STORAGE_KEY = 'bibliobac_exams_v2';

const DEFAULT_DURATION_SEC = 120 * 60;

const EMPTY_DRAFT: ExamDraftState = {
  tableAnswers: {},
  choiceAnswers: {},
  openAnswers: {},
  openSelfScores: {},
  writingDraft: '',
  rubricScores: {},
  durationSeconds: DEFAULT_DURATION_SEC,
  secondsLeft: DEFAULT_DURATION_SEC,
  strictMode: true,
  submitted: false,
  autoSubmitted: false,
};

const DURATION_PRESETS = [
  {minutes: 120, label: '2 h 00', desc: 'Durée officielle Jihawi'},
  {minutes: 90, label: '1 h 30', desc: 'Entraînement intensif'},
  {minutes: 60, label: '1 h 00', desc: 'Format rapide'},
];

function getCriterionOptions(maxPts: number): number[] {
  const out: number[] = [];
  for (let v = 0; v <= maxPts + 0.001; v += 0.5) {
    out.push(Math.round(v * 10) / 10);
  }
  return out;
}

function getMention(score20: number): {label: string; colorClass: string} {
  if (score20 >= 16) return {label: 'Très bien', colorClass: 'text-[#166534] bg-[#166534]/10 border-[#166534]/25'};
  if (score20 >= 14) return {label: 'Bien', colorClass: 'text-[#166534] bg-[#166534]/10 border-[#166534]/25'};
  if (score20 >= 12) return {label: 'Assez bien', colorClass: 'text-[#1E3A5F] bg-[#1E3A5F]/10 border-[#1E3A5F]/25'};
  if (score20 >= 10) return {label: 'Passable', colorClass: 'text-[#9A3412] bg-[#9A3412]/10 border-[#9A3412]/25'};
  return {label: 'À consolider', colorClass: 'text-[#991B1B] bg-[#991B1B]/10 border-[#991B1B]/25'};
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function isTableFieldCorrect(userValue: string, expected: string): boolean {
  const u = normalizeText(userValue);
  const e = normalizeText(expected);
  if (!u || !e) return false;
  if (u === e) return true;
  if (e.length >= 6 && (u.includes(e) || (u.length >= 6 && e.includes(u)))) return true;
  return false;
}

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function getPhaseGuidance(elapsedRatio: number): string {
  if (elapsedRatio < 0.08) return 'Phase conseillée : Lecture active du texte & repérage';
  if (elapsedRatio < 0.45) return 'Phase conseillée : Étude de texte (Q1 à Q10 · /10 pts)';
  if (elapsedRatio < 0.9) return 'Phase conseillée : Plan & rédaction de la Production écrite (/10 pts)';
  return 'Phase finale : Relecture orthographique, accords & ponctuation';
}

interface ExamsViewProps {
  onOpenNovel: (novelId: NovelId) => void;
}

export function ExamsView({onOpenNovel}: ExamsViewProps) {
  const {user, authReady} = useAuth();
  const [stored, setStored] = useState<StoredExamsData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('bibliobac_exams_v1');
      if (!raw) return {drafts: {}, bestScores: {}, history: []};
      const parsed = JSON.parse(raw) as Partial<StoredExamsData>;
      return {
        drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {},
        bestScores:
          parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
        history: Array.isArray(parsed.history) ? parsed.history : [],
      };
    } catch {
      return {drafts: {}, bestScores: {}, history: []};
    }
  });

  const [kindFilter, setKindFilter] = useState<'all' | 'blanc' | 'regional'>('all');
  const [novelFilter, setNovelFilter] = useState<'all' | NovelId>('all');
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [briefingExamId, setBriefingExamId] = useState<string | null>(null);
  const [selectedDurationMin, setSelectedDurationMin] = useState<number>(120);
  const [selectedStrictMode, setSelectedStrictMode] = useState<boolean>(true);
  const [showCorrection, setShowCorrection] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [timeAlert, setTimeAlert] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busyExport, setBusyExport] = useState<string | null>(null);
  const alertFiredRef = useRef<Set<string>>(new Set());
  const syncedUidRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Ignore quota errors
    }
  }, [stored]);

  useEffect(() => {
    if (!authReady || !user) {
      syncedUidRef.current = null;
      return;
    }
    if (syncedUidRef.current === user.uid) return;
    let cancelled = false;
    syncedUidRef.current = user.uid;
    void loadCloudExamAttempts(user.uid)
      .then((cloudAttempts) => {
        if (cancelled || cloudAttempts.length === 0) return;
        setStored((prev) => {
          const seen = new Set(prev.history.map((h) => h.id));
          const mergedHistory = [...prev.history];
          const mergedBest = {...prev.bestScores};
          for (const rec of cloudAttempts) {
            if (!seen.has(rec.id)) {
              mergedHistory.push(rec);
              seen.add(rec.id);
            }
            const cur = mergedBest[rec.examId];
            mergedBest[rec.examId] =
              typeof cur === 'number' ? Math.max(cur, rec.totalScore) : rec.totalScore;
          }
          mergedHistory.sort(
            (a, b) => new Date(b.dateIso).getTime() - new Date(a.dateIso).getTime()
          );
          return {
            ...prev,
            bestScores: mergedBest,
            history: mergedHistory.slice(0, 25),
          };
        });
      })
      .catch(() => {
        // Offline or transient Firestore error: keep localStorage history
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const blancCount = useMemo(
    () => EXAM_PAPERS.filter((e) => (e.kind ?? 'blanc') === 'blanc').length,
    []
  );
  const regionalCount = useMemo(
    () => EXAM_PAPERS.filter((e) => e.kind === 'regional').length,
    []
  );
  const filteredExams = useMemo(
    () =>
      EXAM_PAPERS.filter((exam) => {
        const matchKind = kindFilter === 'all' || (exam.kind ?? 'blanc') === kindFilter;
        const matchNovel = novelFilter === 'all' || exam.novelId === novelFilter;
        return matchKind && matchNovel;
      }),
    [kindFilter, novelFilter]
  );

  const activeExam: ExamPaper | null =
    EXAM_PAPERS.find((e) => e.id === activeExamId) ?? null;

  const briefingExam: ExamPaper | null =
    EXAM_PAPERS.find((e) => e.id === briefingExamId) ?? null;

  const activeDraft: ExamDraftState = useMemo(() => {
    if (!activeExam) return EMPTY_DRAFT;
    const raw = stored.drafts[activeExam.id];
    if (!raw) return EMPTY_DRAFT;
    return {
      ...EMPTY_DRAFT,
      ...raw,
      rubricScores: raw.rubricScores ?? {},
      durationSeconds: raw.durationSeconds ?? DEFAULT_DURATION_SEC,
      secondsLeft: typeof raw.secondsLeft === 'number' ? raw.secondsLeft : DEFAULT_DURATION_SEC,
      strictMode: raw.strictMode ?? true,
    };
  }, [activeExam, stored.drafts]);

  const updateDraft = (examId: string, updater: (prev: ExamDraftState) => ExamDraftState) => {
    setStored((prev) => {
      const existing = prev.drafts[examId];
      const base: ExamDraftState = existing
        ? {
            ...EMPTY_DRAFT,
            ...existing,
            rubricScores: existing.rubricScores ?? {},
            durationSeconds: existing.durationSeconds ?? DEFAULT_DURATION_SEC,
            secondsLeft:
              typeof existing.secondsLeft === 'number'
                ? existing.secondsLeft
                : DEFAULT_DURATION_SEC,
            strictMode: existing.strictMode ?? true,
          }
        : {...EMPTY_DRAFT};
      return {
        ...prev,
        drafts: {
          ...prev.drafts,
          [examId]: updater(base),
        },
      };
    });
  };

  // Real countdown timer persisted inside the exam draft
  useEffect(() => {
    if (!timerRunning || !activeExamId) return;
    const id = window.setInterval(() => {
      setStored((prev) => {
        const current = prev.drafts[activeExamId] ?? {...EMPTY_DRAFT};
        const nextSec = Math.max(0, (current.secondsLeft ?? DEFAULT_DURATION_SEC) - 1);

        if (nextSec === 1800 && !alertFiredRef.current.has(`${activeExamId}:30`)) {
          alertFiredRef.current.add(`${activeExamId}:30`);
          setTimeAlert('Il reste 30 minutes : passez à la rédaction structurée de votre Production écrite.');
        } else if (nextSec === 600 && !alertFiredRef.current.has(`${activeExamId}:10`)) {
          alertFiredRef.current.add(`${activeExamId}:10`);
          setTimeAlert('Il reste 10 minutes : relisez vos accords, homophones et votre ponctuation.');
        }

        if (nextSec === 0) {
          setTimerRunning(false);
          setShowCorrection(true);
          setTimeAlert('Temps écoulé ! Votre copie est rendue automatiquement. Passez à la grille d’auto-évaluation.');
          return {
            ...prev,
            drafts: {
              ...prev.drafts,
              [activeExamId]: {
                ...current,
                secondsLeft: 0,
                submitted: true,
                autoSubmitted: true,
              },
            },
          };
        }

        return {
          ...prev,
          drafts: {
            ...prev.drafts,
            [activeExamId]: {
              ...current,
              secondsLeft: nextSec,
            },
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, activeExamId]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const studyScore = useMemo(() => {
    if (!activeExam) return 0;
    let sum = 0;
    for (const q of activeExam.questions) {
      if (q.type === 'table' && q.tableFields) {
        const perField = q.points / q.tableFields.length;
        for (const f of q.tableFields) {
          const val = activeDraft.tableAnswers[`${q.id}:${f.key}`] ?? '';
          if (isTableFieldCorrect(val, f.expected)) sum += perField;
        }
      } else if (
        (q.type === 'mcq' || q.type === 'truefalse') &&
        typeof q.correctOptionIndex === 'number'
      ) {
        if (activeDraft.choiceAnswers[q.id] === q.correctOptionIndex) sum += q.points;
      } else if (q.type === 'open') {
        sum += activeDraft.openSelfScores[q.id] ?? 0;
      }
    }
    return Math.round(sum * 4) / 4;
  }, [activeExam, activeDraft]);

  const discourseScore = OFFICIAL_RUBRIC.filter((r) => r.domain === 'discours').reduce(
    (acc, r) => acc + (activeDraft.rubricScores[r.id] ?? 0),
    0
  );
  const languageScore = OFFICIAL_RUBRIC.filter((r) => r.domain === 'langue').reduce(
    (acc, r) => acc + (activeDraft.rubricScores[r.id] ?? 0),
    0
  );
  const writingScore = Math.round((discourseScore + languageScore) * 2) / 2;
  const totalScore20 = Math.round((studyScore + writingScore) * 4) / 4;

  const answeredCount = useMemo(() => {
    if (!activeExam) return 0;
    let count = 0;
    for (const q of activeExam.questions) {
      if (q.type === 'table' && q.tableFields) {
        const filled = q.tableFields.some((f) =>
          Boolean((activeDraft.tableAnswers[`${q.id}:${f.key}`] ?? '').trim())
        );
        if (filled) count += 1;
      } else if (q.type === 'mcq' || q.type === 'truefalse') {
        if (typeof activeDraft.choiceAnswers[q.id] === 'number') count += 1;
      } else if (q.type === 'open') {
        if (Boolean((activeDraft.openAnswers[q.id] ?? '').trim())) count += 1;
      }
    }
    return count;
  }, [activeExam, activeDraft]);

  const startBriefing = (exam: ExamPaper) => {
    setBriefingExamId(exam.id);
    setSelectedDurationMin(exam.durationMin);
    setSelectedStrictMode(true);
  };

  const launchSimulation = (exam: ExamPaper, resumeExisting: boolean) => {
    alertFiredRef.current.clear();
    setTimeAlert(null);
    if (!resumeExisting) {
      const durSec = selectedDurationMin * 60;
      updateDraft(exam.id, () => ({
        ...EMPTY_DRAFT,
        durationSeconds: durSec,
        secondsLeft: durSec,
        strictMode: selectedStrictMode,
        submitted: false,
        autoSubmitted: false,
      }));
    }
    setBriefingExamId(null);
    setActiveExamId(exam.id);
    setShowCorrection(false);
    setTimerRunning(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const openCorrectionDirect = (exam: ExamPaper) => {
    setBriefingExamId(null);
    setTimeAlert(null);
    setActiveExamId(exam.id);
    setShowCorrection(true);
    setTimerRunning(false);
    setFocusMode(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const closeExam = () => {
    setTimerRunning(false);
    setFocusMode(false);
    setTimeAlert(null);
    setActiveExamId(null);
  };

  const runExport = async (key: string, label: string, task: () => void | Promise<void>) => {
    setBusyExport(key);
    try {
      await task();
      notify(`Fichier prêt : ${label}`);
    } catch {
      notify('Échec de la génération du fichier.');
    } finally {
      setBusyExport(null);
    }
  };

  const handleSubmitCopy = () => {
    if (!activeExam) return;
    setTimerRunning(false);
    setShowCorrection(true);
    updateDraft(activeExam.id, (prev) => ({
      ...prev,
      submitted: true,
    }));
    notify('Copie rendue ! Corrigez vos réponses ouvertes et remplissez la grille d’auto-évaluation ci-dessous.');
    setTimeout(() => {
      document.getElementById('auto-eval-section')?.scrollIntoView({behavior: 'smooth'});
    }, 120);
  };

  const handleRecordAttempt = () => {
    if (!activeExam) return;
    const elapsedSec = Math.max(0, activeDraft.durationSeconds - activeDraft.secondsLeft);
    const usedMin = Math.max(1, Math.round(elapsedSec / 60));
    const limitMin = Math.round(activeDraft.durationSeconds / 60);
    const record: ExamAttemptRecord = {
      id: `${Date.now()}`,
      examId: activeExam.id,
      dateIso: new Date().toISOString(),
      durationUsedMin: usedMin,
      durationLimitMin: limitMin,
      studyScore,
      writingScore,
      totalScore: totalScore20,
      strictMode: activeDraft.strictMode,
    };

    setStored((prev) => {
      const currentBest = prev.bestScores[activeExam.id];
      const nextBest =
        typeof currentBest === 'number' ? Math.max(currentBest, totalScore20) : totalScore20;
      return {
        ...prev,
        bestScores: {
          ...prev.bestScores,
          [activeExam.id]: nextBest,
        },
        history: [record, ...prev.history].slice(0, 25),
      };
    });
    if (user) {
      void saveCloudExamAttempt(user.uid, record).catch(() => {});
    }
    notify(`Tentative enregistrée : ${totalScore20} / 20 (${usedMin} min).`);
  };

  const handleResetCopy = () => {
    if (!activeExam) return;
    alertFiredRef.current.clear();
    setTimeAlert(null);
    updateDraft(activeExam.id, (prev) => ({
      ...EMPTY_DRAFT,
      durationSeconds: prev.durationSeconds || DEFAULT_DURATION_SEC,
      secondsLeft: prev.durationSeconds || DEFAULT_DURATION_SEC,
      strictMode: prev.strictMode,
    }));
    setTimerRunning(false);
    setShowCorrection(false);
    notify('Copie effacée. Prête pour un nouvel essai.');
  };

  const isCorrectionLocked =
    Boolean(activeExam) && activeDraft.strictMode && !activeDraft.submitted && timerRunning;

  // ---------- CATALOGUE VIEW ----------
  if (!activeExam) {
    return (
      <div className="space-y-8">
        <div className="pb-6 border-b border-[#E5DDD0] space-y-2 max-w-3xl">
          <p className="text-xs font-medium text-[#9A3412] tracking-wide">
            Banque officielle · 1ère Bac Maroc · {EXAM_PAPERS.length} épreuves complètes
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
            Examens Régionaux & Blancs
          </h1>
          <p className="text-sm sm:text-[15px] text-[#574F46] leading-relaxed">
            Entraînez-vous sur {blancCount} examens blancs nationaux et {regionalCount} examens régionaux inspirés des académies marocaines (AREF), avec minuterie de 2 heures, corrigé verrouillable et grille officielle (10 pts Étude de texte + 10 pts Production écrite).
          </p>
        </div>

        {toast && (
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-lg border border-[#166534]/25 bg-[#166534]/8 px-3.5 py-2 text-xs font-medium text-[#166534]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {/* Exam Briefing Drawer / Panel */}
        {briefingExam && (() => {
          const existing = stored.drafts[briefingExam.id];
          const hasResumable =
            Boolean(existing) &&
            !existing?.submitted &&
            ((existing?.secondsLeft ?? 0) < (existing?.durationSeconds ?? DEFAULT_DURATION_SEC) ||
              Boolean(existing?.writingDraft?.trim()) ||
              Object.keys(existing?.choiceAnswers ?? {}).length > 0);

          return (
            <section className="rounded-xl border border-[#1E3A5F]/30 bg-white p-6 sm:p-7 space-y-6 shadow-[0_4px_16px_rgba(30,58,95,0.08)]">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#EBE3D7]">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#9A3412]">
                    Préparation de la session · {briefingExam.code}
                  </p>
                  <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                    {briefingExam.title}
                  </h2>
                  <p className="text-xs text-[#574F46]">
                    Réglez les paramètres de votre épreuve blanche avant de lancer la minuterie.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBriefingExamId(null)}
                  className="text-xs text-[#574F46] hover:text-[#1C1917] underline underline-offset-4 self-start"
                >
                  Fermer
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-[#1E3A5F]">Durée de la minuterie</p>
                  <div className="grid grid-cols-3 gap-2">
                    {DURATION_PRESETS.map((preset) => {
                      const active = selectedDurationMin === preset.minutes;
                      return (
                        <button
                          key={preset.minutes}
                          type="button"
                          onClick={() => setSelectedDurationMin(preset.minutes)}
                          className={`rounded-lg border p-3 text-left transition-colors ${
                            active
                              ? 'border-[#1E3A5F] bg-[#1E3A5F]/6 text-[#1E3A5F]'
                              : 'border-[#E5DDD0] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EEE6]'
                          }`}
                        >
                          <p className="font-mono text-sm font-semibold tabular-nums">
                            {preset.label}
                          </p>
                          <p className="text-[11px] text-[#574F46] mt-0.5 leading-snug">
                            {preset.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-[#1E3A5F]">Conditions d’examen</p>
                  <button
                    type="button"
                    onClick={() => setSelectedStrictMode((v) => !v)}
                    className={`w-full text-left rounded-lg border p-3.5 flex items-start gap-3 transition-colors ${
                      selectedStrictMode
                        ? 'border-[#166534]/40 bg-[#166534]/[0.05]'
                        : 'border-[#E5DDD0] bg-[#FBF9F5]'
                    }`}
                  >
                    <ShieldCheck
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        selectedStrictMode ? 'text-[#166534]' : 'text-[#574F46]'
                      }`}
                    />
                    <span className="space-y-0.5">
                      <span className="block text-sm font-medium text-[#1C1917]">
                        Mode conditions réelles ({selectedStrictMode ? 'Activé' : 'Désactivé'})
                      </span>
                      <span className="block text-xs text-[#574F46] leading-relaxed">
                        Verrouille le corrigé pendant le chronomètre et déclenche des rappels à 30 min, 10 min et 00:00.
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#EBE3D7]">
                {hasResumable && (
                  <button
                    type="button"
                    onClick={() => launchSimulation(briefingExam, true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#1E3A5F] bg-white px-5 py-2.5 text-sm font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] min-h-[44px]"
                  >
                    <Play className="w-4 h-4" />
                    <span>
                      Reprendre ({formatClock(existing?.secondsLeft ?? 0)})
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => launchSimulation(briefingExam, false)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-6 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] min-h-[44px]"
                >
                  <Clock className="w-4 h-4" />
                  <span>
                    {hasResumable ? 'Nouvel essai chronométré' : 'Démarrer l’examen blanc'}
                  </span>
                </button>
              </div>
            </section>
          );
        })()}

        {/* Filters Bar */}
        <section
          aria-label="Filtrer les examens"
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                {id: 'all', label: `Tous (${EXAM_PAPERS.length})`},
                {id: 'blanc', label: `Examens blancs (${blancCount})`},
                {id: 'regional', label: `Examens régionaux (${regionalCount})`},
              ] as const
            ).map((opt) => {
              const active = kindFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setKindFilter(opt.id)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors min-h-[38px] ${
                    active
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-[#FBF9F5]'
                      : 'border-[#E5DDD0] bg-white text-[#574F46] hover:bg-[#F3EEE6] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setNovelFilter('all')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[34px] ${
                novelFilter === 'all'
                  ? 'border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412]'
                  : 'border-[#E5DDD0] bg-white text-[#574F46] hover:bg-[#F3EEE6]'
              }`}
            >
              3 œuvres
            </button>
            {NOVELS.map((n) => {
              const active = novelFilter === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setNovelFilter(n.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[34px] ${
                    active
                      ? 'border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412]'
                      : 'border-[#E5DDD0] bg-white text-[#574F46] hover:bg-[#F3EEE6]'
                  }`}
                >
                  {n.shortTitle}
                </button>
              );
            })}
          </div>
        </section>

        {/* Models Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {filteredExams.map((exam) => {
            const novel = NOVEL_MAP[exam.novelId];
            const best = stored.bestScores[exam.id];
            const draft = stored.drafts[exam.id];
            const hasDraft =
              Boolean(draft?.writingDraft?.trim()) ||
              Object.keys(draft?.choiceAnswers ?? {}).length > 0;

            return (
              <article
                key={exam.id}
                className="flex flex-col bg-white border border-[#E5DDD0] rounded-xl overflow-hidden"
              >
                <div className="p-5 flex items-start gap-4 border-b border-[#EBE3D7]">
                  <CoverArt
                    src={novel.coverImage}
                    alt={novel.title}
                    fallbackTitle={novel.shortTitle}
                    accentColor={novel.accentColor}
                    className="w-16 aspect-[3/4] rounded-md border border-[#E5DDD0] shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#574F46]">
                      <span className="font-mono font-medium text-[#9A3412]">{exam.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{exam.difficulty}</span>
                    </div>
                    {exam.academyLabel && (
                      <p className="text-[11px] font-medium text-[#1E3A5F]">
                        {exam.academyLabel}
                      </p>
                    )}
                    <h2 className="font-display text-lg font-medium text-[#1C1917] leading-snug">
                      {novel.title}
                    </h2>
                    <p className="text-xs text-[#574F46] leading-relaxed">{exam.subtitle}</p>
                  </div>
                </div>

                <div className="p-5 space-y-4 flex-1 flex flex-col">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-[#FBF9F5] border border-[#EBE3D7] px-3 py-2">
                      <p className="text-[#574F46]">Écrit (10 pts)</p>
                      <p className="font-medium text-[#1E3A5F] mt-0.5 truncate">
                        {exam.writing.formatLabel}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#FBF9F5] border border-[#EBE3D7] px-3 py-2">
                      <p className="text-[#574F46]">Meilleure note</p>
                      <p className="font-mono font-medium text-[#1C1917] mt-0.5 tabular-nums">
                        {typeof best === 'number'
                          ? `${best} / 20`
                          : hasDraft
                            ? 'Brouillon'
                            : '— / 20'}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#574F46] leading-relaxed">
                    Minuterie officielle 2 h · 10 questions d’Étude de texte + rédaction chronométrée + grille d’auto-évaluation complète (7 critères officiels).
                  </p>

                  <div className="mt-auto pt-3 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => startBriefing(exam)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#9A3412] px-4 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors min-h-[42px]"
                    >
                      <Clock className="w-4 h-4" />
                      <span>Lancer la simulation</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openCorrectionDirect(exam)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-4 py-2.5 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] transition-colors min-h-[40px]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Consulter le sujet & corrigé</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        disabled={busyExport === `pdf-${exam.id}`}
                        onClick={() =>
                          void runExport(`pdf-${exam.id}`, `${exam.id}-sujet.pdf`, () =>
                            exportExamPaperPDF(exam, false)
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3 py-2 text-xs font-medium text-[#574F46] hover:text-[#1E3A5F] hover:bg-[#FBF9F5] min-h-[36px]"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>Sujet PDF</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyExport === `doc-${exam.id}`}
                        onClick={() =>
                          void runExport(`doc-${exam.id}`, `${exam.id}-corrige.docx`, () =>
                            exportExamPaperWord(exam, true)
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3 py-2 text-xs font-medium text-[#574F46] hover:text-[#1E3A5F] hover:bg-[#FBF9F5] min-h-[36px]"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Word corrigé</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Attempt History Table */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                Historique de mes examens
              </h2>
              <p className="text-xs text-[#574F46] mt-0.5">
                {user
                  ? 'Enregistré sur cet appareil et synchronisé avec votre compte Google.'
                  : 'Enregistré localement sur cet appareil. Connectez-vous pour sauvegarder en ligne.'}
              </p>
            </div>
          </div>

          {stored.history.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D6CCC0] bg-[#F3EEE6]/40 px-6 py-8 text-center text-sm text-[#574F46]">
              Aucune simulation enregistrée pour le moment. Lancez un examen blanc chronométré pour voir votre progression sur 20.
            </div>
          ) : (
            <div className="overflow-x-auto bg-white border border-[#E5DDD0] rounded-xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F3EEE6] text-xs text-[#1E3A5F]">
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium">Épreuve</th>
                    <th className="py-3 px-4 font-medium">Temps</th>
                    <th className="py-3 px-4 font-medium">Étude /10</th>
                    <th className="py-3 px-4 font-medium">Écrit /10</th>
                    <th className="py-3 px-4 font-medium">Note /20</th>
                    <th className="py-3 px-4 font-medium">Mention</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE3D7]">
                  {stored.history.slice(0, 10).map((rec) => {
                    const examObj = EXAM_PAPERS.find((e) => e.id === rec.examId);
                    const mention = getMention(rec.totalScore);
                    return (
                      <tr key={rec.id}>
                        <td className="py-3 px-4 text-xs text-[#574F46] whitespace-nowrap">
                          {new Date(rec.dateIso).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#1C1917] whitespace-nowrap">
                          {examObj ? `${examObj.code} · ${NOVEL_MAP[examObj.novelId].shortTitle}` : rec.examId}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#574F46] tabular-nums whitespace-nowrap">
                          {rec.durationUsedMin} / {rec.durationLimitMin} min
                        </td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums">{rec.studyScore}</td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums">{rec.writingScore}</td>
                        <td className="py-3 px-4 font-mono text-sm font-semibold text-[#1E3A5F] tabular-nums">
                          {rec.totalScore} / 20
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${mention.colorClass}`}>
                            {mention.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Official Time Budget Strip */}
        <section className="rounded-xl border border-[#E5DDD0] bg-[#F3EEE6]/60 p-6 grid grid-cols-1 md:grid-cols-4 gap-5 text-sm">
          <div className="space-y-1">
            <p className="font-mono text-xs font-medium text-[#9A3412] tabular-nums">00–10 min</p>
            <h3 className="font-display text-base font-medium text-[#1C1917]">Lecture active</h3>
            <p className="text-xs text-[#574F46] leading-relaxed">Repérer thème, lieu, temps verbaux et registre.</p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-xs font-medium text-[#1E3A5F] tabular-nums">10–55 min</p>
            <h3 className="font-display text-base font-medium text-[#1C1917]">Étude de texte (/10)</h3>
            <p className="text-xs text-[#574F46] leading-relaxed">Répondre avec précision aux 10 questions du texte.</p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-xs font-medium text-[#1E3A5F] tabular-nums">55–110 min</p>
            <h3 className="font-display text-base font-medium text-[#1C1917]">Production écrite (/10)</h3>
            <p className="text-xs text-[#574F46] leading-relaxed">Plan rapide puis rédaction structurée en paragraphes.</p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-xs font-medium text-[#166534] tabular-nums">110–120 min</p>
            <h3 className="font-display text-base font-medium text-[#1C1917]">Relecture finale</h3>
            <p className="text-xs text-[#574F46] leading-relaxed">Corriger accords, homophones et ponctuation.</p>
          </div>
        </section>
      </div>
    );
  }

  // ---------- ACTIVE EXAM PAPER SIMULATOR ----------
  const novel = NOVEL_MAP[activeExam.novelId];
  const wordCount = countWords(activeDraft.writingDraft);
  const estLines = Math.max(0, Math.round(wordCount / 11));
  const elapsedSec = Math.max(0, activeDraft.durationSeconds - activeDraft.secondsLeft);
  const elapsedPct = Math.min(
    100,
    Math.round((elapsedSec / Math.max(1, activeDraft.durationSeconds)) * 100)
  );
  const timerUrgent = activeDraft.secondsLeft <= 600;
  const timerWarn = !timerUrgent && activeDraft.secondsLeft <= 1800;
  const mention = getMention(totalScore20);

  return (
    <div
      className={
        focusMode
          ? 'fixed inset-0 z-40 overflow-y-auto bg-[#FBF9F5] p-4 sm:p-6 lg:p-8'
          : 'space-y-5'
      }
    >
      <div className={focusMode ? 'max-w-5xl mx-auto space-y-5 pb-16' : 'space-y-5'}>
        {/* Sticky Exam Control & Timer Bar */}
        <div className="sticky top-0 lg:top-16 z-20 bg-[#FBF9F5]/95 backdrop-blur-md border border-[#E5DDD0] rounded-xl overflow-hidden shadow-[0_2px_10px_rgba(28,25,23,0.06)]">
          <div className="p-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={closeExam}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3 py-1.5 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] min-h-[36px] whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quitter</span>
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#9A3412] truncate">
                  {activeExam.code} · {novel.shortTitle} · {answeredCount}/10 rép. · {wordCount} mots
                </p>
                <p className="text-xs text-[#574F46] truncate">
                  {getPhaseGuidance(elapsedPct / 100)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Countdown Timer */}
              <div
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 min-h-[36px] ${
                  timerUrgent
                    ? 'border-[#991B1B]/40 bg-[#991B1B]/8 text-[#991B1B]'
                    : timerWarn
                      ? 'border-[#9A3412]/40 bg-[#9A3412]/8 text-[#9A3412]'
                      : 'border-[#E5DDD0] bg-white text-[#1E3A5F]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span className="font-mono text-sm font-semibold tabular-nums">
                  {formatClock(activeDraft.secondsLeft)}
                </span>
                <button
                  type="button"
                  disabled={activeDraft.secondsLeft === 0}
                  onClick={() => setTimerRunning((v) => !v)}
                  aria-label={timerRunning ? 'Mettre en pause' : 'Reprendre le chronomètre'}
                  className="hover:opacity-75 disabled:opacity-40"
                >
                  {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Focus toggle */}
              <button
                type="button"
                onClick={() => setFocusMode((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#574F46] hover:text-[#1E3A5F] min-h-[36px]"
                title={focusMode ? 'Quitter le mode concentration' : 'Mode concentration'}
              >
                {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{focusMode ? 'Réduire' : 'Focus'}</span>
              </button>

              {/* Strict Lock / Toggle Corrigé */}
              {isCorrectionLocked ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#F3EEE6] px-3 py-1.5 text-xs font-medium text-[#574F46] min-h-[36px] whitespace-nowrap">
                  <Lock className="w-3.5 h-3.5 text-[#9A3412]" />
                  <span>Corrigé verrouillé</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCorrection((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[36px] whitespace-nowrap transition-colors ${
                    showCorrection
                      ? 'border-[#166534] bg-[#166534] text-white'
                      : 'border-[#E5DDD0] bg-white text-[#1E3A5F] hover:bg-[#F3EEE6]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showCorrection ? 'Corrigé affiché' : 'Voir le corrigé'}</span>
                </button>
              )}

              {!activeDraft.submitted && (
                <button
                  type="button"
                  onClick={handleSubmitCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#9A3412] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#7C2D12] min-h-[36px] whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Rendre ma copie</span>
                </button>
              )}
            </div>
          </div>

          {/* Time Progress Bar */}
          <div className="h-1 w-full bg-[#EBE3D7]">
            <div
              className="h-full transition-all duration-700"
              style={{
                width: `${elapsedPct}%`,
                backgroundColor: timerUrgent ? '#991B1B' : timerWarn ? '#9A3412' : '#1E3A5F',
              }}
            />
          </div>
        </div>

        {/* Non-blocking Time Alert */}
        {timeAlert && (
          <div
            role="alert"
            className="rounded-xl border border-[#9A3412]/30 bg-[#9A3412]/8 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-[#9A3412]"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="font-medium">{timeAlert}</span>
            </div>
            <button
              type="button"
              onClick={() => setTimeAlert(null)}
              className="text-xs underline underline-offset-4 shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {toast && (
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-lg border border-[#166534]/25 bg-[#166534]/8 px-3.5 py-2 text-xs font-medium text-[#166534]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {/* Official Exam Sheet */}
        <article className="bg-white border border-[#E5DDD0] rounded-xl overflow-hidden">
          <div className="bg-[#1E3A5F] text-[#FBF9F5] px-6 py-5 border-b-2 border-[#9A3412] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#EBE3D7]">
                Royaume du Maroc · Examen Régional Blanc · 1ère Bac
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-medium">
                Épreuve de Français · {activeExam.code}
              </h1>
            </div>
            <div className="text-left sm:text-right font-mono text-xs text-[#EBE3D7] tabular-nums space-y-0.5 shrink-0">
              <p>Durée réglée : {Math.round(activeDraft.durationSeconds / 60)} min</p>
              <p>Note totale : 20 points</p>
            </div>
          </div>

          {/* Reading Passage */}
          <div className="p-6 sm:p-8 border-b border-[#EBE3D7] bg-[#FBF9F5]/60 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-medium text-[#1E3A5F]">
                {activeExam.passageHeading}
              </h2>
              <span className="text-xs text-[#574F46]">{activeExam.passageNote}</span>
            </div>
            <div className="space-y-3 max-w-3xl text-[16px] leading-[1.8] text-[#1C1917]">
              {activeExam.passageParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <p className="text-xs italic text-[#574F46]">{activeExam.passageSource}</p>
          </div>

          {/* Domaine I: Étude de texte */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#EBE3D7]">
              <div>
                <p className="font-mono text-xs font-medium text-[#9A3412] tabular-nums">
                  Domaine I · 10 points
                </p>
                <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                  I. Étude de texte
                </h2>
              </div>
              {showCorrection && (
                <p className="font-mono text-sm font-medium text-[#1E3A5F] tabular-nums">
                  Score : {studyScore} / 10
                </p>
              )}
            </div>

            <div className="space-y-5">
              {activeExam.questions.map((q: ExamQuestion) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#E5DDD0] bg-[#FBF9F5] p-5 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium text-[#9A3412]">
                        Question {q.number} · {q.competency}
                      </p>
                      <p className="text-sm sm:text-[15px] font-medium text-[#1C1917] leading-relaxed">
                        {q.prompt}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-medium text-[#1E3A5F] bg-white border border-[#E5DDD0] rounded-md px-2 py-1 tabular-nums shrink-0">
                      {q.points} pt
                    </span>
                  </div>

                  {q.type === 'table' && q.tableFields && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.tableFields.map((field) => {
                        const val = activeDraft.tableAnswers[`${q.id}:${field.key}`] ?? '';
                        const ok = showCorrection && isTableFieldCorrect(val, field.expected);
                        return (
                          <label key={field.key} className="block space-y-1">
                            <span className="text-xs text-[#574F46] font-medium">
                              {field.label}
                            </span>
                            <input
                              type="text"
                              value={val}
                              onChange={(e) =>
                                updateDraft(activeExam.id, (prev) => ({
                                  ...prev,
                                  tableAnswers: {
                                    ...prev.tableAnswers,
                                    [`${q.id}:${field.key}`]: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Votre réponse…"
                              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 ${
                                showCorrection
                                  ? ok
                                    ? 'border-[#166534]'
                                    : 'border-[#9A3412]'
                                  : 'border-[#E5DDD0]'
                              }`}
                            />
                            {showCorrection && (
                              <span
                                className={`block text-xs ${
                                  ok ? 'text-[#166534]' : 'text-[#9A3412]'
                                }`}
                              >
                                Attendu : {field.expected} ({ok ? '+0,25 pt' : '0 pt'})
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {(q.type === 'mcq' || q.type === 'truefalse') && q.options && (
                    <div className={q.type === 'truefalse' ? 'flex gap-3' : 'space-y-2'}>
                      {q.options.map((opt, idx) => {
                        const chosen = activeDraft.choiceAnswers[q.id] === idx;
                        const isCorrect = idx === q.correctOptionIndex;

                        let cls =
                          'border-[#E5DDD0] bg-white text-[#1C1917] hover:bg-[#F3EEE6]/70';
                        if (showCorrection) {
                          if (isCorrect)
                            cls = 'border-[#166534] bg-[#166534]/8 text-[#166534] font-medium';
                          else if (chosen && !isCorrect)
                            cls = 'border-[#9A3412] bg-[#9A3412]/8 text-[#9A3412]';
                        } else if (chosen) {
                          cls = 'border-[#1E3A5F] bg-[#1E3A5F]/8 text-[#1E3A5F] font-medium';
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              updateDraft(activeExam.id, (prev) => ({
                                ...prev,
                                choiceAnswers: {
                                  ...prev.choiceAnswers,
                                  [q.id]: idx,
                                },
                              }))
                            }
                            className={`text-left rounded-lg border px-4 py-2.5 text-sm leading-relaxed transition-colors flex items-center justify-between gap-2 min-h-[42px] ${
                              q.type === 'truefalse' ? 'flex-1 justify-center' : 'w-full'
                            } ${cls}`}
                          >
                            <span>{opt}</span>
                            {showCorrection && isCorrect && (
                              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#166534]" />
                            )}
                            {showCorrection && chosen && !isCorrect && (
                              <XCircle className="w-4 h-4 shrink-0 text-[#9A3412]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'open' && (
                    <textarea
                      rows={3}
                      value={activeDraft.openAnswers[q.id] ?? ''}
                      onChange={(e) =>
                        updateDraft(activeExam.id, (prev) => ({
                          ...prev,
                          openAnswers: {
                            ...prev.openAnswers,
                            [q.id]: e.target.value,
                          },
                        }))
                      }
                      placeholder="Rédigez votre réponse complète et justifiée ici…"
                      className="w-full rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20"
                    />
                  )}

                  {showCorrection && (
                    <div className="rounded-lg bg-white border border-[#1E3A5F]/20 p-4 space-y-2.5">
                      <p className="text-xs font-medium text-[#1E3A5F]">
                        Élément de réponse officiel :
                      </p>
                      <p className="text-sm text-[#1C1917] leading-relaxed">{q.modelAnswer}</p>
                      {q.tip && <p className="text-xs text-[#574F46] italic">{q.tip}</p>}

                      {q.type === 'open' && (
                        <div className="pt-2 border-t border-[#EBE3D7] flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium text-[#574F46]">
                            Auto-notation :
                          </span>
                          {[0, 0.5, 1].map((val) => {
                            const active = (activeDraft.openSelfScores[q.id] ?? -1) === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() =>
                                  updateDraft(activeExam.id, (prev) => ({
                                    ...prev,
                                    openSelfScores: {
                                      ...prev.openSelfScores,
                                      [q.id]: val,
                                    },
                                  }))
                                }
                                className={`rounded-md border px-2.5 py-1 text-xs font-mono tabular-nums min-h-[30px] ${
                                  active
                                    ? 'border-[#166534] bg-[#166534] text-white'
                                    : 'border-[#E5DDD0] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EEE6]'
                                }`}
                              >
                                {val} pt
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Domaine II: Production écrite */}
          <div className="p-6 sm:p-8 border-t border-[#E5DDD0] bg-[#FBF9F5]/40 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#EBE3D7]">
              <div>
                <p className="font-mono text-xs font-medium text-[#1E3A5F] tabular-nums">
                  Domaine II · 10 points · {activeExam.writing.formatLabel}
                </p>
                <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                  II. Production écrite
                </h2>
              </div>
              {showCorrection && (
                <p className="font-mono text-sm font-medium text-[#1E3A5F] tabular-nums">
                  Auto-éval. : {writingScore} / 10
                </p>
              )}
            </div>

            <div className="rounded-xl bg-white border border-[#E5DDD0] p-5 space-y-3">
              <p className="text-[15px] sm:text-base font-medium text-[#1C1917] leading-relaxed">
                {activeExam.writing.subject}
              </p>
              <ul className="space-y-1 text-xs text-[#574F46]">
                {activeExam.writing.instructionNotes.map((n, idx) => (
                  <li key={idx}>• {n}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#574F46]">
                <span>Votre rédaction (sauvegardée automatiquement hors ligne)</span>
                <span
                  className={`font-mono tabular-nums ${
                    wordCount >= activeExam.writing.targetWordsMin &&
                    wordCount <= activeExam.writing.targetWordsMax
                      ? 'text-[#166534] font-medium'
                      : ''
                  }`}
                >
                  {wordCount} mot{wordCount > 1 ? 's' : ''} · ~{estLines} ligne
                  {estLines > 1 ? 's' : ''} (cible : {activeExam.writing.targetWordsMin}–
                  {activeExam.writing.targetWordsMax} mots)
                </span>
              </div>
              <textarea
                rows={10}
                value={activeDraft.writingDraft}
                onChange={(e) =>
                  updateDraft(activeExam.id, (prev) => ({
                    ...prev,
                    writingDraft: e.target.value,
                  }))
                }
                placeholder="Rédigez votre introduction, vos paragraphes argumentés et votre conclusion…"
                className="w-full rounded-xl border border-[#E5DDD0] bg-white px-4 py-3 text-sm text-[#1C1917] leading-[1.8] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20"
              />
            </div>

            {/* Model Plan & Full 7-Criterion Official Self-Evaluation Grid */}
            {showCorrection && (
              <div id="auto-eval-section" className="space-y-6 pt-2">
                <div className="rounded-xl border border-[#1E3A5F]/20 bg-white p-5 sm:p-6 space-y-4">
                  <h3 className="font-display text-lg font-medium text-[#1E3A5F]">
                    Corrigé indicatif & plan modèle ({activeExam.writing.formatLabel})
                  </h3>
                  <p className="text-sm text-[#1C1917] leading-relaxed italic">
                    <strong className="not-italic text-[#9A3412]">Introduction :</strong>{' '}
                    {activeExam.writing.modelPlan.introduction}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                    {activeExam.writing.modelPlan.axes.map((ax) => (
                      <div
                        key={ax.heading}
                        className="rounded-lg bg-[#FBF9F5] border border-[#EBE3D7] p-4 space-y-2"
                      >
                        <h4 className="text-xs font-semibold text-[#1E3A5F]">{ax.heading}</h4>
                        <ul className="space-y-1 text-xs text-[#1C1917] leading-relaxed">
                          {ax.points.map((pt, pIdx) => (
                            <li key={pIdx}>• {pt}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-[#1C1917] leading-relaxed">
                    <strong className="text-[#9A3412]">Conclusion :</strong>{' '}
                    {activeExam.writing.modelPlan.conclusion}
                  </p>
                  <p className="text-xs italic text-[#574F46] pt-2 border-t border-[#EBE3D7]">
                    Amorce rédigée : « {activeExam.writing.modelDraftExcerpt} »
                  </p>
                </div>

                {/* Official 7-Criterion Self-Evaluation Rubric Grid */}
                <div className="rounded-xl border border-[#E5DDD0] bg-white p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#EBE3D7]">
                    <div>
                      <p className="text-xs font-medium text-[#9A3412]">
                        Cadre Référentiel officiel · 1ère Bac Maroc
                      </p>
                      <h3 className="font-display text-xl font-medium text-[#1C1917]">
                        Grille d’auto-évaluation détaillée (10 points)
                      </h3>
                    </div>
                    <p className="font-mono text-sm text-[#574F46] tabular-nums">
                      Discours <strong className="text-[#9A3412]">{discourseScore}/5</strong>
                      {' · '}
                      Langue <strong className="text-[#1E3A5F]">{languageScore}/5</strong>
                    </p>
                  </div>

                  <div className="space-y-3">
                    {OFFICIAL_RUBRIC.map((crit) => {
                      const opts = getCriterionOptions(crit.points);
                      const chosen = activeDraft.rubricScores[crit.id] ?? 0;
                      const isDiscourse = crit.domain === 'discours';

                      return (
                        <div
                          key={crit.id}
                          className="rounded-lg border border-[#EBE3D7] bg-[#FBF9F5] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5 max-w-xl">
                            <p className="text-xs font-medium">
                              <span className={isDiscourse ? 'text-[#9A3412]' : 'text-[#1E3A5F]'}>
                                {isDiscourse ? 'Discours' : 'Langue'}
                              </span>
                              <span className="text-[#574F46]"> · Barème : {crit.points} pt{crit.points > 1 ? 's' : ''}</span>
                            </p>
                            <p className="text-sm font-medium text-[#1C1917]">{crit.label}</p>
                            <p className="text-xs text-[#574F46] leading-relaxed">{crit.summary}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {opts.map((val) => {
                              const active = chosen === val;
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    updateDraft(activeExam.id, (prev) => ({
                                      ...prev,
                                      rubricScores: {
                                        ...prev.rubricScores,
                                        [crit.id]: val,
                                      },
                                    }))
                                  }
                                  className={`rounded-md border px-2.5 py-1.5 text-xs font-mono tabular-nums min-w-[40px] min-h-[34px] transition-colors ${
                                    active
                                      ? isDiscourse
                                        ? 'border-[#9A3412] bg-[#9A3412] text-white'
                                        : 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                                      : 'border-[#E5DDD0] bg-white text-[#1C1917] hover:bg-[#F3EEE6]'
                                  }`}
                                >
                                  {val}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Final Bilan Footer */}
          <div className="px-6 py-5 sm:px-8 border-t border-[#E5DDD0] bg-[#F3EEE6]/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-[#574F46]">
                Étude de texte :{' '}
                <span className="font-mono font-medium text-[#1C1917] tabular-nums">
                  {studyScore}/10
                </span>
                {' · '}
                Production écrite :{' '}
                <span className="font-mono font-medium text-[#1C1917] tabular-nums">
                  {writingScore}/10
                </span>
                {' · '}
                Temps utilisé :{' '}
                <span className="font-mono font-medium text-[#1C1917] tabular-nums">
                  {Math.max(1, Math.round(elapsedSec / 60))} min
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="font-display text-2xl font-medium text-[#1E3A5F] tabular-nums">
                  Note estimée : {totalScore20} / 20
                </p>
                {showCorrection && (
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-medium ${mention.colorClass}`}
                  >
                    {mention.label}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleResetCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#574F46] hover:text-[#1C1917] min-h-[42px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Effacer</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  void runExport('active-pdf', `${activeExam.id}.pdf`, () =>
                    exportExamPaperPDF(activeExam, showCorrection)
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#1E3A5F] hover:bg-[#FBF9F5] min-h-[42px]"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  void runExport('active-doc', `${activeExam.id}.docx`, () =>
                    exportExamPaperWord(activeExam, showCorrection)
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#FBF9F5] min-h-[42px]"
              >
                <FileText className="w-3.5 h-3.5 text-[#574F46]" />
                <span>Word</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenNovel(activeExam.novelId)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#1E3A5F] hover:bg-[#FBF9F5] min-h-[42px]"
              >
                <span>Réviser l’œuvre</span>
              </button>

              {showCorrection ? (
                <button
                  type="button"
                  onClick={handleRecordAttempt}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#166534] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#14532D] min-h-[42px]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Enregistrer ({totalScore20}/20)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitCopy}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] min-h-[42px]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Rendre & corriger</span>
                </button>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
