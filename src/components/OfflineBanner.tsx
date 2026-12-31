import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 z-40 inline-flex items-center gap-2 rounded-lg border border-[#92400E]/25 bg-[#FEF3C7] px-3.5 py-2 text-xs font-medium text-[#92400E] shadow-sm"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
      <span>Mode hors ligne — contenu enregistré disponible</span>
    </div>
  );
}
