import {useState} from 'react';
import {CheckCircle2, FileDown, FileText, Loader2} from 'lucide-react';
import {EXAM_PAPERS} from '../data/exams';
import {NOVELS} from '../data/novels';
import {
  exportChapterPDF,
  exportChapterWord,
  exportExamPaperPDF,
  exportExamPaperWord,
  exportNovelPDF,
  exportNovelWord,
  exportProgressPDF,
  exportProgressWord,
  exportWritingGuidePDF,
  exportWritingGuideWord,
} from '../lib/exporters';
import type {NovelId, StudentProgress} from '../types';
import {CoverArt} from './CoverArt';

interface ExportsViewProps {
  progress: StudentProgress;
  streak: number;
}

export function ExportsView({progress, streak}: ExportsViewProps) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedNovelId, setSelectedNovelId] = useState<NovelId>('boite-merveilles');

  const activeNovel = NOVELS.find((n) => n.id === selectedNovelId) ?? NOVELS[0];

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const runExport = async (key: string, label: string, task: () => void | Promise<void>) => {
    setBusyKey(key);
    try {
      await task();
      notify(`Fichier prêt : ${label}`);
    } catch {
      notify('Échec de la génération du document.');
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-10">
      <div className="pb-6 border-b border-[#E5DDD0] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9A3412] tracking-wide">
            Centre d’exports · Impression & édition hors ligne
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
            Exports PDF & Word (.docx)
          </h1>
          <p className="mt-2 text-sm text-[#574F46] max-w-2xl leading-relaxed">
            Téléchargez des dossiers pédagogiques propres et prêts à imprimer (PDF) ou à personnaliser pour vos fiches de révision (Word). Tout est généré instantanément sur votre appareil.
          </p>
        </div>

        {toast && (
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-lg border border-[#166534]/25 bg-[#166534]/8 px-3.5 py-2 text-xs font-medium text-[#166534] shrink-0"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Complete Novel Dossiers */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-medium text-[#1C1917]">
          Dossiers complets par œuvre
        </h2>
        <p className="text-sm text-[#574F46] -mt-3">
          Chaque dossier inclut : Fiche de lecture, modèle de contextualisation, tous les résumés, repères stylistiques, personnages, citations clés et sujets de Production écrite.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {NOVELS.map((novel) => (
            <article
              key={novel.id}
              className="flex flex-col bg-white border border-[#E5DDD0] rounded-xl overflow-hidden"
            >
              <div className="p-5 flex items-center gap-4 border-b border-[#EBE3D7]">
                <CoverArt
                  src={novel.coverImage}
                  alt={novel.title}
                  fallbackTitle={novel.shortTitle}
                  accentColor={novel.accentColor}
                  className="w-16 aspect-[3/4] rounded-md border border-[#E5DDD0] shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs text-[#574F46] truncate">
                    {novel.author} · {novel.year}
                  </p>
                  <h3 className="mt-0.5 font-display text-lg font-medium text-[#1C1917] leading-snug">
                    {novel.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#9A3412]">{novel.structureSummary}</p>
                </div>
              </div>

              <div className="p-5 mt-auto grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busyKey === `pdf-${novel.id}`}
                  onClick={() =>
                    void runExport(`pdf-${novel.id}`, `${novel.shortTitle}.pdf`, () =>
                      exportNovelPDF(novel)
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A5F] px-3 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] disabled:opacity-50 transition-colors min-h-[42px]"
                >
                  {busyKey === `pdf-${novel.id}` ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileDown className="w-3.5 h-3.5" />
                  )}
                  <span>PDF</span>
                </button>

                <button
                  type="button"
                  disabled={busyKey === `doc-${novel.id}`}
                  onClick={() =>
                    void runExport(`doc-${novel.id}`, `${novel.shortTitle}.docx`, () =>
                      exportNovelWord(novel)
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] disabled:opacity-50 transition-colors min-h-[42px]"
                >
                  {busyKey === `doc-${novel.id}` ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-[#1E3A5F]" />
                  )}
                  <span>Word</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Production Écrite Guide Export */}
      <section className="rounded-xl border border-[#E5DDD0] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9A3412]">Domaine II · 10 points sur 20</p>
          <h2 className="mt-0.5 font-display text-xl font-medium text-[#1C1917]">
            Guide complet de Production écrite
          </h2>
          <p className="mt-1 text-sm text-[#574F46]">
            Barème officiel (5 + 5 pts), plans détaillés (dissertation, texte argumentatif, plaidoyer), connecteurs logiques et 9 sujets types.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={busyKey === 'writing-pdf'}
            onClick={() =>
              void runExport('writing-pdf', 'guide-production-ecrite.pdf', () =>
                exportWritingGuidePDF()
              )
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] disabled:opacity-50 min-h-[42px] whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Guide PDF</span>
          </button>

          <button
            type="button"
            disabled={busyKey === 'writing-doc'}
            onClick={() =>
              void runExport('writing-doc', 'guide-production-ecrite.docx', () =>
                exportWritingGuideWord()
              )
            }
            className="inline-flex items-center gap-2 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-4 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] disabled:opacity-50 min-h-[42px] whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Guide Word</span>
          </button>
        </div>
      </section>

      {/* Regional Exam Papers Export */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-medium text-[#1C1917]">
            Modèles d’Examens Régionaux (2 h · /20)
          </h2>
          <p className="mt-1 text-sm text-[#574F46]">
            Téléchargez le sujet vierge pour imprimer et composer, ou la version complète avec éléments de réponse et corrigé.
          </p>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-xl divide-y divide-[#EBE3D7]">
          {EXAM_PAPERS.map((exam) => (
            <div
              key={exam.id}
              className="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs text-[#574F46]">
                  <span className="font-mono text-[#9A3412]">{exam.code}</span> · {exam.writing.formatLabel} · {exam.difficulty}
                </p>
                <p className="text-sm font-medium text-[#1C1917] mt-0.5">{exam.title}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void runExport(`ex-pdf-s-${exam.id}`, `${exam.id}-sujet.pdf`, () =>
                      exportExamPaperPDF(exam, false)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] min-h-[36px]"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Sujet PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void runExport(`ex-pdf-c-${exam.id}`, `${exam.id}-corrige.pdf`, () =>
                      exportExamPaperPDF(exam, true)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] min-h-[36px]"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Corrigé PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void runExport(`ex-doc-c-${exam.id}`, `${exam.id}-corrige.docx`, () =>
                      exportExamPaperWord(exam, true)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] min-h-[36px]"
                >
                  <FileText className="w-3.5 h-3.5 text-[#574F46]" />
                  <span>Word</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Personal Progress Report */}
      <section className="rounded-xl border border-[#E5DDD0] bg-[#F3EEE6]/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-medium text-[#1C1917]">
            Bilan personnel de progression
          </h2>
          <p className="mt-1 text-sm text-[#574F46]">
            Rapport synthétique de vos chapitres lus, audios écoutés, meilleurs scores et historique de quiz.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={busyKey === 'prog-pdf'}
            onClick={() =>
              void runExport('prog-pdf', 'bilan-progression.pdf', () =>
                exportProgressPDF(progress, streak)
              )
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-4 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#7C2D12] disabled:opacity-50 min-h-[42px] whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Bilan PDF</span>
          </button>

          <button
            type="button"
            disabled={busyKey === 'prog-doc'}
            onClick={() =>
              void runExport('prog-doc', 'bilan-progression.docx', () =>
                exportProgressWord(progress, streak)
              )
            }
            className="inline-flex items-center gap-2 rounded-lg border border-[#E5DDD0] bg-white px-4 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#FBF9F5] disabled:opacity-50 min-h-[42px] whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Bilan Word</span>
          </button>
        </div>
      </section>

      {/* Individual Chapter Sheets */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-medium text-[#1C1917]">
            Fiches par chapitre
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {NOVELS.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedNovelId(n.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors min-h-[36px] ${
                  selectedNovelId === n.id
                    ? 'bg-[#1E3A5F] border-[#1E3A5F] text-[#FBF9F5]'
                    : 'bg-white border-[#E5DDD0] text-[#574F46] hover:text-[#1C1917]'
                }`}
              >
                {n.shortTitle}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-xl divide-y divide-[#EBE3D7]">
          {activeNovel.chapters.map((ch) => (
            <div
              key={ch.id}
              className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs text-[#574F46]">
                  <span className="font-mono text-[#9A3412]">{ch.indexLabel}</span> · {ch.sectionLabel}
                </p>
                <p className="text-sm font-medium text-[#1C1917] truncate mt-0.5">{ch.title}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void runExport(`ch-pdf-${ch.id}`, `${ch.indexLabel}.pdf`, () =>
                      exportChapterPDF(activeNovel, ch)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] min-h-[36px]"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void runExport(`ch-doc-${ch.id}`, `${ch.indexLabel}.docx`, () =>
                      exportChapterWord(activeNovel, ch)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] min-h-[36px]"
                >
                  <FileText className="w-3.5 h-3.5 text-[#574F46]" />
                  <span>Word</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
