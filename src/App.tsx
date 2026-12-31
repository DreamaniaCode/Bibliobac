import {useCallback, useEffect, useRef, useState} from 'react';
import {
  BarChart3,
  BookOpen,
  BookText,
  ChevronRight,
  ClipboardCheck,
  FileDown,
  GraduationCap,
  Headphones,
  Layers,
  LayoutDashboard,
  Library,
  Menu,
  PenTool,
  X,
} from 'lucide-react';
import {useAuth} from './contexts/AuthContext';
import {NOVEL_MAP, NOVELS} from './data/novels';
import {useAudioNarrator} from './hooks/useAudioNarrator';
import {useProgressStore} from './hooks/useProgressStore';
import {loadCloudProgress, saveCloudProgress, saveCloudQuizAttempt} from './lib/cloudSync';
import type {AppView, AudioTrack, Novel, NovelId, NovelTab, QuizCategory} from './types';
import {AccountMenu} from './components/AccountMenu';
import {AudioLibraryView} from './components/AudioLibraryView';
import {AudioPlayerBar} from './components/AudioPlayerBar';
import {BrandLogo} from './components/BrandLogo';
import {ExamsView} from './components/ExamsView';
import {ExportsView} from './components/ExportsView';
import {FlashcardsView} from './components/FlashcardsView';
import {GlossaryDrawer} from './components/GlossaryDrawer';
import {LibraryView} from './components/LibraryView';
import {NovelView} from './components/NovelView';
import {OfflineBanner} from './components/OfflineBanner';
import {ProductionEcriteView} from './components/ProductionEcriteView';
import {ProgressView} from './components/ProgressView';
import {PWAInstallButton} from './components/PWAInstallButton';
import {QuizView} from './components/QuizView';

const VIEW_LABELS: Record<AppView, string> = {
  library: 'Tableau de bord',
  catalog: 'Catalogue des œuvres',
  novel: 'Module de cours',
  audio: 'Studio Audio',
  quiz: 'Quiz Régional',
  flashcards: 'Flashcards',
  writing: 'Production écrite',
  exams: 'Examens régionaux',
  exports: 'Exports PDF & Word',
  progress: 'Mon bilan',
};

