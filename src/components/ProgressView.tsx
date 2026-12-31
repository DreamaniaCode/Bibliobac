import {useState} from 'react';
import {Bookmark, BookOpenCheck, FileDown, FileText, Headphones, Trash2} from 'lucide-react';
import {NOVEL_MAP, NOVELS, TOTAL_CHAPTERS} from '../data/novels';
import {exportProgressPDF, exportProgressWord} from '../lib/exporters';
import type {NovelId, StudentProgress} from '../types';

interface ProgressViewProps {
  progress: StudentProgress;
  streak: number;
  onOpenNovel: (novelId: NovelId, tab?: 'fiche' | 'chapters' | 'characters' | 'quiz') => void;
  onRemoveBookmark: (quoteId: string) => void;
  onResetAll: () => void;
}

export function ProgressView({
  progress,
  streak,
  onOpenNovel,
  onRemoveBookmark,
  onResetAll,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalRead =
    progress.readChapters['boite-merveilles'].length +
    progress.readChapters.antigone.length +
    progress.readChapters['dernier-jour'].length;

  const totalListened =
    progress.listenedAudio['boite-merveilles'].length +
    progress.listenedAudio.antigone.length +
    progress.listenedAudio['dernier-jour'].length;

  const allQuotes = NOVELS.flatMap((n) =>
    n.quotes.map((q) => ({...q, novelTitle: n.title, novelId: n.id}))
  );
  const savedQuotes = allQuotes.filter((q) => progress.bookmarkedQuotes.includes(q.id));

  const globalPct = Math.round((totalRead / Math.max(1, TOTAL_CHAPTERS)) * 100);

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DDD0]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
            Suivi de progression
          </h1>
          <p className="mt-2 text-sm text-[#574F46]">
            Toutes vos données sont enregistrées localement sur cet appareil pour réviser hors ligne.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => exportProgressPDF(progress, streak)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] transition-colors min-h-[40px] whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Bilan PDF</span>
          </button>
          <button
            type="button"
            onClick={() => void exportProgressWord(progress, streak)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] transition-colors min-h-[40px] whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-[#574F46]" />
            <span>Word</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/8 transition-colors min-h-[40px] whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </div>

      {/* Global Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-b border-[#E5DDD0] pb-8">
        <div>
          <p className="text-xs text-[#574F46]">Avancement global</p>
          <p className="mt-1 font-mono text-3xl font-medium text-[#1E3A5F] tabular-nums">
            {globalPct} %
          </p>
          <p className="mt-1 text-xs text-[#574F46] tabular-nums">
            {totalRead} / {TOTAL_CHAPTERS} chapitres lus
          </p>
        </div>
        <div>
          <p className="text-xs text-[#574F46]">Audio écoutés</p>
          <p className="mt-1 font-mono text-3xl font-medium text-[#1E3A5F] tabular-nums">
            {totalListened}
          </p>
          <p className="mt-1 text-xs text-[#574F46]">Chapitres & résumés complets</p>
        </div>
        <div>
          <p className="text-xs text-[#574F46]">Quiz terminés</p>
          <p className="mt-1 font-mono text-3xl font-medium text-[#1E3A5F] tabular-nums">
            {progress.quizAttempts.length}
          </p>
          <p className="mt-1 text-xs text-[#574F46]">
            {savedQuotes.length} citation{savedQuotes.length > 1 ? 's' : ''} retenue{savedQuotes.length > 1 ? 's' : ''}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#574F46]">Série d’étude</p>
          <p className="mt-1 font-mono text-3xl font-medium text-[#9A3412] tabular-nums">
            {streak} {streak > 1 ? 'jours' : 'jour'}
          </p>
          <p className="mt-1 text-xs text-[#574F46]">Régularité jusqu’au Jihawi</p>
        </div>
      </section>

      {/* Per-Novel Mastery Breakdown */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-medium text-[#1C1917]">Maîtrise par œuvre</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {NOVELS.map((novel) => {
            const read = progress.readChapters[novel.id].length;
            const listened = progress.listenedAudio[novel.id].length;
            const total = novel.chapters.length;
            const pct = Math.round((read / total) * 100);
            const best = progress.bestScores[novel.id];

            return (
              <article
                key={novel.id}
                className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-5"
              >
                <div>
                  <p className="text-xs text-[#574F46]">
                    {novel.author} · {novel.year}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-medium text-[#1C1917]">
                    {novel.title}
                  </h3>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-[#574F46] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpenCheck className="w-3.5 h-3.5 text-[#1E3A5F]" />
                      {read}/{total} lus
                    </span>
                    <span className="font-mono text-[#1C1917]">{pct} %</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#F3EEE6] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct === 100 ? '#166534' : '#9A3412',
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#574F46] pt-1">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Headphones className="w-3.5 h-3.5 text-[#9A3412]" />
                    {listened} audio
                  </span>
                  <span className="font-mono tabular-nums">
                    Meilleur quiz : {typeof best === 'number' ? `${best} %` : '—'}
                  </span>
                </div>

                <div className="pt-4 border-t border-[#EBE3D7] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenNovel(novel.id, 'chapters')}
                    className="flex-1 rounded-lg bg-[#1E3A5F] px-3 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] transition-colors min-h-[40px]"
                  >
                    Lire
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenNovel(novel.id, 'quiz')}
                    className="flex-1 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] transition-colors min-h-[40px]"
                  >
                    Quiz
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Saved Quotes */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-medium text-[#1C1917]">
          Citations mémorisées ({savedQuotes.length})
        </h2>
        {savedQuotes.length === 0 ? (
          <p className="text-sm text-[#574F46] bg-[#F3EEE6]/60 border border-[#E5DDD0] rounded-xl p-6">
            Aucune citation enregistrée pour l’instant. Ouvrez l’onglet « Fiche & Méthode » d’une œuvre pour en retenir.
          </p>
        ) : (
          <div className="divide-y divide-[#E5DDD0] border-y border-[#E5DDD0] bg-white rounded-xl px-6">
            {savedQuotes.map((q) => (
              <div key={q.id} className="py-5 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="font-display text-lg italic text-[#1C1917]">{q.text}</p>
                  <p className="text-xs text-[#574F46]">
                    {q.novelTitle} · {q.source}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveBookmark(q.id)}
                  aria-label="Retirer cette citation"
                  className="p-2 text-[#9A3412] hover:bg-[#9A3412]/10 rounded-lg min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
                >
                  <Bookmark className="w-4 h-4" fill="currentColor" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Quiz History */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-medium text-[#1C1917]">
          Historique des quiz
        </h2>
        {progress.quizAttempts.length === 0 ? (
          <p className="text-sm text-[#574F46] bg-[#F3EEE6]/60 border border-[#E5DDD0] rounded-xl p-6">
            Aucun quiz terminé pour le moment. Vos prochains essais apparaîtront ici avec le détail du score.
          </p>
        ) : (
          <div className="overflow-x-auto bg-white border border-[#E5DDD0] rounded-xl">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5DDD0] text-xs text-[#574F46]">
                <tr>
                  <th className="py-3.5 px-5 font-medium">Date</th>
                  <th className="py-3.5 px-5 font-medium">Œuvre</th>
                  <th className="py-3.5 px-5 font-medium">Compétence</th>
                  <th className="py-3.5 px-5 font-medium text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE3D7]">
                {progress.quizAttempts.slice(0, 12).map((attempt) => {
                  const pct = Math.round((attempt.score / Math.max(1, attempt.total)) * 100);
                  const dateLabel = new Date(attempt.dateIso).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  });
                  return (
                    <tr key={attempt.id}>
                      <td className="py-3.5 px-5 font-mono text-xs text-[#574F46] tabular-nums whitespace-nowrap">
                        {dateLabel}
                      </td>
                      <td className="py-3.5 px-5 text-[#1C1917] whitespace-nowrap">
                        {attempt.novelId === 'mixed'
                          ? 'Simulation mixte'
                          : NOVEL_MAP[attempt.novelId].title}
                      </td>
                      <td className="py-3.5 px-5 text-[#574F46] whitespace-nowrap">
                        {attempt.category}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        <span
                          className={
                            pct >= 80
                              ? 'text-[#166534] font-medium'
                              : pct >= 50
                                ? 'text-[#1E3A5F] font-medium'
                                : 'text-[#9A3412] font-medium'
                          }
                        >
                          {attempt.score}/{attempt.total} ({pct} %)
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

      {/* In-app Reset Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-sm rounded-xl bg-[#FBF9F5] border border-[#E5DDD0] p-6 space-y-4 shadow-xl">
            <h3 id="reset-dialog-title" className="font-display text-xl font-medium text-[#1C1917]">
              Réinitialiser toute votre progression ?
            </h3>
            <p className="text-sm leading-relaxed text-[#574F46]">
              Les chapitres marqués comme lus, les audios écoutés, vos citations mémorisées et l’historique des quiz seront effacés de cet appareil.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-[#E5DDD0] px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F3EEE6] min-h-[42px]"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-[#9A3412] px-4 py-2 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] min-h-[42px]"
              >
                Effacer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
