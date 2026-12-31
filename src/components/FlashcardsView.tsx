import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  BookOpen,
  BookText,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Layers,
  RotateCcw,
  RotateCw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import {
  ALL_FLASHCARDS,
  FLASHCARD_CATEGORY_META,
  type FlashcardCategory,
  type FlashcardItem,
} from '../data/flashcards';
import {NOVEL_MAP, NOVELS} from '../data/novels';
import type {NovelId} from '../types';

type CardStatus = 'new' | 'review' | 'known';
type StatusFilter = 'all' | CardStatus;
type ViewMode = 'deck' | 'list';

interface StoredFlashcardsState {
  statuses: Record<string, CardStatus>;
  totalReviews: number;
  lastSessionDate: string | null;
  todayReviews: number;
}

const STORAGE_KEY = 'bibliobac_flashcards_v1';

function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function loadState(): StoredFlashcardsState {
  if (typeof window === 'undefined') {
    return {statuses: {}, totalReviews: 0, lastSessionDate: null, todayReviews: 0};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {statuses: {}, totalReviews: 0, lastSessionDate: null, todayReviews: 0};
    const parsed = JSON.parse(raw) as Partial<StoredFlashcardsState>;
    const today = todayKey();
    return {
      statuses: parsed.statuses && typeof parsed.statuses === 'object' ? parsed.statuses : {},
      totalReviews: typeof parsed.totalReviews === 'number' ? parsed.totalReviews : 0,
      lastSessionDate: typeof parsed.lastSessionDate === 'string' ? parsed.lastSessionDate : null,
      todayReviews:
        parsed.lastSessionDate === today && typeof parsed.todayReviews === 'number'
          ? parsed.todayReviews
          : 0,
    };
  } catch {
    return {statuses: {}, totalReviews: 0, lastSessionDate: null, todayReviews: 0};
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface FlashcardsViewProps {
  onOpenNovel: (novelId: NovelId) => void;
  onOpenGlossaryTerm: (key: string | null) => void;
}

export function FlashcardsView({onOpenNovel, onOpenGlossaryTerm}: FlashcardsViewProps) {
  const [store, setStore] = useState<StoredFlashcardsState>(loadState);
  const [categoryFilter, setCategoryFilter] = useState<'all' | FlashcardCategory>('all');
  const [novelFilter, setNovelFilter] = useState<'all' | NovelId>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('deck');
  const [deckOrder, setDeckOrder] = useState<string[]>(() => ALL_FLASHCARDS.map((c) => c.id));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionKnown, setSessionKnown] = useState(0);
  const [sessionReviewIds, setSessionReviewIds] = useState<string[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  const cardMap = useMemo(() => {
    const map = new Map<string, FlashcardItem>();
    for (const c of ALL_FLASHCARDS) map.set(c.id, c);
    return map;
  }, []);

  const getStatus = useCallback(
    (id: string): CardStatus => store.statuses[id] ?? 'new',
    [store.statuses]
  );

  // Global counts for top KPI strip
  const globalStats = useMemo(() => {
    let known = 0;
    let review = 0;
    for (const c of ALL_FLASHCARDS) {
      const st = store.statuses[c.id] ?? 'new';
      if (st === 'known') known += 1;
      else if (st === 'review') review += 1;
    }
    const fresh = ALL_FLASHCARDS.length - known - review;
    const pct = Math.round((known / ALL_FLASHCARDS.length) * 100);
    return {known, review, fresh, pct};
  }, [store.statuses]);

  const categoryCounts = useMemo(
    () => ({
      all: ALL_FLASHCARDS.length,
      personnages: ALL_FLASHCARDS.filter((c) => c.category === 'personnages').length,
      citations: ALL_FLASHCARDS.filter((c) => c.category === 'citations').length,
      figures: ALL_FLASHCARDS.filter((c) => c.category === 'figures').length,
    }),
    []
  );

  const filteredCards = useMemo(() => {
    const ordered: FlashcardItem[] = [];
    for (const id of deckOrder) {
      const card = cardMap.get(id);
      if (!card) continue;
      if (categoryFilter !== 'all' && card.category !== categoryFilter) continue;
      if (novelFilter !== 'all' && card.novelId !== novelFilter) continue;
      if (statusFilter !== 'all' && (store.statuses[card.id] ?? 'new') !== statusFilter) continue;
      ordered.push(card);
    }
    return ordered;
  }, [deckOrder, cardMap, categoryFilter, novelFilter, statusFilter, store.statuses]);

  // Keep index valid whenever filters change
  const safeIndex =
    filteredCards.length > 0 ? Math.min(currentIndex, filteredCards.length - 1) : 0;
  const activeCard = filteredCards[safeIndex] ?? null;

  const resetSessionCursor = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setSessionDone(false);
    setSessionKnown(0);
    setSessionReviewIds([]);
  }, []);

  const handleFilterCategory = (next: 'all' | FlashcardCategory) => {
    setCategoryFilter(next);
    resetSessionCursor();
  };

  const handleFilterNovel = (next: 'all' | NovelId) => {
    setNovelFilter(next);
    resetSessionCursor();
  };

  const handleFilterStatus = (next: StatusFilter) => {
    setStatusFilter(next);
    resetSessionCursor();
  };

  const handleShuffle = () => {
    setDeckOrder((prev) => shuffleArray(prev));
    resetSessionCursor();
  };

  const handlePrev = useCallback(() => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setSessionDone(false);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : filteredCards.length - 1));
  }, [filteredCards.length]);

  const handleNext = useCallback(() => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setSessionDone(false);
    setCurrentIndex((prev) => (prev < filteredCards.length - 1 ? prev + 1 : 0));
  }, [filteredCards.length]);

  const handleMark = useCallback(
    (card: FlashcardItem, status: 'review' | 'known') => {
      const today = todayKey();
      const willRemoveFromFilter = statusFilter !== 'all' && statusFilter !== status;
      const isLastCard = safeIndex >= filteredCards.length - 1;

      setStore((prev) => ({
        statuses: {...prev.statuses, [card.id]: status},
        totalReviews: prev.totalReviews + 1,
        lastSessionDate: today,
        todayReviews: prev.lastSessionDate === today ? prev.todayReviews + 1 : 1,
      }));

      if (status === 'known') {
        setSessionKnown((n) => n + 1);
        setSessionReviewIds((ids) => ids.filter((id) => id !== card.id));
      } else {
        setSessionReviewIds((ids) => (ids.includes(card.id) ? ids : [...ids, card.id]));
      }

      setIsFlipped(false);
      if (willRemoveFromFilter) {
        if (filteredCards.length <= 1) {
          setSessionDone(true);
        } else if (safeIndex >= filteredCards.length - 1) {
          setCurrentIndex(0);
        }
        return;
      }

      if (isLastCard) {
        setSessionDone(true);
      } else {
        setCurrentIndex((prev) => prev + 1);
      }
    },
    [filteredCards.length, safeIndex, statusFilter]
  );

  const handleDrillReviewCards = () => {
    setStatusFilter('review');
    resetSessionCursor();
    setViewMode('deck');
  };

  const handleResetProgress = () => {
    setStore({statuses: {}, totalReviews: 0, lastSessionDate: null, todayReviews: 0});
    setConfirmReset(false);
    setStatusFilter('all');
    resetSessionCursor();
  };

  // Keyboard shortcuts in Deck mode
  useEffect(() => {
    if (viewMode !== 'deck' || sessionDone || !activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.code === 'Space' || e.key === 'Enter') {
        if (target?.tagName === 'BUTTON') return;
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === '1') {
        e.preventDefault();
        handleMark(activeCard, 'review');
      } else if (e.key === '2') {
        e.preventDefault();
        handleMark(activeCard, 'known');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, sessionDone, activeCard, handleNext, handlePrev, handleMark]);

  const activeNovel = activeCard ? NOVEL_MAP[activeCard.novelId] : null;
  const activeMeta = activeCard ? FLASHCARD_CATEGORY_META[activeCard.category] : null;
  const activeStatus = activeCard ? getStatus(activeCard.id) : 'new';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-[#E5DDD0] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#9A3412] tracking-wide">
            Mémorisation active · 1ère Bac Maroc · {ALL_FLASHCARDS.length} cartes
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
            Flashcards de révision
          </h1>
          <p className="text-sm sm:text-[15px] text-[#574F46] leading-relaxed">
            Révisez rapidement les personnages clés, les citations incontournables et les figures de style des trois œuvres officielles. Retournez chaque carte, puis classez-la en « À revoir » ou « Maîtrisé ».
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-2 self-start lg:self-end shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('deck')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors min-h-[38px] ${
              viewMode === 'deck'
                ? 'border-[#1E3A5F] bg-[#1E3A5F] text-[#FBF9F5]'
                : 'border-[#E5DDD0] bg-white text-[#574F46] hover:bg-[#F3EEE6]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Mode carte</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors min-h-[38px] ${
              viewMode === 'list'
                ? 'border-[#1E3A5F] bg-[#1E3A5F] text-[#FBF9F5]'
                : 'border-[#E5DDD0] bg-white text-[#574F46] hover:bg-[#F3EEE6]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Liste d’étude</span>
          </button>
        </div>
      </div>

      {/* Mastery KPI Strip */}
      <section
        aria-label="Progression des flashcards"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-[#E5DDD0] rounded-xl p-4 sm:p-5">
          <p className="text-xs text-[#574F46]">Maîtrisées</p>
          <p className="mt-1 font-mono text-2xl font-medium text-[#166534] tabular-nums">
            {globalStats.known}
            <span className="text-xs font-normal text-[#574F46]"> / {ALL_FLASHCARDS.length}</span>
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-[#F3EEE6] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#166534] transition-all duration-300"
              style={{width: `${globalStats.pct}%`}}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleFilterStatus(statusFilter === 'review' ? 'all' : 'review')}
          className={`text-left rounded-xl border p-4 sm:p-5 transition-colors ${
            statusFilter === 'review'
              ? 'border-[#9A3412] bg-[#9A3412]/[0.04]'
              : 'border-[#E5DDD0] bg-white hover:border-[#9A3412]/40'
          }`}
        >
          <p className="text-xs text-[#574F46]">À revoir</p>
          <p className="mt-1 font-mono text-2xl font-medium text-[#9A3412] tabular-nums">
            {globalStats.review}
          </p>
          <p className="mt-1 text-[11px] text-[#9A3412] font-medium">
            {statusFilter === 'review' ? 'Filtre actif' : 'Cliquer pour réviser'}
          </p>
        </button>

        <div className="bg-white border border-[#E5DDD0] rounded-xl p-4 sm:p-5">
          <p className="text-xs text-[#574F46]">Non vues</p>
          <p className="mt-1 font-mono text-2xl font-medium text-[#1E3A5F] tabular-nums">
            {globalStats.fresh}
          </p>
          <p className="mt-1 text-[11px] text-[#574F46]">À découvrir</p>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-xl p-4 sm:p-5">
          <p className="text-xs text-[#574F46]">Révisions du jour</p>
          <p className="mt-1 font-mono text-2xl font-medium text-[#1C1917] tabular-nums">
            {store.todayReviews}
          </p>
          <p className="mt-1 text-[11px] text-[#574F46] tabular-nums">
            {store.totalReviews} au total
          </p>
        </div>
      </section>

      {/* Filters Toolbar */}
      <section aria-label="Filtrer les flashcards" className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                {id: 'all', label: `Toutes (${categoryCounts.all})`},
                {id: 'personnages', label: `Personnages (${categoryCounts.personnages})`},
                {id: 'citations', label: `Citations (${categoryCounts.citations})`},
                {id: 'figures', label: `Figures de style (${categoryCounts.figures})`},
              ] as const
            ).map((item) => {
              const active = categoryFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleFilterCategory(item.id)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors min-h-[36px] ${
                    active
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-[#FBF9F5]'
                      : 'border-[#E5DDD0] bg-white text-[#574F46] hover:bg-[#F3EEE6] hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Deck Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3 py-2 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] min-h-[36px]"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Mélanger</span>
            </button>

            {confirmReset ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#9A3412]/30 bg-[#9A3412]/8 px-2.5 py-1.5">
                <span className="text-[11px] font-medium text-[#9A3412]">Réinitialiser ?</span>
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="rounded px-2 py-1 text-[11px] font-medium bg-[#9A3412] text-white hover:bg-[#7C2D12]"
                >
                  Oui
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded px-2 py-1 text-[11px] font-medium text-[#574F46] hover:bg-white"
                >
                  Non
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3 py-2 text-xs font-medium text-[#574F46] hover:text-[#9A3412] hover:bg-[#F3EEE6] min-h-[36px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser</span>
              </button>
            )}
          </div>
        </div>

        {/* Novels & Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleFilterNovel('all')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[32px] ${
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
                  onClick={() => handleFilterNovel(n.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[32px] ${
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

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {id: 'all', label: 'Tous statuts'},
                {id: 'review', label: 'À revoir'},
                {id: 'new', label: 'Non vues'},
                {id: 'known', label: 'Maîtrisées'},
              ] as const
            ).map((opt) => {
              const active = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleFilterStatus(opt.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors min-h-[30px] ${
                    active
                      ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                      : 'border-[#E5DDD0] bg-[#FBF9F5] text-[#574F46] hover:bg-[#F3EEE6]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Empty Filter State */}
      {filteredCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D6CCC0] bg-[#F3EEE6]/40 p-10 text-center space-y-3">
          <p className="font-display text-xl font-medium text-[#1C1917]">
            Aucune carte pour cette sélection
          </p>
          <p className="text-sm text-[#574F46]">
            {statusFilter === 'review'
              ? 'Bravo, vous n’avez actuellement aucune carte marquée « À revoir » dans ce filtre.'
              : 'Élargissez vos filtres pour reprendre la révision.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setNovelFilter('all');
              setStatusFilter('all');
              resetSessionCursor();
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46]"
          >
            Afficher toutes les cartes
          </button>
        </div>
      ) : viewMode === 'deck' ? (
        /* ---------- INTERACTIVE DECK MODE ---------- */
        sessionDone ? (
          <section className="max-w-2xl mx-auto rounded-2xl border border-[#E5DDD0] bg-white p-8 sm:p-10 text-center space-y-5">
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#166534]/10 text-[#166534] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#166534]">Série terminée</p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917]">
                Session de révision complétée
              </h2>
              <p className="text-sm text-[#574F46] leading-relaxed max-w-md mx-auto">
                Vous avez parcouru ce paquet. Reprenez les cartes marquées « À revoir » pour ancrer durablement chaque notion avant l’Examen Régional.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto pt-1">
              <div className="rounded-xl border border-[#EBE3D7] bg-[#FBF9F5] p-3.5">
                <p className="text-[11px] text-[#574F46]">Maîtrisées</p>
                <p className="mt-1 font-mono text-xl font-medium text-[#166534] tabular-nums">
                  {sessionKnown}
                </p>
              </div>
              <div className="rounded-xl border border-[#EBE3D7] bg-[#FBF9F5] p-3.5">
                <p className="text-[11px] text-[#574F46]">À revoir</p>
                <p className="mt-1 font-mono text-xl font-medium text-[#9A3412] tabular-nums">
                  {sessionReviewIds.length}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {globalStats.review > 0 && (
                <button
                  type="button"
                  onClick={handleDrillReviewCards}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] min-h-[42px]"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Réviser les {globalStats.review} à revoir</span>
                </button>
              )}
              <button
                type="button"
                onClick={resetSessionCursor}
                className="inline-flex items-center gap-2 rounded-lg border border-[#1E3A5F]/25 bg-[#FBF9F5] px-5 py-2.5 text-sm font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] min-h-[42px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Recommencer la série</span>
              </button>
            </div>
          </section>
        ) : activeCard && activeNovel && activeMeta ? (
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Progress Row */}
            <div className="flex items-center justify-between gap-4 text-xs text-[#574F46]">
              <span className="font-mono font-medium text-[#1E3A5F] tabular-nums">
                Carte {safeIndex + 1} / {filteredCards.length}
              </span>
              <span className="hidden sm:inline">
                Raccourcis : Espace (retourner) · ← / → · 1 (À revoir) · 2 (Maîtrisé)
              </span>
              <span
                className={`font-medium ${
                  activeStatus === 'known'
                    ? 'text-[#166534]'
                    : activeStatus === 'review'
                      ? 'text-[#9A3412]'
                      : 'text-[#574F46]'
                }`}
              >
                {activeStatus === 'known'
                  ? 'Maîtrisée'
                  : activeStatus === 'review'
                    ? 'À revoir'
                    : 'Nouvelle'}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[#EBE3D7] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1E3A5F] transition-all duration-300"
                style={{width: `${Math.round(((safeIndex + 1) / filteredCards.length) * 100)}%`}}
              />
            </div>

            {/* 3D Flip Card (grid-stacked so height matches taller side cleanly) */}
            <div className="flashcard-scene">
              <div className={`flashcard-inner grid ${isFlipped ? 'is-flipped' : ''}`}>
                {/* FRONT FACE */}
                <button
                  type="button"
                  onClick={() => setIsFlipped(true)}
                  aria-label="Retourner la carte pour voir la réponse"
                  style={{gridArea: '1 / 1'}}
                  className={`flashcard-face text-left w-full rounded-2xl border border-[#E5DDD0] bg-white p-6 sm:p-10 shadow-[0_6px_24px_rgba(28,25,23,0.06)] flex flex-col justify-between min-h-[310px] sm:min-h-[340px] hover:border-[#1E3A5F]/40 transition-colors ${
                    isFlipped ? 'pointer-events-none' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F3EEE6]">
                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-medium ${activeMeta.badgeClass}`}
                    >
                      {activeMeta.shortLabel}
                    </span>
                    <span className="text-xs text-[#574F46]">{activeCard.tag}</span>
                  </div>

                  <div className="py-6 sm:py-8 space-y-3 text-center max-w-xl mx-auto">
                    <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#9A3412]">
                      {activeCard.frontPrompt}
                    </p>
                    <h2
                      className={`font-display font-medium text-[#1C1917] leading-snug ${
                        activeCard.category === 'personnages'
                          ? 'text-2xl sm:text-4xl'
                          : 'text-xl sm:text-2xl'
                      }`}
                    >
                      {activeCard.frontMain}
                    </h2>
                    {activeCard.frontSub && (
                      <p className="text-sm text-[#574F46] leading-relaxed">
                        {activeCard.frontSub}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#F3EEE6] flex items-center justify-center gap-2 text-xs font-medium text-[#1E3A5F]">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Cliquer pour afficher la réponse</span>
                  </div>
                </button>

                {/* BACK FACE */}
                <div
                  style={{gridArea: '1 / 1'}}
                  className={`flashcard-face flashcard-face-back w-full rounded-2xl border border-[#1E3A5F]/25 bg-[#FBF9F5] p-6 sm:p-9 shadow-[0_6px_24px_rgba(30,58,95,0.08)] flex flex-col justify-between min-h-[310px] sm:min-h-[340px] ${
                    !isFlipped ? 'pointer-events-none' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5DDD0]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-medium ${activeMeta.badgeClass}`}
                      >
                        Réponse · {activeMeta.shortLabel}
                      </span>
                      <span className="text-xs text-[#574F46]">{activeNovel.shortTitle}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsFlipped(false)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#574F46] hover:text-[#1E3A5F]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Recto</span>
                    </button>
                  </div>

                  <div className="py-5 space-y-4">
                    <div className="space-y-1">
                      <h3 className="font-display text-2xl font-medium text-[#1E3A5F] leading-snug">
                        {activeCard.backTitle}
                      </h3>
                      {activeCard.backSubtitle && (
                        <p className="text-sm text-[#574F46] leading-relaxed">
                          {activeCard.backSubtitle}
                        </p>
                      )}
                    </div>

                    {(activeCard.arabic || activeCard.english) && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2 text-xs">
                        {activeCard.arabic && (
                          <span className="font-arabic text-[#1C1917]" dir="rtl">
                            {activeCard.arabic}
                          </span>
                        )}
                        {activeCard.arabic && activeCard.english && (
                          <span className="text-[#D6CCC0]" aria-hidden="true">
                            ·
                          </span>
                        )}
                        {activeCard.english && (
                          <span className="text-[#574F46] italic">{activeCard.english}</span>
                        )}
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {activeCard.backDetails.map((d) => (
                        <div
                          key={d.label}
                          className="rounded-lg border border-[#EBE3D7] bg-white px-3.5 py-2.5"
                        >
                          <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#9A3412]">
                            {d.label}
                          </p>
                          <p className="mt-1 text-sm text-[#1C1917] leading-relaxed">{d.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E5DDD0] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onOpenNovel(activeCard.novelId)}
                      className="inline-flex items-center gap-1.5 text-[#1E3A5F] font-medium hover:underline underline-offset-4"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Voir le module {activeNovel.shortTitle}</span>
                    </button>
                    {activeCard.glossaryKey && (
                      <button
                        type="button"
                        onClick={() => onOpenGlossaryTerm(activeCard.glossaryKey ?? null)}
                        className="inline-flex items-center gap-1.5 text-[#9A3412] font-medium hover:underline underline-offset-4"
                      >
                        <BookText className="w-3.5 h-3.5" />
                        <span>Fiche lexique FR·AR·EN</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 justify-between sm:justify-start">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] min-h-[44px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Précédente</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] min-h-[44px]"
                >
                  <span>Suivante</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
                <button
                  type="button"
                  onClick={() => handleMark(activeCard, 'review')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#9A3412]/35 bg-[#9A3412]/8 px-5 py-2.5 text-sm font-medium text-[#9A3412] hover:bg-[#9A3412] hover:text-white transition-colors min-h-[44px]"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>À revoir</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleMark(activeCard, 'known')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#166534] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#14532D] transition-colors min-h-[44px]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Maîtrisé</span>
                </button>
              </div>
            </div>
          </div>
        ) : null
      ) : (
        /* ---------- COMPACT STUDY SHEET MODE ---------- */
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {filteredCards.map((card, idx) => {
            const meta = FLASHCARD_CATEGORY_META[card.category];
            const st = getStatus(card.id);
            return (
              <article
                key={card.id}
                className="flex flex-col rounded-xl border border-[#E5DDD0] bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                  >
                    {meta.shortLabel} · {NOVEL_MAP[card.novelId].shortTitle}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      st === 'known'
                        ? 'text-[#166534]'
                        : st === 'review'
                          ? 'text-[#9A3412]'
                          : 'text-[#574F46]'
                    }`}
                  >
                    {st === 'known' ? 'Maîtrisée' : st === 'review' ? 'À revoir' : 'Non vue'}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-display text-lg font-medium text-[#1C1917] leading-snug">
                    {card.frontMain}
                  </h3>
                  <p className="text-xs font-medium text-[#1E3A5F]">{card.backTitle}</p>
                  {card.backSubtitle && (
                    <p className="text-xs text-[#574F46] leading-relaxed">{card.backSubtitle}</p>
                  )}
                </div>

                {(card.arabic || card.english) && (
                  <p className="text-xs text-[#574F46]">
                    {card.arabic && (
                      <span className="font-arabic text-[#1C1917]" dir="rtl">
                        {card.arabic}
                      </span>
                    )}
                    {card.arabic && card.english ? ' · ' : ''}
                    {card.english && <span className="italic">{card.english}</span>}
                  </p>
                )}

                <div className="mt-auto pt-3 border-t border-[#F3EEE6] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setIsFlipped(false);
                      setSessionDone(false);
                      setViewMode('deck');
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    className="text-xs font-medium text-[#1E3A5F] hover:underline underline-offset-4"
                  >
                    Ouvrir en carte
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setStore((prev) => ({
                          ...prev,
                          statuses: {...prev.statuses, [card.id]: 'review'},
                        }))
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        st === 'review'
                          ? 'border-[#9A3412] bg-[#9A3412] text-white'
                          : 'border-[#E5DDD0] text-[#9A3412] hover:bg-[#9A3412]/8'
                      }`}
                    >
                      À revoir
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setStore((prev) => ({
                          ...prev,
                          statuses: {...prev.statuses, [card.id]: 'known'},
                        }))
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        st === 'known'
                          ? 'border-[#166534] bg-[#166534] text-white'
                          : 'border-[#E5DDD0] text-[#166534] hover:bg-[#166534]/8'
                      }`}
                    >
                      Maîtrisé
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
