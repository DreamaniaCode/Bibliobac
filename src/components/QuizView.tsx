import {useMemo, useState} from 'react';
import {AlertCircle, ArrowRight, CheckCircle2, FileDown, RotateCcw} from 'lucide-react';
import {NOVEL_MAP, NOVELS} from '../data/novels';
import {QUIZ_QUESTIONS} from '../data/quizzes';
import {GLOSSARY_MAP} from '../data/glossary';
import {exportQuizResultPDF} from '../lib/exporters';
import type {NovelId, QuizCategory, QuizQuestion, StudentProgress} from '../types';

const QUIZ_CATEGORIES: Array<'Toutes' | QuizCategory> = [
  'Toutes',
  'Contextualisation',
  'Compréhension',
  'Chronologie',
  'Personnages',
  'Figures de style',
  'Registres & Langue',
];

interface QuizViewProps {
  lockedNovelId?: NovelId;
  progress: StudentProgress;
  onComplete: (payload: {
    novelId: NovelId | 'mixed';
    category: QuizCategory | 'Toutes';
    score: number;
    total: number;
    missedIds: string[];
  }) => void;
  onOpenGlossaryTerm: (key: string) => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function QuizView({
  lockedNovelId,
  progress,
  onComplete,
  onOpenGlossaryTerm,
}: QuizViewProps) {
  const [scope, setScope] = useState<NovelId | 'mixed'>(lockedNovelId ?? 'mixed');
  const [category, setCategory] = useState<'Toutes' | QuizCategory>('Toutes');
  const [countLimit, setCountLimit] = useState<number>(8);

  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Array<{questionId: string; chosen: number; correct: boolean}>>([]);

  const effectiveScope = lockedNovelId ?? scope;

  const matchingPool = useMemo(() => {
    return QUIZ_QUESTIONS.filter((q) => {
      if (effectiveScope !== 'mixed' && q.novelId !== effectiveScope) return false;
      if (category !== 'Toutes' && q.category !== category) return false;
      return true;
    });
  }, [effectiveScope, category]);

  const startSession = (customPool?: QuizQuestion[]) => {
    const pool = customPool ?? matchingPool;
    if (pool.length === 0) return;
    const shuffled = shuffleArray(pool);
    const slice = customPool ? shuffled : shuffled.slice(0, Math.min(countLimit, shuffled.length));
    setSessionQuestions(slice);
    setCurrentIdx(0);
    setSelectedOption(null);
    setAnswers([]);
    setPhase('playing');
  };

  const currentQuestion = sessionQuestions[currentIdx];

  const handleChoose = (optIndex: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(optIndex);
    const isCorrect = optIndex === currentQuestion.correctIndex;
    setAnswers((prev) => [
      ...prev,
      {questionId: currentQuestion.id, chosen: optIndex, correct: isCorrect},
    ]);
  };

  const handleNext = () => {
    if (!currentQuestion || selectedOption === null) return;
    if (currentIdx + 1 >= sessionQuestions.length) {
      const score = answers.filter((a) => a.correct).length;
      const missedIds = answers.filter((a) => !a.correct).map((a) => a.questionId);
      onComplete({
        novelId: effectiveScope,
        category,
        score,
        total: sessionQuestions.length,
        missedIds,
      });
      setPhase('summary');
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelectedOption(null);
  };

  const correctCount = answers.filter((a) => a.correct).length;
  const missedQuestions = sessionQuestions.filter((q) =>
    answers.some((a) => a.questionId === q.id && !a.correct)
  );
  const scorePct =
    sessionQuestions.length > 0 ? Math.round((correctCount / sessionQuestions.length) * 100) : 0;

  if (phase === 'setup') {
    const best = progress.bestScores[effectiveScope];
    return (
      <div className="max-w-3xl space-y-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917]">
            {lockedNovelId
              ? `Quiz d’entraînement · ${NOVEL_MAP[lockedNovelId].title}`
              : 'Quiz d’entraînement · Examen Régional'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#574F46]">
            Questions inspirées des épreuves marocaines : contextualisation, compréhension, chronologie, personnages, figures de style et registres littéraires.
          </p>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-xl p-6 sm:p-8 space-y-7">
          {!lockedNovelId && (
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#574F46]">Choisir le périmètre</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setScope('mixed')}
                  className={`text-left rounded-lg border px-4 py-3 text-sm transition-colors min-h-[48px] ${
                    scope === 'mixed'
                      ? 'border-[#1E3A5F] bg-[#1E3A5F]/6 text-[#1E3A5F] font-medium'
                      : 'border-[#E5DDD0] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EEE6]'
                  }`}
                >
                  Simulation mixte (3 œuvres)
                </button>
                {NOVELS.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setScope(n.id)}
                    className={`text-left rounded-lg border px-4 py-3 text-sm transition-colors min-h-[48px] ${
                      scope === n.id
                        ? 'border-[#1E3A5F] bg-[#1E3A5F]/6 text-[#1E3A5F] font-medium'
                        : 'border-[#E5DDD0] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EEE6]'
                    }`}
                  >
                    {n.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#574F46]">Compétence ciblée</p>
            <div className="flex flex-wrap gap-1.5">
              {QUIZ_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
                      active
                        ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                        : 'border-[#E5DDD0] bg-[#FBF9F5] text-[#574F46] hover:text-[#1C1917]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#574F46]">Longueur de la série</p>
            <div className="inline-flex items-center gap-1 p-1 bg-[#F3EEE6] rounded-lg">
              {[6, 8, 12].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCountLimit(num)}
                  className={`px-4 py-2 text-xs font-mono font-medium rounded-md transition-colors tabular-nums min-h-[36px] ${
                    countLimit === num
                      ? 'bg-white text-[#1E3A5F] shadow-xs'
                      : 'text-[#574F46] hover:text-[#1C1917]'
                  }`}
                >
                  {num} questions
                </button>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-[#EBE3D7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-[#574F46] tabular-nums">
              <span>{matchingPool.length} question{matchingPool.length > 1 ? 's' : ''} disponible{matchingPool.length > 1 ? 's' : ''}</span>
              {typeof best === 'number' && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-[#1E3A5F] font-medium">Meilleur score : {best} %</span>
                </>
              )}
            </div>

            <button
              type="button"
              disabled={matchingPool.length === 0}
              onClick={() => startSession()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#9A3412] px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] disabled:opacity-40 transition-colors min-h-[44px] whitespace-nowrap"
            >
              <span>Commencer le quiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const verdict =
      scorePct >= 80
        ? 'Excellente maîtrise — vous êtes prêt pour cette partie de l’examen.'
        : scorePct >= 50
          ? 'Bonne base — relisez les explications ci-dessous pour gagner les derniers points.'
          : 'À consolider — prenez quelques minutes pour réécouter les résumés audio puis réessayez.';

    return (
      <div className="max-w-3xl space-y-8">
        <div className="bg-white border border-[#E5DDD0] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#574F46]">
              Résultat enregistré localement
            </p>
            <h2 className="font-display text-3xl font-medium text-[#1C1917] tabular-nums">
              {correctCount} / {sessionQuestions.length} · {scorePct} %
            </h2>
            <p className="text-sm text-[#574F46] leading-relaxed">{verdict}</p>
          </div>

          <div className="h-2 w-full rounded-full bg-[#F3EEE6] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${scorePct}%`,
                backgroundColor: scorePct >= 80 ? '#166534' : scorePct >= 50 ? '#1E3A5F' : '#9A3412',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {missedQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => startSession(missedQuestions)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors min-h-[44px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Revoir les {missedQuestions.length} erreur{missedQuestions.length > 1 ? 's' : ''}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => startSession()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#152A46] transition-colors min-h-[44px]"
            >
              <span>Nouvelle série</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportQuizResultPDF({
                  title: effectiveScope === 'mixed' ? 'Simulation mixte' : NOVEL_MAP[effectiveScope].title,
                  score: correctCount,
                  total: sessionQuestions.length,
                  missed: missedQuestions,
                })
              }
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-5 py-2.5 text-sm font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] transition-colors min-h-[44px] whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              <span>Exporter PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5DDD0] px-5 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#F3EEE6] transition-colors min-h-[44px]"
            >
              <span>Changer les options</span>
            </button>
          </div>
        </div>

        {missedQuestions.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-display text-xl font-medium text-[#1C1917]">
              Points à retravailler
            </h3>
            <div className="divide-y divide-[#E5DDD0] border-y border-[#E5DDD0] bg-white rounded-xl px-6">
              {missedQuestions.map((q) => (
                <div key={q.id} className="py-5 space-y-2">
                  <p className="text-xs text-[#574F46]">
                    {NOVEL_MAP[q.novelId].title} · {q.category}
                  </p>
                  <p className="text-sm font-medium text-[#1C1917]">{q.prompt}</p>
                  <p className="text-sm text-[#166534]">
                    Réponse attendue : {q.options[q.correctIndex]}
                  </p>
                  <p className="text-sm text-[#574F46] leading-relaxed">{q.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Playing phase
  if (!currentQuestion) return null;
  const pctDone = Math.round(((currentIdx + (selectedOption !== null ? 1 : 0)) / sessionQuestions.length) * 100);
  const glossaryEntry = currentQuestion.glossaryKey ? GLOSSARY_MAP[currentQuestion.glossaryKey] : null;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#574F46]">
          <span>
            {NOVEL_MAP[currentQuestion.novelId].title} · {currentQuestion.category}
          </span>
          <span className="font-mono tabular-nums">
            Question {currentIdx + 1} / {sessionQuestions.length}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#EBE3D7] overflow-hidden">
          <div
            className="h-full bg-[#1E3A5F] rounded-full transition-all duration-300"
            style={{width: `${pctDone}%`}}
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5DDD0] rounded-xl p-6 sm:p-8 space-y-6">
        <h2 className="font-display text-xl sm:text-2xl font-medium text-[#1C1917] leading-snug">
          {currentQuestion.prompt}
        </h2>

        <div className="space-y-2.5">
          {currentQuestion.options.map((opt, idx) => {
            const isAnswered = selectedOption !== null;
            const isChosen = selectedOption === idx;
            const isRight = idx === currentQuestion.correctIndex;

            let styleClass =
              'border-[#E5DDD0] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EEE6] hover:border-[#1E3A5F]/40';
            if (isAnswered) {
              if (isRight) {
                styleClass = 'border-[#166534] bg-[#166534]/8 text-[#166534] font-medium';
              } else if (isChosen && !isRight) {
                styleClass = 'border-[#9A3412] bg-[#9A3412]/8 text-[#9A3412]';
              } else {
                styleClass = 'border-[#EBE3D7] bg-[#FBF9F5]/60 text-[#574F46] opacity-70';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(idx)}
                className={`w-full flex items-center justify-between gap-3 text-left rounded-lg border px-4 py-3.5 text-sm leading-relaxed transition-colors min-h-[52px] ${styleClass}`}
              >
                <span className="flex items-start gap-3">
                  <span className="font-mono text-xs mt-0.5 tabular-nums opacity-75">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{opt}</span>
                </span>
                {isAnswered && isRight && <CheckCircle2 className="w-4 h-4 shrink-0 text-[#166534]" />}
                {isAnswered && isChosen && !isRight && <AlertCircle className="w-4 h-4 shrink-0 text-[#9A3412]" />}
              </button>
            );
          })}
        </div>

        {selectedOption !== null && (
          <div className="rounded-lg bg-[#F3EEE6]/70 border border-[#EBE3D7] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              {selectedOption === currentQuestion.correctIndex ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#166534]" />
                  <span className="text-[#166534]">Bonne réponse</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-[#9A3412]" />
                  <span className="text-[#9A3412]">Réponse incorrecte</span>
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed text-[#1C1917]">{currentQuestion.explanation}</p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {glossaryEntry ? (
                <button
                  type="button"
                  onClick={() => onOpenGlossaryTerm(glossaryEntry.key)}
                  className="glossary-inline text-xs font-medium text-[#1E3A5F]"
                >
                  Voir « {glossaryEntry.term} » dans le lexique AR/EN
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#152A46] transition-colors min-h-[44px] whitespace-nowrap"
              >
                <span>
                  {currentIdx + 1 >= sessionQuestions.length ? 'Voir mon score' : 'Question suivante'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setPhase('setup')}
        className="text-xs text-[#574F46] hover:text-[#1C1917] underline underline-offset-4"
      >
        Quitter cette série
      </button>
    </div>
  );
}
