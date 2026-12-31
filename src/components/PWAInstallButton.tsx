import {useState} from 'react';
import {Download, Share, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'inline';
}

export function PWAInstallButton({variant = 'header'}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const baseClass =
    variant === 'header'
      ? 'inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors whitespace-nowrap shrink-0 min-h-[38px]'
      : 'inline-flex items-center gap-2 rounded-lg border border-[#1E3A5F]/25 bg-white px-4 py-2.5 text-sm font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] transition-colors whitespace-nowrap shrink-0 min-h-[44px]';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={baseClass}>
        <Download className="w-4 h-4 shrink-0" strokeWidth={1.8} />
        <span>Installer</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button type="button" onClick={() => setShowIOSGuide(true)} className={baseClass}>
          <Download className="w-4 h-4 shrink-0" strokeWidth={1.8} />
          <span>Installer</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-xl bg-[#FBF9F5] border border-[#E5DDD0] p-6 text-[#1C1917] shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-display text-xl font-medium text-[#1E3A5F]">
                  Installer BiblioBac sur iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fermer"
                  className="p-2 -mr-2 -mt-2 text-[#574F46] hover:text-[#1C1917] min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#574F46]">
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-[#9A3412] mt-0.5 tabular-nums">01</span>
                  <span>
                    Appuyez sur le bouton <strong className="text-[#1C1917] inline-flex items-center gap-1">Partager <Share className="w-3.5 h-3.5 inline" /></strong> dans la barre Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-[#9A3412] mt-0.5 tabular-nums">02</span>
                  <span>
                    Faites défiler vers le bas puis choisissez <strong className="text-[#1C1917]">Sur l’écran d’accueil</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-[#9A3412] mt-0.5 tabular-nums">03</span>
                  <span>
                    Touchez <strong className="text-[#1C1917]">Ajouter</strong> : toutes les œuvres resteront disponibles hors ligne.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-lg bg-[#1E3A5F] py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#152A46] transition-colors min-h-[44px]"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
