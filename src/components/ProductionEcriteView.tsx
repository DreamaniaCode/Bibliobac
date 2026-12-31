import {useEffect, useMemo, useState} from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileDown,
  FileText,
  RotateCcw,
} from 'lucide-react';
import {NOVEL_MAP, NOVELS} from '../data/novels';
import {
  CONNECTORS_BANK,
  OFFICIAL_RUBRIC,
  OPINION_VERBS,
  SAMPLE_TOPICS_BY_TYPE,
  SELF_CHECK_ITEMS,
  WRITING_PLANS,
  type WritingFormatId,
} from '../data/productionEcrite';
import {exportWritingGuidePDF, exportWritingGuideWord} from '../lib/exporters';
import type {NovelId} from '../types';

type WritingTab = 'plans' | 'topics' | 'connectors' | 'rubric';

const CHECKLIST_STORAGE_KEY = 'bibliobac_writing_checklist_v1';

interface ProductionEcriteViewProps {
  onOpenNovel: (novelId: NovelId) => void;
}

export function ProductionEcriteView({onOpenNovel}: ProductionEcriteViewProps) {
  const [activeTab, setActiveTab] = useState<WritingTab>('plans');
  const [selectedFormat, setSelectedFormat] = useState<WritingFormatId>('dissertation');
  const [selectedVariantByFormat, setSelectedVariantByFormat] = useState<Record<WritingFormatId, string>>({
    dissertation: 'dialectique',
    argumentatif: 'simple-progressif',
    plaidoyer: 'plaidoyer-classique',
  });

  const [topicFormatFilter, setTopicFormatFilter] = useState<'all' | WritingFormatId>('all');
  const [topicNovelFilter, setTopicNovelFilter] = useState<'all' | NovelId>('all');
  const [expandedTopicId, setExpandedTopicId] = useState<string>(SAMPLE_TOPICS_BY_TYPE[0].id);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busyExport, setBusyExport] = useState<string | null>(null);

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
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

  const currentPlan = WRITING_PLANS.find((p) => p.id === selectedFormat) ?? WRITING_PLANS[0];
  const currentVariant =
    currentPlan.variants.find((v) => v.id === selectedVariantByFormat[currentPlan.id]) ??
    currentPlan.variants[0];

  const filteredTopics = useMemo(() => {
    return SAMPLE_TOPICS_BY_TYPE.filter((t) => {
      if (topicFormatFilter !== 'all' && t.format !== topicFormatFilter) return false;
      if (topicNovelFilter !== 'all' && t.novelId !== topicNovelFilter) return false;
      return true;
    });
  }, [topicFormatFilter, topicNovelFilter]);

  const discourseScore = SELF_CHECK_ITEMS.filter(
    (i) => i.domain === 'discours' && checkedIds.includes(i.id)
  ).reduce((acc, i) => acc + i.points, 0);

  const languageScore = SELF_CHECK_ITEMS.filter(
    (i) => i.domain === 'langue' && checkedIds.includes(i.id)
  ).reduce((acc, i) => acc + i.points, 0);

  const totalScore = discourseScore + languageScore;

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const tabs: Array<{id: WritingTab; label: string}> = [
    {id: 'plans', label: 'Plans détaillés'},
    {id: 'topics', label: 'Sujets & Plans types'},
    {id: 'connectors', label: 'Connecteurs & Lexique'},
    {id: 'rubric', label: 'Barème & Auto-évaluation'},
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="pb-6 border-b border-[#E5DDD0] flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-medium text-[#9A3412] tracking-wide">
            Domaine II · Examen Régional 1ère Bac Maroc · 10 points sur 20
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917] leading-tight">
            Production Écrite
          </h1>
          <p className="text-sm sm:text-[15px] text-[#574F46] leading-relaxed">
            Plans détaillés pas à pas de la dissertation, du texte argumentatif et du plaidoyer, construits selon la grille officielle du Cadre Référentiel (5 pts Discours · 5 pts Langue).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={busyExport === 'all-pdf'}
            onClick={() =>
              void runExport('all-pdf', 'guide-production-ecrite.pdf', () =>
                exportWritingGuidePDF()
              )
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] disabled:opacity-50 transition-colors min-h-[40px] whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Guide complet PDF</span>
          </button>

          <button
            type="button"
            disabled={busyExport === 'all-doc'}
            onClick={() =>
              void runExport('all-doc', 'guide-production-ecrite.docx', () =>
                exportWritingGuideWord()
              )
            }
            className="inline-flex items-center gap-2 rounded-lg border border-[#E5DDD0] bg-white px-4 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] disabled:opacity-50 transition-colors min-h-[40px] whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Word (.docx)</span>
          </button>
        </div>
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

      {/* Official Score Split Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5DDD0] rounded-xl p-4 sm:p-5">
          <p className="font-mono text-xs font-medium text-[#9A3412] tabular-nums">5 / 10 points</p>
          <h2 className="mt-1 font-display text-lg font-medium text-[#1C1917]">Discours & Méthode</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#574F46]">
            Conformité à la consigne (2) · Cohérence argumentative (2) · Structure du texte (1)
          </p>
        </div>
        <div className="bg-white border border-[#E5DDD0] rounded-xl p-4 sm:p-5">
          <p className="font-mono text-xs font-medium text-[#1E3A5F] tabular-nums">5 / 10 points</p>
          <h2 className="mt-1 font-display text-lg font-medium text-[#1C1917]">Maîtrise de la langue</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#574F46]">
            Syntaxe (2) · Vocabulaire (1) · Orthographe (1) · Ponctuation & présentation (1)
          </p>
        </div>
        <div className="bg-[#F3EEE6]/70 border border-[#E5DDD0] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-medium text-[#574F46] tabular-nums">
              Votre auto-évaluation
            </p>
            <p className="mt-1 font-display text-2xl font-medium text-[#1E3A5F] tabular-nums">
              {totalScore} / 10
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('rubric')}
            className="text-left text-xs font-medium text-[#9A3412] hover:underline underline-offset-4"
          >
            Vérifier mon brouillon critère par critère →
          </button>
        </div>
      </div>

      {/* Underline Tab Bar */}
      <div className="border-b border-[#E5DDD0] overflow-x-auto">
        <div className="flex items-center gap-6 min-w-max">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#9A3412] text-[#1E3A5F]'
                    : 'border-transparent text-[#574F46] hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Plans détaillés */}
      {activeTab === 'plans' && (
        <div className="space-y-8">
          {/* Format Selector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {WRITING_PLANS.map((plan) => {
              const active = plan.id === selectedFormat;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedFormat(plan.id)}
                  className={`text-left rounded-xl border p-5 transition-colors flex flex-col justify-between gap-3 ${
                    active
                      ? 'border-[#1E3A5F] bg-white shadow-[0_1px_3px_rgba(30,58,95,0.08)]'
                      : 'border-[#E5DDD0] bg-[#FBF9F5] hover:bg-white'
                  }`}
                >
                  <div>
                    <p
                      className={`font-mono text-[11px] uppercase tracking-[0.06em] font-medium ${
                        active ? 'text-[#9A3412]' : 'text-[#574F46]'
                      }`}
                    >
                      {plan.variants.length} plan{plan.variants.length > 1 ? 's' : ''} officiel{plan.variants.length > 1 ? 's' : ''}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-medium text-[#1C1917]">
                      {plan.shortTitle}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#574F46]">
                      {plan.subtitle}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      active ? 'text-[#1E3A5F]' : 'text-[#574F46]'
                    }`}
                  >
                    {active ? 'Affiché ci-dessous' : 'Consulter la méthode →'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Format Overview */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-6 sm:p-7 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-[#EBE3D7]">
              <div className="space-y-2 max-w-3xl">
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1917]">
                  {currentPlan.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#574F46]">{currentPlan.goal}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busyExport === `pdf-${currentPlan.id}`}
                  onClick={() =>
                    void runExport(
                      `pdf-${currentPlan.id}`,
                      `plan-${currentPlan.shortTitle.toLowerCase()}.pdf`,
                      () => exportWritingGuidePDF(currentPlan)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3.5 py-2 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] min-h-[38px] whitespace-nowrap"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  disabled={busyExport === `doc-${currentPlan.id}`}
                  onClick={() =>
                    void runExport(
                      `doc-${currentPlan.id}`,
                      `plan-${currentPlan.shortTitle.toLowerCase()}.docx`,
                      () => exportWritingGuideWord(currentPlan)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] min-h-[38px] whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5 text-[#574F46]" />
                  <span>Word</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="rounded-lg bg-[#FBF9F5] border border-[#EBE3D7] p-4 space-y-1">
                <p className="font-medium text-[#1E3A5F]">Quand l’utiliser (Cadre Référentiel)</p>
                <p className="text-[#574F46] leading-relaxed">{currentPlan.officialWeightNote}</p>
              </div>
              <div className="rounded-lg bg-[#FBF9F5] border border-[#EBE3D7] p-4 space-y-1">
                <p className="font-medium text-[#1E3A5F]">Ton, énonciation & registres</p>
                <p className="text-[#574F46] leading-relaxed">{currentPlan.toneAndRegister}</p>
              </div>
              <div className="rounded-lg bg-[#FBF9F5] border border-[#EBE3D7] p-4 space-y-1">
                <p className="font-medium text-[#1E3A5F]">Longueur attendue</p>
                <p className="text-[#574F46] leading-relaxed">{currentPlan.recommendedLength}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-medium uppercase tracking-[0.06em] text-[#9A3412]">
                Règles d’or pour obtenir les 10 points
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {currentPlan.keySuccessRules.map((rule, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[#1C1917] leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Optional Variant Switcher */}
            {currentPlan.variants.length > 1 && (
              <div className="pt-4 border-t border-[#EBE3D7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#574F46]">
                  Choisir la variante de plan :
                </p>
                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F3EEE6] rounded-lg">
                  {currentPlan.variants.map((variant) => {
                    const active = variant.id === currentVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() =>
                          setSelectedVariantByFormat((prev) => ({
                            ...prev,
                            [currentPlan.id]: variant.id,
                          }))
                        }
                        className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
                          active
                            ? 'bg-white text-[#1E3A5F] shadow-xs'
                            : 'text-[#574F46] hover:text-[#1C1917]'
                        }`}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Variant Trigger Words & Usage */}
            <div className="rounded-lg bg-[#F3EEE6]/60 border border-[#E5DDD0] p-4 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-medium text-[#1E3A5F]">
                  {currentVariant.label}
                </h3>
                <span className="text-xs text-[#574F46]">{currentVariant.whenToUse}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#574F46] font-medium">Indices dans la consigne :</span>
                {currentVariant.triggerWords.map((tw) => (
                  <span
                    key={tw}
                    className="rounded-md bg-white border border-[#E5DDD0] px-2.5 py-1 text-[#1C1917]"
                  >
                    « {tw} »
                  </span>
                ))}
              </div>
            </div>

            {/* Step-by-Step Detailed Outline */}
            <div className="space-y-4">
              {currentVariant.steps.map((step, idx) => (
                <article
                  key={step.phase}
                  className="rounded-xl border border-[#E5DDD0] bg-[#FBF9F5] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="font-display text-lg sm:text-xl font-medium text-[#1C1917]">
                      {step.phase}
                    </h4>
                    <span className="font-mono text-xs text-[#9A3412] tabular-nums">
                      Volume conseillé : {step.durationHint}
                    </span>
                  </div>
                  <p className="text-sm text-[#574F46] leading-relaxed">{step.objective}</p>

                  <ul className="space-y-2">
                    {step.elements.map((el, eIdx) => (
                      <li key={eIdx} className="flex items-start gap-2.5 text-sm text-[#1C1917] leading-relaxed">
                        <span className="font-mono text-xs text-[#1E3A5F] mt-1 tabular-nums shrink-0">
                          {idx + 1}.{eIdx + 1}
                        </span>
                        <span>{el}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Model Starters with copy */}
                  <div className="pt-3 border-t border-[#E5DDD0] space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#574F46]">
                      Amorces prêtes à adapter
                    </p>
                    <div className="space-y-2">
                      {step.modelStarters.map((starter, sIdx) => {
                        const key = `${currentVariant.id}-${idx}-${sIdx}`;
                        const isCopied = copiedKey === key;
                        return (
                          <div
                            key={key}
                            className="flex items-start justify-between gap-3 rounded-lg bg-white border border-[#EBE3D7] px-3.5 py-2.5"
                          >
                            <p className="text-sm italic text-[#1C1917] leading-relaxed">
                              « {starter} »
                            </p>
                            <button
                              type="button"
                              onClick={() => handleCopy(starter, key)}
                              aria-label="Copier cette amorce"
                              className="inline-flex items-center gap-1 rounded-md border border-[#E5DDD0] px-2.5 py-1.5 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] shrink-0 whitespace-nowrap"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#166534]" />
                                  <span>Copié</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">Copier</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {step.literaryTip && (
                    <p className="text-xs leading-relaxed text-[#9A3412] bg-[#9A3412]/5 border border-[#9A3412]/15 rounded-lg px-3.5 py-2.5">
                      <strong className="font-medium">Repère programme :</strong> {step.literaryTip}
                    </p>
                  )}
                </article>
              ))}
            </div>

            {/* Worked Example */}
            <div className="rounded-xl border border-[#1E3A5F]/20 bg-[#1E3A5F]/[0.03] p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#1E3A5F]">
                    Exemple d’application · {NOVEL_MAP[currentVariant.workedExample.novelId].title}
                  </p>
                  <h4 className="mt-1 font-display text-lg font-medium text-[#1C1917] leading-snug">
                    {currentVariant.workedExample.subject}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenNovel(currentVariant.workedExample.novelId)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Réviser l’œuvre</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-sm text-[#574F46]">
                <strong className="text-[#1C1917]">Fil conducteur :</strong>{' '}
                {currentVariant.workedExample.thesisHint}
              </p>
              <ol className="space-y-1.5 text-sm text-[#1C1917] leading-relaxed">
                {currentVariant.workedExample.outlineSummary.map((line, lIdx) => (
                  <li key={lIdx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-[#9A3412] mt-1 tabular-nums">
                      {lIdx + 1}.
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Plaidoyer vs Réquisitoire Comparison Table */}
            {currentPlan.comparisonRows && currentPlan.comparisonHeaders && (
              <div className="space-y-3 pt-2">
                <h3 className="font-display text-xl font-medium text-[#1C1917]">
                  Repère essentiel : ne pas confondre Plaidoyer et Réquisitoire
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[#E5DDD0]">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#F3EEE6] text-[#1E3A5F] text-xs">
                        <th className="py-3 px-4 font-medium">Critère</th>
                        <th className="py-3 px-4 font-medium">{currentPlan.comparisonHeaders[0]}</th>
                        <th className="py-3 px-4 font-medium">{currentPlan.comparisonHeaders[1]}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBE3D7] bg-white">
                      {currentPlan.comparisonRows.map((row) => (
                        <tr key={row.criterion}>
                          <td className="py-3 px-4 font-medium text-[#1C1917] whitespace-nowrap">
                            {row.criterion}
                          </td>
                          <td className="py-3 px-4 text-[#574F46] leading-relaxed">{row.left}</td>
                          <td className="py-3 px-4 text-[#574F46] leading-relaxed">{row.right}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Sujets & Plans types */}
      {activeTab === 'topics' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  {id: 'all', label: 'Tous les formats'},
                  {id: 'dissertation', label: 'Dissertation'},
                  {id: 'argumentatif', label: 'Texte argumentatif'},
                  {id: 'plaidoyer', label: 'Plaidoyer'},
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTopicFormatFilter(item.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] whitespace-nowrap ${
                    topicFormatFilter === item.id
                      ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                      : 'border-[#E5DDD0] bg-white text-[#574F46] hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTopicNovelFilter('all')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] whitespace-nowrap ${
                  topicNovelFilter === 'all'
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-[#FBF9F5]'
                    : 'border-[#E5DDD0] bg-white text-[#574F46] hover:text-[#1C1917]'
                }`}
              >
                3 œuvres
              </button>
              {NOVELS.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setTopicNovelFilter(n.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] whitespace-nowrap ${
                    topicNovelFilter === n.id
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-[#FBF9F5]'
                      : 'border-[#E5DDD0] bg-white text-[#574F46] hover:text-[#1C1917]'
                  }`}
                >
                  {n.shortTitle}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredTopics.map((topic) => {
              const expanded = expandedTopicId === topic.id;
              return (
                <article
                  key={topic.id}
                  className="bg-white border border-[#E5DDD0] rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedTopicId(expanded ? '' : topic.id)}
                    className="w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 hover:bg-[#FBF9F5] transition-colors"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#574F46]">
                        <span className="font-medium text-[#9A3412]">{topic.planLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#1E3A5F]">
                          {NOVEL_MAP[topic.novelId].title}
                        </span>
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-medium text-[#1C1917] leading-snug">
                        {topic.subject}
                      </h3>
                    </div>
                    <span className="w-9 h-9 rounded-lg border border-[#E5DDD0] flex items-center justify-center shrink-0 text-[#574F46]">
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {expanded && (
                    <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-[#EBE3D7] space-y-5 bg-[#FBF9F5]/60">
                      <p className="text-sm text-[#574F46]">
                        <strong className="text-[#1E3A5F]">Problématique :</strong>{' '}
                        {topic.problematic}
                      </p>

                      <div className="space-y-1.5">
                        <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#9A3412]">
                          Introduction rédigée (modèle)
                        </p>
                        <p className="text-sm leading-relaxed text-[#1C1917] italic bg-white border border-[#EBE3D7] rounded-lg p-4">
                          « {topic.introduction} »
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                        {topic.bodyParts.map((part) => (
                          <div
                            key={part.heading}
                            className="bg-white border border-[#EBE3D7] rounded-lg p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-2">
                              <h4 className="text-sm font-medium text-[#1E3A5F]">
                                {part.heading}
                              </h4>
                              <ul className="space-y-1.5 text-xs text-[#1C1917] leading-relaxed">
                                {part.arguments.map((arg, aIdx) => (
                                  <li key={aIdx} className="flex items-start gap-1.5">
                                    <span className="text-[#9A3412]">•</span>
                                    <span>{arg}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <p className="pt-2.5 border-t border-[#EBE3D7] text-xs text-[#574F46] leading-relaxed">
                              <strong className="text-[#1C1917]">Exemple :</strong> {part.novelExample}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#1E3A5F]">
                          Conclusion (modèle)
                        </p>
                        <p className="text-sm leading-relaxed text-[#1C1917] bg-white border border-[#EBE3D7] rounded-lg p-4">
                          {topic.conclusion}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <p className="text-xs text-[#166534] font-medium">
                          Critère clé valorisé : {topic.rubricFocus}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenNovel(topic.novelId)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] hover:underline underline-offset-4 whitespace-nowrap self-start"
                        >
                          <span>Ouvrir le module {NOVEL_MAP[topic.novelId].shortTitle}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Connecteurs & Lexique */}
      {activeTab === 'connectors' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {CONNECTORS_BANK.map((group) => (
              <section
                key={group.category}
                className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-3 flex flex-col"
              >
                <div>
                  <h2 className="font-display text-lg font-medium text-[#1E3A5F]">
                    {group.category}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#574F46]">{group.purpose}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {group.items.map((item) => {
                    const key = `conn-${group.category}-${item}`;
                    const copied = copiedKey === key;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleCopy(item, key)}
                        title="Cliquer pour copier"
                        className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                          copied
                            ? 'border-[#166534] bg-[#166534]/10 text-[#166534] font-medium'
                            : 'border-[#E5DDD0] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EEE6]'
                        }`}
                      >
                        {copied ? `Copié : ${item}` : item}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <section className="rounded-xl border border-[#E5DDD0] bg-[#F3EEE6]/60 p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                Verbes d’opinion et d’engagement
              </h2>
              <p className="mt-1 text-sm text-[#574F46]">
                Remplacez « je pense » et « il dit » pour gagner le point de vocabulaire (1 pt) et affirmer votre ton.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              {OPINION_VERBS.map((group) => (
                <div
                  key={group.tone}
                  className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-2.5"
                >
                  <h3 className="text-sm font-medium text-[#9A3412]">{group.tone}</h3>
                  <ul className="space-y-1.5 text-sm text-[#1C1917]">
                    {group.verbs.map((verb) => (
                      <li key={verb}>· {verb}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Barème & Auto-évaluation */}
      {activeTab === 'rubric' && (
        <div className="space-y-8">
          {/* Interactive Self-Check Estimator */}
          <section className="bg-white border border-[#E5DDD0] rounded-xl p-6 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#EBE3D7]">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#9A3412]">
                  Simulateur de correction hors ligne
                </p>
                <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                  Auto-évaluation de mon brouillon
                </h2>
                <p className="text-sm text-[#574F46]">
                  Cochez chaque point vérifié dans votre copie avant de la rendre pour estimer votre note sur 10.
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <p className="font-display text-3xl font-medium text-[#1E3A5F] tabular-nums">
                    {totalScore} / 10
                  </p>
                  <p className="text-xs text-[#574F46] tabular-nums">
                    Discours {discourseScore}/5 · Langue {languageScore}/5
                  </p>
                </div>
                {checkedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedIds([])}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] px-3 py-2 text-xs font-medium text-[#574F46] hover:bg-[#F3EEE6] min-h-[38px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Réinitialiser</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SELF_CHECK_ITEMS.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCheck(item.id)}
                    className={`text-left rounded-lg border p-4 flex items-start gap-3 transition-colors ${
                      checked
                        ? 'border-[#166534]/40 bg-[#166534]/[0.06]'
                        : 'border-[#E5DDD0] bg-[#FBF9F5] hover:bg-[#F3EEE6]/60'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                        checked
                          ? 'bg-[#166534] border-[#166534] text-white'
                          : 'bg-white border-[#C9BFAF]'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span className="space-y-1 min-w-0">
                      <span className="flex flex-wrap items-center gap-x-2 text-xs">
                        <span
                          className={`font-medium ${
                            item.domain === 'discours' ? 'text-[#9A3412]' : 'text-[#1E3A5F]'
                          }`}
                        >
                          {item.criterionLabel}
                        </span>
                        <span className="font-mono text-[#574F46] tabular-nums">
                          +{item.points} pt{item.points > 1 ? 's' : ''}
                        </span>
                      </span>
                      <span className="block text-sm text-[#1C1917] leading-relaxed">
                        {item.question}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Official Detailed Rubric Cards */}
          <div className="space-y-5">
            <h2 className="font-display text-2xl font-medium text-[#1C1917]">
              Détail officiel des critères de notation (Cadre Référentiel)
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              {OFFICIAL_RUBRIC.map((crit) => (
                <article
                  key={crit.id}
                  className="bg-white border border-[#E5DDD0] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p
                          className={`text-xs font-medium ${
                            crit.domain === 'discours' ? 'text-[#9A3412]' : 'text-[#1E3A5F]'
                          }`}
                        >
                          {crit.domain === 'discours'
                            ? 'Évaluation du discours'
                            : 'Évaluation de la langue'}
                        </p>
                        <h3 className="mt-0.5 font-display text-lg font-medium text-[#1C1917] leading-snug">
                          {crit.label}
                        </h3>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#1E3A5F] bg-[#F3EEE6] rounded-md px-2.5 py-1 tabular-nums shrink-0">
                        {crit.points} pt{crit.points > 1 ? 's' : ''}
                      </span>
                    </div>
                    <p className="text-sm text-[#574F46] leading-relaxed">{crit.summary}</p>
                    <ul className="space-y-1.5 text-xs text-[#1C1917] leading-relaxed">
                      {crit.expectations.map((exp, eIdx) => (
                        <li key={eIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#166534] shrink-0 mt-0.5" />
                          <span>{exp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[#EBE3D7] text-xs text-[#9A3412] leading-relaxed">
                    <strong className="font-medium">À éviter :</strong> {crit.pitfalls.join(' ')}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
