import {useEffect, useMemo, useRef, useState} from 'react';
import {Search, X} from 'lucide-react';
import {GLOSSARY_TERMS} from '../data/glossary';
import type {GlossaryCategory} from '../types';

const GLOSSARY_CATEGORIES: Array<'Toutes' | GlossaryCategory> = [
  'Toutes',
  'Examen Régional',
  'Figures de style',
  'Lexique du roman',
  'Théâtre & Tragédie',
  'Justice & Prison',
];

interface GlossaryDrawerProps {
  isOpen: boolean;
  focusedKey: string | null;
  onClose: () => void;
}

export function GlossaryDrawer({isOpen, focusedKey, onClose}: GlossaryDrawerProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Toutes' | GlossaryCategory>('Toutes');
  const focusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen && focusedKey) {
      setCategory('Toutes');
      setQuery('');
      setTimeout(() => {
        focusedRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
      }, 120);
    }
  }, [isOpen, focusedKey]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      if (category !== 'Toutes' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.definitionFr.toLowerCase().includes(q) ||
        item.english.toLowerCase().includes(q) ||
        item.arabic.includes(query.trim()) ||
        item.novelTag.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg h-full bg-[#FBF9F5] border-l border-[#E5DDD0] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E5DDD0] flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2 id="glossary-drawer-title" className="font-display text-2xl font-medium text-[#1C1917]">
              Lexique FR · AR · EN
            </h2>
            <p className="mt-1 text-xs text-[#574F46]">
              Vocabulaire littéraire, notions du Cadre Référentiel et mots des trois œuvres.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le lexique"
            className="w-10 h-10 -mr-2 -mt-1 flex items-center justify-center rounded-lg text-[#574F46] hover:bg-[#F3EEE6] hover:text-[#1C1917] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="px-6 py-4 border-b border-[#EBE3D7] space-y-3 shrink-0 bg-[#F3EEE6]/50">
          <div className="relative">
            <Search className="w-4 h-4 text-[#574F46] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher en français, arabe ou anglais…"
              aria-label="Rechercher un terme dans le lexique"
              className="w-full rounded-lg border border-[#E5DDD0] bg-white pl-10 pr-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#574F46]/60 focus:border-[#1E3A5F] focus:outline-none min-h-[44px]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {GLOSSARY_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[34px] border ${
                    active
                      ? 'bg-[#1E3A5F] border-[#1E3A5F] text-[#FBF9F5]'
                      : 'bg-white border-[#E5DDD0] text-[#574F46] hover:text-[#1C1917]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Entries List */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E5DDD0]">
          {filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="font-display text-lg text-[#1C1917]">Aucun terme trouvé</p>
              <p className="text-sm text-[#574F46]">
                Essayez un autre mot-clé ou réinitialisez la catégorie.
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const isFocused = item.key === focusedKey;
              return (
                <article
                  key={item.key}
                  ref={isFocused ? focusedRef : null}
                  className={`py-5 space-y-2.5 transition-colors rounded-lg ${
                    isFocused ? 'bg-[#9A3412]/[0.06] -mx-3 px-3' : ''
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl font-medium text-[#1E3A5F]">
                      {item.term}
                    </h3>
                    <span className="text-[11px] text-[#574F46] whitespace-nowrap shrink-0">
                      {item.category}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#1C1917]">{item.definitionFr}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1.5 text-sm">
                    <div className="rounded-lg bg-[#F3EEE6]/70 px-3.5 py-2.5">
                      <p className="text-[11px] text-[#574F46]">العربية</p>
                      <p
                        dir="rtl"
                        className="mt-0.5 font-arabic text-sm font-medium text-[#1C1917] leading-relaxed"
                      >
                        {item.arabic}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#F3EEE6]/70 px-3.5 py-2.5">
                      <p className="text-[11px] text-[#574F46]">English</p>
                      <p className="mt-0.5 text-sm font-medium text-[#1C1917] leading-relaxed">
                        {item.english}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#9A3412]">{item.novelTag}</p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
