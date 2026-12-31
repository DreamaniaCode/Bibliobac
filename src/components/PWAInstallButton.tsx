import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'inline' | 'topbar';
}

type GuideTab = 'ios' | 'android';

export function PWAInstallButton({variant = 'header'}: PWAInstallButtonProps) {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isIOSSafari,
    isInAppBrowser,
    platform,
    install,
  } = usePWAInstall();

  const [showGuide, setShowGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<GuideTab>(platform === 'ios' ? 'ios' : 'android');
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    setActiveTab(platform === 'ios' ? 'ios' : 'android');
  }, [platform]);

  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuide]);

  // Already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      try {
        const result = await install();
        if (result === 'unavailable') {
          setActiveTab(isIOS ? 'ios' : 'android');
          setShowGuide(true);
        }
      } finally {
        setInstalling(false);
      }
      return;
    }
    setActiveTab(isIOS ? 'ios' : 'android');
    setShowGuide(true);
  };

  const buttonClass =
    variant === 'header'
      ? 'w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#9A3412] px-4 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors whitespace-nowrap min-h-[40px]'
      : variant === 'topbar'
        ? 'inline-flex items-center gap-1.5 rounded-lg bg-[#9A3412] px-3 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors whitespace-nowrap min-h-[36px]'
        : 'inline-flex items-center gap-2 rounded-lg border border-[#1E3A5F]/25 bg-white px-4 py-2.5 text-sm font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] transition-colors whitespace-nowrap shrink-0 min-h-[44px]';

  const label =
    variant === 'header'
      ? 'Installer l’app (iOS / Android)'
      : variant === 'topbar'
        ? 'Installer'
        : 'Installer sur téléphone';

  return (
    <>
      <button
        type="button"
        disabled={installing}
        onClick={() => void handleClick()}
        className={buttonClass}
        aria-label="Installer BiblioBac sur iOS ou Android"
      >
        <Download className="w-4 h-4 shrink-0" strokeWidth={1.9} />
        <span>{label}</span>
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-[#1C1917]/55 backdrop-blur-xs p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuide(false);
            }}
          >
            <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-[#FBF9F5] border border-[#E5DDD0] text-[#1C1917] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
              {/* Header */}
              <div className="px-5 py-4 border-b border-[#E5DDD0] bg-white flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/apple-touch-icon.png"
                    alt="BiblioBac"
                    className="w-10 h-10 rounded-xl border border-[#E5DDD0] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#9A3412]">Application hors ligne</p>
                    <h3
                      id="pwa-install-title"
                      className="font-display text-lg font-medium text-[#1E3A5F] truncate"
                    >
                      Installer BiblioBac
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Fermer"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[#574F46] hover:bg-[#F3EEE6] shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 space-y-4 overflow-y-auto">
                {/* In-App Browser Warning */}
                {isInAppBrowser && (
                  <div className="rounded-xl border border-[#92400E]/30 bg-[#92400E]/8 p-3.5 text-xs leading-relaxed text-[#78350F] flex items-start gap-2.5">
                    <ExternalLink className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Vous consultez BiblioBac depuis un navigateur intégré (WhatsApp, Instagram…). Ouvrez le lien dans{' '}
                      <strong>{isIOS ? 'Safari' : 'Chrome'}</strong> pour installer l’application.
                    </span>
                  </div>
                )}

                {/* Platform Tabs */}
                <div
                  role="tablist"
                  aria-label="Choisir le système"
                  className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F3EEE6] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'ios'}
                    onClick={() => setActiveTab('ios')}
                    className={`rounded-lg py-2 px-3 text-xs font-medium transition-colors min-h-[38px] flex items-center justify-center gap-1.5 ${
                      activeTab === 'ios'
                        ? 'bg-white text-[#1E3A5F] shadow-[0_1px_2px_rgba(28,25,23,0.08)]'
                        : 'text-[#574F46] hover:text-[#1C1917]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>iPhone / iPad (iOS)</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'android'}
                    onClick={() => setActiveTab('android')}
                    className={`rounded-lg py-2 px-3 text-xs font-medium transition-colors min-h-[38px] flex items-center justify-center gap-1.5 ${
                      activeTab === 'android'
                        ? 'bg-white text-[#1E3A5F] shadow-[0_1px_2px_rgba(28,25,23,0.08)]'
                        : 'text-[#574F46] hover:text-[#1C1917]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Android</span>
                  </button>
                </div>

                {/* iOS Instructions */}
                {activeTab === 'ios' ? (
                  <div className="space-y-3">
                    {isIOS && !isIOSSafari && !isInAppBrowser && (
                      <p className="text-xs rounded-lg border border-[#1E3A5F]/20 bg-[#1E3A5F]/6 px-3 py-2 text-[#1E3A5F]">
                        Sur iPhone et iPad, l’installation est optimale depuis <strong>Safari</strong>.
                      </p>
                    )}
                    <ol className="space-y-3 text-sm leading-relaxed text-[#574F46]">
                      <li className="flex items-start gap-3 rounded-xl border border-[#EBE3D7] bg-white p-3.5">
                        <span className="w-6 h-6 rounded-md bg-[#9A3412]/10 text-[#9A3412] font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                          1
                        </span>
                        <span>
                          Dans <strong>Safari</strong>, touchez le bouton{' '}
                          <strong className="text-[#1C1917] inline-flex items-center gap-1">
                            Partager <Share className="w-3.5 h-3.5 inline text-[#1E3A5F]" />
                          </strong>{' '}
                          en bas (ou en haut sur iPad).
                        </span>
                      </li>
                      <li className="flex items-start gap-3 rounded-xl border border-[#EBE3D7] bg-white p-3.5">
                        <span className="w-6 h-6 rounded-md bg-[#9A3412]/10 text-[#9A3412] font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                          2
                        </span>
                        <span>
                          Faites défiler le menu puis choisissez{' '}
                          <strong className="text-[#1C1917] inline-flex items-center gap-1">
                            Sur l’écran d’accueil <PlusSquare className="w-3.5 h-3.5 inline text-[#1E3A5F]" />
                          </strong>.
                        </span>
                      </li>
                      <li className="flex items-start gap-3 rounded-xl border border-[#EBE3D7] bg-white p-3.5">
                        <span className="w-6 h-6 rounded-md bg-[#9A3412]/10 text-[#9A3412] font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                          3
                        </span>
                        <span>
                          Appuyez sur <strong className="text-[#1C1917]">Ajouter</strong> : l’icône BiblioBac apparaît sur votre écran d’accueil.
                        </span>
                      </li>
                    </ol>
                  </div>
                ) : (
                  /* Android Instructions */
                  <div className="space-y-3">
                    {isInstallable && (
                      <button
                        type="button"
                        disabled={installing}
                        onClick={() => {
                          void install().then((res) => {
                            if (res === 'accepted') setShowGuide(false);
                          });
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#9A3412] px-4 py-3 text-sm font-medium text-white hover:bg-[#7C2D12] transition-colors min-h-[46px]"
                      >
                        <Download className="w-4 h-4" />
                        <span>Installer directement sur Android</span>
                      </button>
                    )}

                    <ol className="space-y-3 text-sm leading-relaxed text-[#574F46]">
                      <li className="flex items-start gap-3 rounded-xl border border-[#EBE3D7] bg-white p-3.5">
                        <span className="w-6 h-6 rounded-md bg-[#1E3A5F]/10 text-[#1E3A5F] font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                          1
                        </span>
                        <span>
                          Ouvrez BiblioBac dans <strong>Google Chrome</strong>, Samsung Internet ou Edge.
                        </span>
                      </li>
                      <li className="flex items-start gap-3 rounded-xl border border-[#EBE3D7] bg-white p-3.5">
                        <span className="w-6 h-6 rounded-md bg-[#1E3A5F]/10 text-[#1E3A5F] font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                          2
                        </span>
                        <span>
                          Touchez le menu{' '}
                          <strong className="text-[#1C1917] inline-flex items-center gap-0.5">
                            3 points <MoreVertical className="w-3.5 h-3.5 inline text-[#1E3A5F]" />
                          </strong>{' '}
                          en haut à droite.
                        </span>
                      </li>
                      <li className="flex items-start gap-3 rounded-xl border border-[#EBE3D7] bg-white p-3.5">
                        <span className="w-6 h-6 rounded-md bg-[#1E3A5F]/10 text-[#1E3A5F] font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                          3
                        </span>
                        <span>
                          Sélectionnez <strong className="text-[#1C1917]">Installer l’application</strong> ou <strong className="text-[#1C1917]">Ajouter à l’écran d’accueil</strong>.
                        </span>
                      </li>
                    </ol>
                  </div>
                )}

                {/* Offline Benefits */}
                <div className="rounded-xl border border-[#166534]/20 bg-[#166534]/[0.05] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#166534]">
                  <WifiOff className="w-4 h-4 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Une fois installée, l’app fonctionne plein écran et hors ligne : résumés, flashcards, quiz, examens blancs et audios mis en cache.
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 border-t border-[#E5DDD0] bg-white flex items-center justify-between gap-3 shrink-0">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#574F46]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#166534]" />
                  <span>Compatible iOS & Android</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="rounded-lg bg-[#1E3A5F] px-5 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#152A46] transition-colors min-h-[38px]"
                >
                  Compris
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
