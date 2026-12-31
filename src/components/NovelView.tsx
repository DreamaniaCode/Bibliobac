import {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  FileDown,
  FileText,
  HardDriveDownload,
  Headphones,
  Loader2,
  Pause,
  Play,
  Volume2,
} from 'lucide-react';
import {GLOSSARY_MAP} from '../data/glossary';
import {
  exportChapterPDF,
  exportChapterWord,
  exportNovelPDF,
  exportNovelWord,
} from '../lib/exporters';
import type {
  AudioTrack,
  CharacterCategory,
  Novel,
  NovelTab,
  QuizCategory,
  StudentProgress,
} from '../types';
import {CoverArt} from './CoverArt';
import {QuizView} from './QuizView';

interface NovelViewProps {
  novel: Novel;
  activeTab: NovelTab;
  initialChapterId?: string;
  progress: StudentProgress;
  activeTrack: AudioTrack | null;
  isPlaying: boolean;
  isLoadingAudio: boolean;
  downloadingAudioId: string | null;
  isTrackCached: (trackId: string) => boolean;
  onTabChange: (tab: NovelTab) => void;
  onBack: () => void;
  onToggleChapterRead: (chapterId: string) => void;
  onToggleBookmarkQuote: (quoteId: string) => void;
  onPlayTrack: (track: AudioTrack) => void;
  onTogglePlayPause: () => void;
  onCacheOffline: (track: AudioTrack) => void;
  onOpenGlossaryTerm: (key: string) => void;
  onChapterVisited: (chapterId: string) => void;
  onQuizComplete: (payload: {
    novelId: Novel['id'] | 'mixed';
    category: QuizCategory | 'Toutes';
    score: number;
    total: number;
    missedIds: string[];
  }) => void;
  onOpenWritingHub: () => void;
}

const CHAR_FILTERS: Array<'Tous' | CharacterCategory> = [
  'Tous',
  'Protagonistes',
  'Famille',
  'Autorité & Société',
];

