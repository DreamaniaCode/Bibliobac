import {
  ArrowRight,
  BookOpenCheck,
  FileDown,
  Headphones,
  RotateCcw,
} from 'lucide-react';
import {HERO_LIBRARY_IMAGE, NOVELS, TOTAL_CHAPTERS} from '../data/novels';
import type {Novel, NovelId, StudentProgress} from '../types';
import {CoverArt} from './CoverArt';
import {PWAInstallButton} from './PWAInstallButton';

interface LibraryViewProps {
  progress: StudentProgress;
  streak: number;
  catalogOnly?: boolean;
  onOpenNovel: (novelId: NovelId, tab?: 'fiche' | 'chapters' | 'characters' | 'quiz', chapterId?: string) => void;
  onStartFullAudio: (novel: Novel) => void;
  onOpenQuizHub: () => void;
  onOpenGlossary: () => void;
  onOpenExports: () => void;
  onOpenAudioHub: () => void;
  onOpenWritingHub: () => void;
  onOpenExamsHub: () => void;
  onOpenFlashcardsHub: () => void;
}

export function LibraryView({
  progress,
  streak,
  catalogOnly = false,
  onOpenNovel,
  onStartFullAudio,
  onOpenQuizHub,
  onOpenGlossary,
  onOpenExports,
  onOpenAudioHub,
  onOpenWritingHub,
  onOpenExamsHub,
  onOpenFlashcardsHub,
}: LibraryViewProps) {
  const totalRead =
    progress.readChapters['boite-merveilles'].length +
    progress.readChapters.antigone.length +
    progress.readChapters['dernier-jour'].length;

  const totalListened =
    progress.listenedAudio['boite-merveilles'].length +
    progress.listenedAudio.antigone.length +
    progress.listenedAudio['dernier-jour'].length;

  const globalPct = Math.round((totalRead / Math.max(1, TOTAL_CHAPTERS)) * 100);
  const lastVisitedNovel = progress.lastVisited
    ? NOVELS.find((n) => n.id === progress.lastVisited?.novelId)
    : null;
  const lastVisitedChapter = lastVisitedNovel
    ? lastVisitedNovel.chapters.find((c) => c.id === progress.lastVisited?.chapterId)
    : null;

  const scoreValues = Object.values(progress.bestScores).filter((v): v is number => typeof v === 'number');
  const avgBest =
    scoreValues.length > 0
      ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length)
      : null;

  return (
    <div className="space-y-10 md:space-y-12">
      {!catalogOnly && (
        <>
          {/* Balanced LMS Welcome Banner */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-stretch bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
            <div className="xl:col-span-7 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <p className="text-xs font-medium text-[#9A3412] tracking-wide">
                  1ère Année Bac · Toutes filières · Cadre Référentiel Maroc
                </p>
                <h1 className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#1C1917]">
                  Votre espace de maîtrise pour l’Examen Régional.
                </h1>
                <p className="mt-3.5 text-[15px] leading-[1.7] text-[#574F46] max-w-xl">
                  Étudiez les trois œuvres officielles avec résumés conformes au programme, audio studio en français, lexique arabe-anglais, quiz évalués et exports PDF ou Word.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {lastVisitedNovel ? (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenNovel(lastVisitedNovel.id, 'chapters', lastVisitedChapter?.id)
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors whitespace-nowrap min-h-[44px]"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>Reprendre {lastVisitedNovel.shortTitle}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenNovel('boite-merveilles', 'chapters')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors whitespace-nowrap min-h-[44px]"
                  >
                    <span>Démarrer le Module 1</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenQuizHub}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1E3A5F]/25 bg-[#FBF9F5] px-4 py-2.5 text-sm font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] transition-colors whitespace-nowrap min-h-[44px]"
                >
                  <span>Évaluation Quiz</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenFlashcardsHub}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#9A3412]/25 bg-[#FBF9F5] px-4 py-2.5 text-sm font-medium text-[#9A3412] hover:bg-[#9A3412]/6 transition-colors whitespace-nowrap min-h-[44px]"
                >
                  <span>Flashcards</span>
                </button>

                <PWAInstallButton variant="inline" />
              </div>
            </div>

            <div className="xl:col-span-5 relative min-h-[220px] sm:min-h-[260px] xl:min-h-0">
              <CoverArt
                src={HERO_LIBRARY_IMAGE}
                alt="Table d’étude marocaine ensoleillée avec livres de littérature française"
                fallbackTitle="BiblioBac"
                fallbackSubtitle="Plateforme 1ère Bac Maroc"
                accentColor="#1E3A5F"
                className="w-full h-full aspect-[16/10] xl:aspect-auto"
                imgClassName="w-full h-full object-cover object-center"
              />
            </div>
          </section>

          {/* 4-Column Academic KPI Strip */}
          <section
            aria-label="Indicateurs de progression"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="bg-white border border-[#E5DDD0] rounded-xl p-5">
              <p className="text-xs text-[#574F46]">Progression globale</p>
              <p className="mt-1.5 font-mono text-2xl font-medium text-[#1E3A5F] tabular-nums">
                {globalPct} %
              </p>
              <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#F3EEE6] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1E3A5F] transition-all duration-300"
                  style={{width: `${globalPct}%`}}
                />
              </div>
              <p className="mt-2 text-xs text-[#574F46] tabular-nums">
                {totalRead} / {TOTAL_CHAPTERS} unités lues
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenAudioHub}
              className="text-left bg-white border border-[#E5DDD0] rounded-xl p-5 hover:border-[#1E3A5F]/40 transition-colors"
            >
              <p className="text-xs text-[#574F46]">Audio studio écoutés</p>
              <p className="mt-1.5 font-mono text-2xl font-medium text-[#1E3A5F] tabular-nums">
                {totalListened}
              </p>
              <p className="mt-2 text-xs text-[#9A3412] font-medium inline-flex items-center gap-1">
                <Headphones className="w-3.5 h-3.5" />
                <span>Ouvrir le studio</span>
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenQuizHub}
              className="text-left bg-white border border-[#E5DDD0] rounded-xl p-5 hover:border-[#1E3A5F]/40 transition-colors"
            >
              <p className="text-xs text-[#574F46]">Meilleure moyenne quiz</p>
              <p className="mt-1.5 font-mono text-2xl font-medium text-[#1E3A5F] tabular-nums">
                {avgBest !== null ? `${avgBest} %` : '—'}
              </p>
              <p className="mt-2 text-xs text-[#574F46] tabular-nums">
                {progress.quizAttempts.length} {progress.quizAttempts.length > 1 ? 'séries' : 'série'} effectuée{progress.quizAttempts.length > 1 ? 's' : ''}
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenExports}
              className="text-left bg-white border border-[#E5DDD0] rounded-xl p-5 hover:border-[#1E3A5F]/40 transition-colors"
            >
              <p className="text-xs text-[#574F46]">Rythme d’étude</p>
              <p className="mt-1.5 font-mono text-2xl font-medium text-[#9A3412] tabular-nums">
                {streak} {streak > 1 ? 'jours' : 'jour'}
              </p>
              <p className="mt-2 text-xs text-[#1E3A5F] font-medium inline-flex items-center gap-1">
                <FileDown className="w-3.5 h-3.5" />
                <span>Exports PDF / Word</span>
              </p>
            </button>
          </section>
        </>
      )}

      {/* Course Modules Grid — Perfectly Aligned Responsive Cards */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917]">
              {catalogOnly ? 'Catalogue des œuvres (1ère Bac)' : 'Vos modules au programme'}
            </h2>
            <p className="mt-1 text-sm text-[#574F46]">
              Normes pédagogiques officielles · 3 œuvres intégrales, fiches, audio studio et quiz.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenGlossary}
            className="text-sm font-medium text-[#1E3A5F] underline underline-offset-4 decoration-[#1E3A5F]/35 hover:decoration-[#1E3A5F] self-start sm:self-auto whitespace-nowrap min-h-[38px]"
          >
            Lexique FR · AR · EN
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {NOVELS.map((novel, idx) => {
            const readCount = progress.readChapters[novel.id].length;
            const total = novel.chapters.length;
            const pct = Math.round((readCount / total) * 100);
            const best = progress.bestScores[novel.id];
            const statusLabel =
              pct === 100 ? 'Maîtrisé' : pct > 0 ? 'En cours' : 'À commencer';
            const statusColor =
              pct === 100 ? 'text-[#166534]' : pct > 0 ? 'text-[#9A3412]' : 'text-[#574F46]';

            return (
              <article
                key={novel.id}
                className="group flex flex-col bg-white border border-[#E5DDD0] rounded-xl overflow-hidden transition-colors hover:border-[#1E3A5F]/40"
              >
                {/* Uniform Locked Aspect-Ratio Cover */}
                <button
                  type="button"
                  onClick={() => onOpenNovel(novel.id, 'chapters')}
                  className="block w-full text-left focus-visible:outline-offset-[-2px] bg-[#F3EEE6]"
                  aria-label={`Ouvrir ${novel.title}`}
                >
                  <CoverArt
                    src={novel.coverImage}
                    alt={`Illustration éditoriale pour ${novel.title}`}
                    fallbackTitle={novel.title}
                    fallbackSubtitle={novel.author}
                    accentColor={novel.accentColor}
                    className="w-full aspect-[4/3] sm:aspect-[3/4] border-b border-[#E5DDD0]"
                    imgClassName="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>

                {/* Equal-Height Aligned Body */}
                <div className="flex flex-col flex-1 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#574F46]">
                    <span className="font-mono text-[#1E3A5F] tabular-nums">
                      Module 0{idx + 1}
                    </span>
                    <span className={`font-medium ${statusColor}`}>{statusLabel}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-medium text-[#1C1917] leading-snug">
                    <button
                      type="button"
                      onClick={() => onOpenNovel(novel.id, 'chapters')}
                      className="text-left hover:text-[#1E3A5F] transition-colors"
                    >
                      {novel.title}
                    </button>
                  </h3>

                  <p className="mt-1 text-xs text-[#574F46]">
                    {novel.author} · <span className="tabular-nums">{novel.year}</span> · {novel.structureSummary}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#574F46] line-clamp-2">
                    {novel.tagline}
                  </p>

                  {/* Footer anchored neatly to bottom of card */}
                  <div className="mt-auto pt-5 space-y-4">
                    <div className="pt-4 border-t border-[#EBE3D7] space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#574F46]">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <BookOpenCheck className="w-3.5 h-3.5 text-[#1E3A5F]" />
                          {readCount}/{total} lus
                        </span>
                        <span className="font-mono tabular-nums text-[#1C1917]">
                          {pct} %{typeof best === 'number' ? ` · Quiz ${best}%` : ''}
                        </span>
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

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenNovel(novel.id, 'chapters')}
                        className="flex-1 inline-flex items-center justify-center rounded-lg bg-[#1E3A5F] px-3.5 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] transition-colors min-h-[42px] whitespace-nowrap"
                      >
                        Ouvrir le module
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartFullAudio(novel)}
                        title={`Écouter le résumé studio de ${novel.title}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3.5 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] transition-colors min-h-[42px] whitespace-nowrap shrink-0"
                      >
                        <Headphones className="w-3.5 h-3.5 text-[#9A3412]" />
                        <span>Audio</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Official Moroccan Exam Rubric Summary */}
      <section className="rounded-xl border border-[#E5DDD0] bg-[#F3EEE6]/60 p-6 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <p className="text-xs font-medium text-[#9A3412]">Normes éducatives</p>
            <h2 className="font-display text-xl sm:text-2xl font-medium text-[#1C1917]">
              Cadre Référentiel de l’Examen Régional
            </h2>
            <p className="text-sm leading-relaxed text-[#574F46]">
              Durée officielle : 2 heures · Note totale sur 20 points.
            </p>
            <button
              type="button"
              onClick={onOpenExamsHub}
              className="pt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] hover:underline underline-offset-4"
            >
              <span>Tester 9 examens régionaux & blancs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1">
              <p className="font-mono text-xs font-medium text-[#9A3412] tabular-nums">
                Domaine I · 10 / 20
              </p>
              <h3 className="font-display text-lg font-medium text-[#1C1917]">Étude de texte</h3>
              <p className="text-[#574F46] leading-relaxed">
                Contextualisation (auteur, œuvre, genre, situation avant/après), compréhension, figures de style, registres, champs lexicaux et réaction argumentée.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-medium text-[#1E3A5F] tabular-nums">
                Domaine II · 10 / 20
              </p>
              <h3 className="font-display text-lg font-medium text-[#1C1917]">Production écrite</h3>
              <p className="text-[#574F46] leading-relaxed">
                Plans détaillés (dissertation, texte argumentatif, plaidoyer), connecteurs logiques et barème officiel 5 + 5 pts.
              </p>
              <button
                type="button"
                onClick={onOpenWritingHub}
                className="pt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline underline-offset-4"
              >
                <span>Ouvrir les plans détaillés</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