export default function App() {
  const {user, authReady} = useAuth();
  const {
    progress,
    streak,
    toggleChapterRead,
    markAudioListened,
    toggleBookmarkQuote,
    recordQuizAttempt,
    mergeCloudProgress,
    setLastVisited,
    setSpeechSettings,
    resetProgress,
  } = useProgressStore();

  const syncedUidRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  // Pull cloud progress once per authenticated session
  useEffect(() => {
    if (!authReady || !user) {
      syncedUidRef.current = null;
      return;
    }
    if (syncedUidRef.current === user.uid) return;
    let cancelled = false;
    void loadCloudProgress(user.uid)
      .then((cloud) => {
        if (cancelled) return;
        if (cloud) {
          mergeCloudProgress(cloud);
        }
        syncedUidRef.current = user.uid;
      })
      .catch(() => {
        if (!cancelled) {
          syncedUidRef.current = user.uid;
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user, mergeCloudProgress]);

  // Debounced cloud backup of student progress
  useEffect(() => {
    if (!authReady || !user || syncedUidRef.current !== user.uid) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      void saveCloudProgress(user.uid, progress).catch(() => {});
    }, 1800);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [authReady, user, progress]);

  const handleQuizComplete = useCallback(
    (payload: {
      novelId: NovelId | 'mixed';
      category: QuizCategory | 'Toutes';
      score: number;
      total: number;
      missedIds: string[];
    }) => {
      const id = recordQuizAttempt(payload);
      if (user) {
        void saveCloudQuizAttempt(user.uid, {
          id,
          novelId: payload.novelId,
          category: payload.category,
          score: payload.score,
          total: payload.total,
        }).catch(() => {});
      }
    },
    [recordQuizAttempt, user]
  );

  const [view, setView] = useState<AppView>('library');
  const [selectedNovelId, setSelectedNovelId] = useState<NovelId>('boite-merveilles');
  const [novelTab, setNovelTab] = useState<NovelTab>('chapters');
  const [initialChapterId, setInitialChapterId] = useState<string | undefined>(undefined);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [glossaryKey, setGlossaryKey] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleTrackComplete = useCallback(
    (track: AudioTrack) => {
      markAudioListened(track.novelId, track.chapterId ?? track.id);
    },
    [markAudioListened]
  );

  const audio = useAudioNarrator({
    initialRate: progress.speechRate,
    initialStudioVoice: progress.studioVoice,
    onSettingsChange: setSpeechSettings,
    onTrackComplete: handleTrackComplete,
  });

  const navigate = useCallback((nextView: AppView) => {
    setView(nextView);
    setMobileMenuOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const openNovel = useCallback(
    (novelId: NovelId, tab: NovelTab = 'chapters', chapterId?: string) => {
      setSelectedNovelId(novelId);
      setNovelTab(tab);
      setInitialChapterId(chapterId);
      setView('novel');
      setMobileMenuOpen(false);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    []
  );

  const startFullAudio = useCallback(
    (novel: Novel) => {
      if (audio.activeTrack?.id === `full-${novel.id}`) {
        audio.togglePlayPause();
        return;
      }
      audio.playTrack({
        id: `full-${novel.id}`,
        novelId: novel.id,
        title: `Résumé complet · ${novel.title}`,
        subtitle: `${novel.author} (${novel.year})`,
        script: novel.fullAudioScript,
      });
    },
    [audio]
  );

  const openGlossary = useCallback((key: string | null = null) => {
    setGlossaryKey(key);
    setGlossaryOpen(true);
    setMobileMenuOpen(false);
  }, []);

  const handleChapterVisited = useCallback(
    (chapterId: string) => {
      setLastVisited(selectedNovelId, chapterId);
    },
    [selectedNovelId, setLastVisited]
  );

  const hasMiniPlayer = Boolean(audio.activeTrack);
  const activeNovel = NOVEL_MAP[selectedNovelId];

  const navItems: Array<{id: AppView | 'glossary'; label: string; icon: typeof LayoutDashboard}> = [
    {id: 'library', label: 'Tableau de bord', icon: LayoutDashboard},
    {id: 'catalog', label: 'Mes œuvres', icon: Library},
    {id: 'exams', label: 'Examens régionaux', icon: GraduationCap},
    {id: 'writing', label: 'Production écrite', icon: PenTool},
    {id: 'audio', label: 'Studio Audio', icon: Headphones},
    {id: 'quiz', label: 'Quiz Régional', icon: ClipboardCheck},
    {id: 'flashcards', label: 'Flashcards', icon: Layers},
    {id: 'glossary', label: 'Lexique FR·AR·EN', icon: BookText},
    {id: 'exports', label: 'Exports PDF / Word', icon: FileDown},
    {id: 'progress', label: 'Mon bilan', icon: BarChart3},
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#F5F0E8] text-[#1C1917]">
      {/* Brand Logo */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E2D9CB] shrink-0">
        <BrandLogo showSubtitle onClick={() => navigate('library')} />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Fermer le menu"
          className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-[#574F46] hover:bg-[#EBE3D7]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <nav aria-label="Menu LMS" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.id === 'glossary'
                ? glossaryOpen
                : item.id === 'catalog'
                  ? view === 'catalog' || view === 'novel'
                  : view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'glossary') openGlossary(null);
                  else navigate(item.id);
                }}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors min-h-[42px] ${
                  active
                    ? 'bg-white text-[#1E3A5F] border border-[#E2D9CB] shadow-[0_1px_2px_rgba(28,25,23,0.04)]'
                    : 'text-[#574F46] border border-transparent hover:bg-[#EBE3D7]/60 hover:text-[#1C1917]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#9A3412]' : 'text-[#574F46]'}`}
                  strokeWidth={active ? 2.1 : 1.7}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Course Modules Quick Tree */}
        <div className="pt-4 border-t border-[#E2D9CB] space-y-2.5 px-1">
          <p className="px-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[#574F46]">
            Programme 1ère Bac
          </p>
          <div className="space-y-1.5">
            {NOVELS.map((novel) => {
              const read = progress.readChapters[novel.id].length;
              const total = novel.chapters.length;
              const pct = Math.round((read / total) * 100);
              const isCurrent = view === 'novel' && selectedNovelId === novel.id;

              return (
                <button
                  key={novel.id}
                  type="button"
                  onClick={() => openNovel(novel.id, 'chapters')}
                  className={`w-full text-left rounded-lg px-2.5 py-2 transition-colors ${
                    isCurrent ? 'bg-white/80' : 'hover:bg-[#EBE3D7]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`truncate font-medium ${
                        isCurrent ? 'text-[#1E3A5F]' : 'text-[#1C1917]'
                      }`}
                    >
                      {novel.shortTitle}
                    </span>
                    <span className="font-mono text-[10px] text-[#574F46] tabular-nums shrink-0">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 w-full rounded-full bg-[#E2D9CB] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct === 100 ? '#166534' : '#9A3412',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Account, Academic Badge & Install */}
      <div className="p-4 border-t border-[#E2D9CB] space-y-3 shrink-0">
        <AccountMenu />
        <div className="text-[11px] leading-relaxed text-[#574F46]">
          <p className="font-medium text-[#1E3A5F]">Cadre Référentiel Maroc</p>
          <p>Étude de texte (10) · Écrit (10)</p>
        </div>
        <PWAInstallButton variant="header" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FBF9F5] text-[#1C1917]">
      {/* Fixed Left Academic Sidebar (Desktop) */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 border-r border-[#E2D9CB] z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#1C1917]/40 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] h-full border-r border-[#E2D9CB] shadow-2xl">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Clean Contextual Top Bar */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 border-b border-[#E5DDD0] bg-[#FBF9F5]/95 backdrop-blur-md">
          <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            {/* Left: Mobile menu + logo OR Desktop Breadcrumb */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Ouvrir le menu"
                className="lg:hidden w-9 h-9 -ml-1 flex items-center justify-center rounded-lg text-[#1E3A5F] hover:bg-[#F3EEE6]"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="lg:hidden">
                <BrandLogo compact onClick={() => navigate('library')} />
              </div>

              <nav
                aria-label="Fil d’Ariane"
                className="hidden lg:flex items-center gap-1.5 text-sm min-w-0"
              >
                <button
                  type="button"
                  onClick={() => navigate('library')}
                  className="text-[#574F46] hover:text-[#1E3A5F] whitespace-nowrap"
                >
                  BiblioBac
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-[#574F46]/60 shrink-0" />
                {view === 'novel' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate('catalog')}
                      className="text-[#574F46] hover:text-[#1E3A5F] whitespace-nowrap"
                    >
                      Mes œuvres
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-[#574F46]/60 shrink-0" />
                    <span className="font-medium text-[#1E3A5F] truncate">
                      {activeNovel.title}
                    </span>
                  </>
                ) : (
                  <span className="font-medium text-[#1E3A5F] truncate">
                    {VIEW_LABELS[view]}
                  </span>
                )}
              </nav>
            </div>

            {/* Right: 1–2 concise contextual actions */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="lg:hidden">
                <PWAInstallButton variant="topbar" />
              </div>

              <button
                type="button"
                onClick={() => openGlossary(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3 py-2 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] transition-colors whitespace-nowrap min-h-[36px]"
              >
                <BookText className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lexique</span>
                <span className="sm:hidden">AR/EN</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('exports')}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] transition-colors whitespace-nowrap min-h-[36px]"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Exports PDF / Word</span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main
          className={`flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 ${
            hasMiniPlayer ? 'pb-44 lg:pb-28' : 'pb-24 lg:pb-14'
          }`}
        >
          {(view === 'library' || view === 'catalog') && (
            <LibraryView
              progress={progress}
              streak={streak}
              catalogOnly={view === 'catalog'}
              onOpenNovel={openNovel}
              onStartFullAudio={startFullAudio}
              onOpenQuizHub={() => navigate('quiz')}
              onOpenGlossary={() => openGlossary(null)}
              onOpenExports={() => navigate('exports')}
              onOpenAudioHub={() => navigate('audio')}
              onOpenWritingHub={() => navigate('writing')}
              onOpenExamsHub={() => navigate('exams')}
              onOpenFlashcardsHub={() => navigate('flashcards')}
            />
          )}

          {view === 'novel' && (
            <NovelView
              novel={activeNovel}
              activeTab={novelTab}
              initialChapterId={initialChapterId}
              progress={progress}
              activeTrack={audio.activeTrack}
              isPlaying={audio.isPlaying}
              isLoadingAudio={audio.isLoading}
              downloadingAudioId={audio.downloadingId}
              isTrackCached={audio.isTrackCached}
              onTabChange={setNovelTab}
              onBack={() => navigate('catalog')}
              onToggleChapterRead={(chapterId) => toggleChapterRead(selectedNovelId, chapterId)}
              onToggleBookmarkQuote={toggleBookmarkQuote}
              onPlayTrack={audio.playTrack}
              onTogglePlayPause={audio.togglePlayPause}
              onCacheOffline={audio.cacheTrackOffline}
              onOpenGlossaryTerm={openGlossary}
              onChapterVisited={handleChapterVisited}
              onQuizComplete={handleQuizComplete}
              onOpenWritingHub={() => navigate('writing')}
            />
          )}

          {view === 'audio' && (
            <AudioLibraryView
              progress={progress}
              activeTrack={audio.activeTrack}
              isPlaying={audio.isPlaying}
              isLoading={audio.isLoading}
              studioVoice={audio.studioVoice}
              cachedBytes={audio.cachedBytes}
              downloadingId={audio.downloadingId}
              isTrackCached={audio.isTrackCached}
              onVoiceChange={audio.setStudioVoice}
              onPlayTrack={audio.playTrack}
              onTogglePlayPause={audio.togglePlayPause}
              onCacheOffline={audio.cacheTrackOffline}
              onDownloadWav={audio.downloadTrackWav}
              onClearCache={audio.clearAudioCache}
            />
          )}

          {view === 'quiz' && (
            <QuizView
              progress={progress}
              onComplete={handleQuizComplete}
              onOpenGlossaryTerm={openGlossary}
            />
          )}

          {view === 'flashcards' && (
            <FlashcardsView
              onOpenNovel={(novelId) => openNovel(novelId, 'chapters')}
              onOpenGlossaryTerm={openGlossary}
            />
          )}

          {view === 'writing' && (
            <ProductionEcriteView
              onOpenNovel={(novelId) => openNovel(novelId, 'chapters')}
            />
          )}

          {view === 'exams' && (
            <ExamsView
              onOpenNovel={(novelId) => openNovel(novelId, 'chapters')}
            />
          )}

          {view === 'exports' && <ExportsView progress={progress} streak={streak} />}

          {view === 'progress' && (
            <ProgressView
              progress={progress}
              streak={streak}
              onOpenNovel={openNovel}
              onRemoveBookmark={toggleBookmarkQuote}
              onResetAll={resetProgress}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="hidden lg:block border-t border-[#E5DDD0] bg-[#F3EEE6]/40">
          <div className="max-w-6xl mx-auto px-8 py-5 flex items-center justify-between gap-4 text-xs text-[#574F46]">
            <p>BiblioBac · Plateforme LMS 1ère Bac Maroc (Cadre Référentiel officiel)</p>
            <p>La Boîte à Merveilles · Antigone · Le Dernier Jour d’un Condamné</p>
          </div>
        </footer>
      </div>

      {/* Mobile Fixed Bottom Tab Bar (56px height) */}
      <nav
        aria-label="Navigation mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 border-t border-[#E5DDD0] bg-[#FBF9F5]/96 backdrop-blur-md grid grid-cols-4"
      >
        {(
          [
            {id: 'library', label: 'Cours', icon: BookOpen, active: view === 'library' || view === 'catalog' || view === 'novel'},
            {id: 'audio', label: 'Audio', icon: Headphones, active: view === 'audio'},
            {id: 'quiz', label: 'Quiz', icon: ClipboardCheck, active: view === 'quiz'},
            {id: 'progress', label: 'Suivi', icon: BarChart3, active: view === 'progress'},
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                item.active ? 'text-[#9A3412]' : 'text-[#574F46]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={item.active ? 2.2 : 1.7} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Persistent Studio Audio Bar */}
      <AudioPlayerBar
        activeTrack={audio.activeTrack}
        isLoading={audio.isLoading}
        isPlaying={audio.isPlaying}
        currentTime={audio.currentTime}
        duration={audio.duration}
        rate={audio.rate}
        studioVoice={audio.studioVoice}
        sourceMode={audio.sourceMode}
        errorMsg={audio.errorMsg}
        downloadingId={audio.downloadingId}
        onTogglePlayPause={audio.togglePlayPause}
        onSeek={audio.seek}
        onSkipSeconds={audio.skipSeconds}
        onRateChange={audio.setRate}
        onVoiceChange={audio.setStudioVoice}
        onDownloadWav={audio.downloadTrackWav}
        onBrowserFallback={audio.playBrowserFallback}
        onClose={audio.stop}
      />

      {/* Bilingual Glossary Drawer */}
      <GlossaryDrawer
        isOpen={glossaryOpen}
        focusedKey={glossaryKey}
        onClose={() => setGlossaryOpen(false)}
      />

      {/* Offline Status Banner */}
      <OfflineBanner />
    </div>
  );
}