export function NovelView({
  novel,
  activeTab,
  initialChapterId,
  progress,
  activeTrack,
  isPlaying,
  isLoadingAudio,
  downloadingAudioId,
  isTrackCached,
  onTabChange,
  onBack,
  onToggleChapterRead,
  onToggleBookmarkQuote,
  onPlayTrack,
  onTogglePlayPause,
  onCacheOffline,
  onOpenGlossaryTerm,
  onChapterVisited,
  onQuizComplete,
  onOpenWritingHub,
}: NovelViewProps) {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    initialChapterId && novel.chapters.some((c) => c.id === initialChapterId)
      ? initialChapterId
      : novel.chapters[0].id
  );
  const [charFilter, setCharFilter] = useState<'Tous' | CharacterCategory>('Tous');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialChapterId && novel.chapters.some((c) => c.id === initialChapterId)) {
      setSelectedChapterId(initialChapterId);
    } else {
      setSelectedChapterId(novel.chapters[0].id);
    }
    setCharFilter('Tous');
  }, [novel.id, initialChapterId]);

  useEffect(() => {
    if (activeTab === 'chapters') {
      onChapterVisited(selectedChapterId);
    }
  }, [activeTab, selectedChapterId, onChapterVisited]);

  const readIds = progress.readChapters[novel.id];
  const listenedIds = progress.listenedAudio[novel.id];
  const readPct = Math.round((readIds.length / novel.chapters.length) * 100);

  const chapterIndex = novel.chapters.findIndex((c) => c.id === selectedChapterId);
  const activeChapter = novel.chapters[chapterIndex] ?? novel.chapters[0];
  const isChapterRead = readIds.includes(activeChapter.id);
  const isChapterListened = listenedIds.includes(activeChapter.id);

  const chapterTrack: AudioTrack = {
    id: activeChapter.id,
    novelId: novel.id,
    chapterId: activeChapter.id,
    title: `${activeChapter.indexLabel} · ${activeChapter.title}`,
    subtitle: novel.title,
    script: activeChapter.audioScript,
  };

  const fullTrack: AudioTrack = {
    id: `full-${novel.id}`,
    novelId: novel.id,
    title: `Résumé complet · ${novel.title}`,
    subtitle: `${novel.author} (${novel.year})`,
    script: novel.fullAudioScript,
  };

  const isThisChapterActiveTrack = activeTrack?.id === chapterTrack.id;
  const isFullAudioActiveTrack = activeTrack?.id === fullTrack.id;
  const isChapterCached = isTrackCached(chapterTrack.id);

  const filteredCharacters = useMemo(() => {
    if (charFilter === 'Tous') return novel.characters;
    return novel.characters.filter((c) => c.category === charFilter);
  }, [novel.characters, charFilter]);

  const showNotice = (msg: string) => {
    setExportNotice(msg);
    setTimeout(() => setExportNotice(null), 2600);
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact Course Header */}
      <div className="bg-white border border-[#E5DDD0] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#574F46] hover:text-[#1E3A5F] transition-colors min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour aux œuvres</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {exportNotice && (
              <span className="text-xs font-medium text-[#166534] mr-1">{exportNotice}</span>
            )}
            <button
              type="button"
              onClick={() => {
                exportNovelPDF(novel);
                showNotice('Dossier PDF téléchargé');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] transition-colors min-h-[36px] whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Dossier PDF</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await exportNovelWord(novel);
                showNotice('Dossier Word téléchargé');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] transition-colors min-h-[36px] whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-[#574F46]" />
              <span>Word (.docx)</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5 min-w-0">
            <CoverArt
              src={novel.coverImage}
              alt={novel.title}
              fallbackTitle={novel.shortTitle}
              accentColor={novel.accentColor}
              className="hidden sm:block w-20 aspect-[3/4] rounded-lg border border-[#E5DDD0] shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs text-[#574F46] flex flex-wrap items-center gap-x-2">
                <span>{novel.author}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{novel.year}</span>
                <span aria-hidden="true">·</span>
                <span>{novel.genre}</span>
              </div>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-[#1C1917] leading-tight">
                {novel.title}
              </h1>
              <p className="mt-1.5 text-sm text-[#574F46] max-w-2xl leading-relaxed">
                {novel.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0 w-full md:w-auto">
            <div className="w-full md:w-48 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#574F46]">
                <span>{readIds.length}/{novel.chapters.length} lus</span>
                <span className="text-[#1C1917] font-medium">{readPct} %</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#EBE3D7] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${readPct}%`,
                    backgroundColor: readPct === 100 ? '#166534' : '#9A3412',
                  }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => (isFullAudioActiveTrack ? onTogglePlayPause() : onPlayTrack(fullTrack))}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] transition-colors min-h-[40px] whitespace-nowrap"
            >
              {isFullAudioActiveTrack && isLoadingAudio ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isFullAudioActiveTrack && isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Headphones className="w-3.5 h-3.5" />
              )}
              <span>
                {isFullAudioActiveTrack && isPlaying
                  ? 'Pause audio intégral'
                  : `Audio intégral (~${novel.fullAudioDurationMin} min)`}
              </span>
            </button>
          </div>
        </div>

        {/* Workspace Tabs */}
        <div
          role="tablist"
          aria-label="Sections du module"
          className="flex items-center gap-1 overflow-x-auto pt-2 border-t border-[#EBE3D7]"
        >
          {(
            [
              {id: 'chapters', label: 'Résumés & Audio'},
              {id: 'fiche', label: 'Fiche & Méthode'},
              {id: 'characters', label: 'Personnages'},
              {id: 'quiz', label: 'Quiz du module'},
            ] as Array<{id: NovelTab; label: string}>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`relative px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 rounded-lg transition-colors min-h-[42px] ${
                  active
                    ? 'bg-[#F3EEE6] text-[#1E3A5F]'
                    : 'text-[#574F46] hover:text-[#1C1917] hover:bg-[#FBF9F5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Résumés & Audio */}
      {activeTab === 'chapters' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Chapter List Rail */}
          <aside className="xl:col-span-4 space-y-2 xl:sticky xl:top-20">
            <div className="flex items-center justify-between px-1 pb-1">
              <p className="text-xs font-medium text-[#574F46]">
                Plan du cours ({novel.chapters.length} unités)
              </p>
              <span className="font-mono text-xs text-[#574F46] tabular-nums">
                {listenedIds.length} audio
              </span>
            </div>

            <div className="flex xl:flex-col gap-2 overflow-x-auto xl:overflow-x-visible pb-2 xl:pb-0 xl:max-h-[calc(100vh-12rem)] xl:overflow-y-auto">
              {novel.chapters.map((ch) => {
                const selected = ch.id === activeChapter.id;
                const read = readIds.includes(ch.id);
                const listened = listenedIds.includes(ch.id);
                const playingNow = activeTrack?.id === ch.id && isPlaying;

                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`flex items-start justify-between gap-3 text-left rounded-xl px-3.5 py-3 transition-colors shrink-0 xl:shrink xl:w-full min-w-[220px] xl:min-w-0 border ${
                      selected
                        ? 'bg-white border-[#1E3A5F]/45 text-[#1C1917]'
                        : 'bg-[#FBF9F5] border-[#E5DDD0]/70 hover:bg-white text-[#574F46]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                        <span className={selected ? 'text-[#9A3412] font-medium' : 'text-[#574F46]'}>
                          {ch.indexLabel}
                        </span>
                        {playingNow && <Volume2 className="w-3.5 h-3.5 text-[#9A3412]" />}
                      </div>
                      <p
                        className={`mt-0.5 text-sm leading-snug line-clamp-2 ${
                          selected ? 'font-medium text-[#1C1917]' : 'text-[#1C1917]/85'
                        }`}
                      >
                        {ch.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                      {listened && <Headphones className="w-3.5 h-3.5 text-[#1E3A5F]" aria-label="Audio écouté" />}
                      {read && <CheckCircle2 className="w-4 h-4 text-[#166534]" aria-label="Lu" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Reading Sheet */}
          <article className="xl:col-span-8 bg-white border border-[#E5DDD0] rounded-xl p-5 sm:p-8 lg:p-9 space-y-7">
            <header className="space-y-4 pb-6 border-b border-[#EBE3D7]">
              <div className="text-xs text-[#574F46] flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-mono font-medium text-[#9A3412]">
                  {activeChapter.indexLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeChapter.sectionLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Écoute ~{activeChapter.durationMin} min</span>
                {isChapterListened && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#1E3A5F] font-medium">Audio écouté</span>
                  </>
                )}
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917] leading-snug">
                {activeChapter.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => (isThisChapterActiveTrack ? onTogglePlayPause() : onPlayTrack(chapterTrack))}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-4 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors min-h-[42px] whitespace-nowrap"
                >
                  {isThisChapterActiveTrack && isLoadingAudio ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isThisChapterActiveTrack && isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  <span>
                    {isThisChapterActiveTrack && isPlaying ? 'Pause' : 'Écouter (voix studio)'}
                  </span>
                </button>

                {!isChapterCached ? (
                  <button
                    type="button"
                    disabled={downloadingAudioId === chapterTrack.id}
                    onClick={() => onCacheOffline(chapterTrack)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3.5 py-2.5 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] disabled:opacity-50 min-h-[42px] whitespace-nowrap"
                  >
                    {downloadingAudioId === chapterTrack.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <HardDriveDownload className="w-3.5 h-3.5" />
                    )}
                    <span>Sauver audio</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534] px-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Audio hors ligne</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onToggleChapterRead(activeChapter.id)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors min-h-[42px] whitespace-nowrap ${
                    isChapterRead
                      ? 'border-[#166534]/30 bg-[#166534]/8 text-[#166534]'
                      : 'border-[#E5DDD0] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EEE6]'
                  }`}
                >
                  {isChapterRead ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Lu</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="w-4 h-4" />
                      <span>Marquer lu</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => {
                      exportChapterPDF(novel, activeChapter);
                      showNotice('Fiche chapitre PDF prête');
                    }}
                    title="Exporter cette fiche en PDF"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5DDD0] bg-white px-3 py-2 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] min-h-[40px]"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await exportChapterWord(novel, activeChapter);
                      showNotice('Fiche chapitre Word prête');
                    }}
                    title="Exporter cette fiche en Word"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5DDD0] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] min-h-[40px]"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#574F46]" />
                    <span>Word</span>
                  </button>
                </div>
              </div>
            </header>

            {/* Situation en amont */}
            <div className="rounded-lg bg-[#F3EEE6]/70 border border-[#EBE3D7] px-5 py-4">
              <p className="text-xs font-medium text-[#1E3A5F]">
                Situation en amont (contextualisation à l’examen)
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#1C1917]">
                {activeChapter.situationEnAmont}
              </p>
            </div>

            {/* Prose */}
            <div className="max-w-2xl space-y-5 text-[16px] leading-[1.8] text-[#1C1917]">
              {activeChapter.summaryParagraphs.map((para, idx) => (
                <p key={idx} className={idx === 0 ? 'reading-dropcap' : undefined}>
                  {para}
                </p>
              ))}
            </div>

            {/* Key Takeaways & Stylistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#EBE3D7]">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-medium text-[#1E3A5F]">
                  Objectifs & points à retenir
                </h3>
                <ul className="space-y-2.5 text-sm leading-relaxed text-[#1C1917]">
                  {activeChapter.aRetenir.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs text-[#9A3412] mt-1 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-lg font-medium text-[#1E3A5F]">
                  Langue & analyse stylistique
                </h3>
                <dl className="space-y-2.5 text-sm">
                  <div>
                    <dt className="text-xs text-[#574F46]">Registre dominant</dt>
                    <dd className="text-[#1C1917] font-medium mt-0.5">
                      {activeChapter.stylistique.registre}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#574F46]">Champ lexical</dt>
                    <dd className="text-[#1C1917] mt-0.5">
                      {activeChapter.stylistique.champLexical}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#574F46]">Figures de style</dt>
                    <dd className="text-[#1C1917] mt-0.5 space-y-1">
                      {activeChapter.stylistique.figures.map((fig, idx) => (
                        <div key={idx}>{fig}</div>
                      ))}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {activeChapter.glossaryKeys.length > 0 && (
              <div className="pt-6 border-t border-[#EBE3D7] space-y-2">
                <p className="text-xs text-[#574F46]">
                  Lexique rapide (Français · Arabe · Anglais)
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  {activeChapter.glossaryKeys.map((key) => {
                    const entry = GLOSSARY_MAP[key];
                    if (!entry) return null;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onOpenGlossaryTerm(key)}
                        className="glossary-inline text-sm text-[#1E3A5F] font-medium min-h-[34px]"
                      >
                        {entry.term}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-[#EBE3D7] flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={chapterIndex <= 0}
                onClick={() => {
                  const prev = novel.chapters[chapterIndex - 1];
                  if (prev) setSelectedChapterId(prev.id);
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E5DDD0] px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#F3EEE6] disabled:opacity-40 disabled:pointer-events-none transition-colors min-h-[42px]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Précédent</span>
              </button>

              <span className="font-mono text-xs text-[#574F46] tabular-nums">
                {chapterIndex + 1} / {novel.chapters.length}
              </span>

              <button
                type="button"
                disabled={chapterIndex >= novel.chapters.length - 1}
                onClick={() => {
                  const next = novel.chapters[chapterIndex + 1];
                  if (next) setSelectedChapterId(next.id);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#152A46] disabled:opacity-40 disabled:pointer-events-none transition-colors min-h-[42px]"
              >
                <span>Suivant</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      )}

      {/* TAB 2: Fiche & Méthode */}
      {activeTab === 'fiche' && (
        <div className="space-y-10">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                Fiche de lecture officielle
              </h2>
              <p className="text-sm leading-relaxed text-[#574F46]">
                Repères exigés par le Cadre Référentiel du Ministère de l’Éducation Nationale.
              </p>
            </div>

            <dl className="lg:col-span-8 divide-y divide-[#E5DDD0] border border-[#E5DDD0] bg-white rounded-xl px-6">
              {[
                {label: 'Auteur', value: novel.fiche.auteur},
                {label: 'Date de publication', value: novel.fiche.datePublication},
                {label: 'Genre littéraire', value: novel.fiche.genre},
                {label: 'Mouvement', value: novel.fiche.mouvement},
                {label: 'Narrateur / Énonciation', value: novel.fiche.narrateur},
                {label: 'Cadre spatio-temporel', value: novel.fiche.cadreSpatioTemporel},
                {label: 'Structure', value: novel.fiche.structure},
                {label: 'Registres dominants', value: novel.fiche.registresDominants},
              ].map((row) => (
                <div key={row.label} className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs font-medium text-[#574F46]">{row.label}</dt>
                  <dd className="sm:col-span-2 text-sm leading-relaxed text-[#1C1917]">
                    {row.value}
                  </dd>
                </div>
              ))}
              <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-xs font-medium text-[#574F46]">Thèmes principaux</dt>
                <dd className="sm:col-span-2 text-sm leading-relaxed text-[#1C1917]">
                  <ul className="space-y-1">
                    {novel.fiche.themesPrincipaux.map((theme, idx) => (
                      <li key={idx}>— {theme}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-[#E5DDD0] bg-[#F3EEE6]/70 p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                  Modèle de contextualisation (2 points)
                </h2>
                <p className="mt-1 text-sm text-[#574F46]">
                  1. Identifier œuvre, auteur et genre · 2. Rappeler ce qui précède · 3. Situer l’extrait.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(novel.fiche.contextualisationTemplate, 'ctx')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E5DDD0] bg-white px-4 py-2 text-xs font-medium text-[#1E3A5F] hover:bg-[#FBF9F5] transition-colors min-h-[40px] whitespace-nowrap self-start"
              >
                {copiedId === 'ctx' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#166534]" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[16px] leading-[1.75] text-[#1C1917] max-w-3xl italic">
              « {novel.fiche.contextualisationTemplate} »
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-medium text-[#1C1917]">
              Citations clés à mémoriser
            </h2>
            <div className="divide-y divide-[#E5DDD0] border border-[#E5DDD0] bg-white rounded-xl px-6">
              {novel.quotes.map((quote) => {
                const saved = progress.bookmarkedQuotes.includes(quote.id);
                return (
                  <div key={quote.id} className="py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-3xl">
                      <p className="font-display text-lg sm:text-xl italic text-[#1C1917] leading-relaxed">
                        {quote.text}
                      </p>
                      <div className="text-xs text-[#574F46] flex flex-wrap items-center gap-x-2">
                        <span className="font-medium text-[#9A3412]">{quote.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{quote.stylisticNote}</span>
                      </div>
                      <p className="text-sm text-[#574F46]">{quote.examUse}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmarkQuote(quote.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 min-h-[38px] self-start transition-colors ${
                        saved
                          ? 'border-[#9A3412]/35 bg-[#9A3412]/10 text-[#9A3412]'
                          : 'border-[#E5DDD0] bg-[#FBF9F5] text-[#574F46] hover:text-[#1C1917]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                      <span>{saved ? 'Retenue' : 'Mémoriser'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                  Sujets de Production écrite (10 pts)
                </h2>
                <p className="mt-1 text-sm text-[#574F46]">
                  Problématiques fréquentes liées à l’œuvre avec plan argumentatif conseillé.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenWritingHub}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline underline-offset-4 whitespace-nowrap self-start sm:self-auto"
              >
                <span>Plans détaillés & barème (10 pts)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {novel.productionTopics.map((topic, idx) => (
                <article
                  key={topic.id}
                  className="bg-white border border-[#E5DDD0] rounded-xl p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="text-xs text-[#574F46] flex items-center gap-2">
                      <span className="font-mono text-[#9A3412] tabular-nums">
                        Sujet 0{idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#1E3A5F]">{topic.planType}</span>
                    </div>
                    <h3 className="text-base font-medium text-[#1C1917] leading-relaxed">
                      {topic.subject}
                    </h3>
                    <ol className="space-y-2 text-sm text-[#574F46] leading-relaxed">
                      {topic.outline.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2">
                          <span className="font-mono text-xs text-[#574F46] mt-0.5 tabular-nums">
                            {sIdx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <p className="pt-4 border-t border-[#EBE3D7] text-xs leading-relaxed text-[#574F46]">
                    <strong className="text-[#1C1917]">Piste :</strong> {topic.usefulArguments}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Personnages */}
      {activeTab === 'characters' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#574F46]">
              {filteredCharacters.length} personnage{filteredCharacters.length > 1 ? 's' : ''} · Schéma actantiel & repères d’examen
            </p>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3EEE6] rounded-lg">
              {CHAR_FILTERS.map((cat) => {
                const active = charFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCharFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[34px] ${
                      active
                        ? 'bg-white text-[#1E3A5F] shadow-xs'
                        : 'text-[#574F46] hover:text-[#1C1917]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {filteredCharacters.map((ch) => (
              <article
                key={ch.id}
                className="flex flex-col bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4"
              >
                <div>
                  <div className="text-xs text-[#574F46] flex flex-wrap items-center gap-x-2">
                    <span className="text-[#9A3412] font-medium">{ch.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ch.role}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-medium text-[#1C1917]">
                    {ch.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#1E3A5F]">{ch.actantialRole}</p>
                </div>

                <p className="text-sm leading-relaxed text-[#1C1917]">{ch.bio}</p>
                <p className="text-xs text-[#574F46]">{ch.traits.join(' · ')}</p>

                <dl className="mt-auto pt-4 border-t border-[#EBE3D7] space-y-2.5 text-sm">
                  <div>
                    <dt className="text-xs text-[#574F46]">Liens</dt>
                    <dd className="text-[#1C1917] mt-0.5 leading-relaxed">{ch.relationships}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#574F46]">Scène clé</dt>
                    <dd className="text-[#1C1917] mt-0.5 leading-relaxed">{ch.keyMoment}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#9A3412] font-medium">Conseil d’examen</dt>
                    <dd className="text-[#574F46] mt-0.5 leading-relaxed">{ch.examNote}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Quiz */}
      {activeTab === 'quiz' && (
        <QuizView
          lockedNovelId={novel.id}
          progress={progress}
          onComplete={onQuizComplete}
          onOpenGlossaryTerm={onOpenGlossaryTerm}
        />
      )}
    </div>
  );
}
