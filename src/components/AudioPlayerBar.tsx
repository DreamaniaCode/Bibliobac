import {useState} from 'react';
import {
  AlertCircle,
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Volume2,
  X,
} from 'lucide-react';
import {STUDIO_VOICES} from '../hooks/useAudioNarrator';
import type {AudioTrack, AudioVoiceId} from '../types';

const SPEED_OPTIONS = [0.8, 1, 1.25, 1.5];

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface AudioPlayerBarProps {
  activeTrack: AudioTrack | null;
  isLoading: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  rate: number;
  studioVoice: AudioVoiceId;
  sourceMode: 'studio' | 'cached' | 'browser' | null;
  errorMsg: string | null;
  downloadingId: string | null;
  onTogglePlayPause: () => void;
  onSeek: (seconds: number) => void;
  onSkipSeconds: (delta: number) => void;
  onRateChange: (rate: number) => void;
  onVoiceChange: (voice: AudioVoiceId) => void;
  onDownloadWav: (track: AudioTrack) => void;
  onBrowserFallback: () => void;
  onClose: () => void;
}

export function AudioPlayerBar({
  activeTrack,
  isLoading,
  isPlaying,
  currentTime,
  duration,
  rate,
  studioVoice,
  sourceMode,
  errorMsg,
  downloadingId,
  onTogglePlayPause,
  onSeek,
  onSkipSeconds,
  onRateChange,
  onVoiceChange,
  onDownloadWav,
  onBrowserFallback,
  onClose,
}: AudioPlayerBarProps) {
  const [showSettings, setShowSettings] = useState(false);

  if (!activeTrack) return null;

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const currentVoiceLabel =
    STUDIO_VOICES.find((v) => v.id === studioVoice)?.label ?? studioVoice;

  return (
    <div
      className="fixed bottom-14 lg:bottom-0 left-0 lg:left-64 right-0 z-40 border-t border-[#DDD4C6] bg-[#FBF9F5]/97 backdrop-blur-md shadow-[0_-6px_24px_rgba(28,25,23,0.08)]"
      role="region"
      aria-label="Lecteur audio studio"
    >
      {/* Interactive Top Seek Bar */}
      <div className="relative h-1.5 w-full bg-[#EBE3D7] group">
        <div
          className="h-full bg-[#9A3412] transition-[width] duration-150"
          style={{width: `${pct}%`}}
        />
        {duration > 0 && (
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={Math.min(currentTime, duration)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Position de lecture"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        )}
      </div>

      {/* Expandable Voice & Speed Settings */}
      {showSettings && (
        <div className="border-b border-[#EBE3D7] bg-[#F3EEE6]/95 px-4 sm:px-6 py-3.5">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#574F46] font-medium">Voix studio :</span>
              {STUDIO_VOICES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onVoiceChange(v.id)}
                  className={`px-3 py-1.5 rounded-md transition-colors min-h-[34px] border ${
                    studioVoice === v.id
                      ? 'bg-[#1E3A5F] border-[#1E3A5F] text-[#FBF9F5]'
                      : 'bg-white border-[#E5DDD0] text-[#1C1917] hover:bg-[#FBF9F5]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#574F46] font-medium">Vitesse :</span>
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => onRateChange(sp)}
                  className={`font-mono px-2.5 py-1.5 rounded-md tabular-nums transition-colors min-h-[34px] border ${
                    rate === sp
                      ? 'bg-[#9A3412] border-[#9A3412] text-[#FBF9F5]'
                      : 'bg-white border-[#E5DDD0] text-[#1C1917] hover:bg-[#FBF9F5]'
                  }`}
                >
                  {sp}×
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Error Message Bar */}
      {errorMsg && (
        <div className="border-b border-[#9A3412]/20 bg-[#FEF2F2] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9A3412]">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errorMsg}</span>
          </span>
          <button
            type="button"
            onClick={onBrowserFallback}
            className="underline underline-offset-2 font-medium hover:text-[#7C2D12] whitespace-nowrap"
          >
            Lecture secours (navigateur)
          </button>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
        {/* Track Info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="hidden sm:flex w-10 h-10 rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] items-center justify-center shrink-0">
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#9A3412]" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#1C1917] truncate">
              {activeTrack.title}
            </p>
            <p className="text-xs text-[#574F46] truncate">
              {isLoading ? (
                <span>Préparation de la voix studio ({currentVoiceLabel})…</span>
              ) : (
                <>
                  <span>{activeTrack.subtitle}</span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {sourceMode === 'cached'
                      ? `Hors ligne (${currentVoiceLabel})`
                      : sourceMode === 'browser'
                        ? 'Voix navigateur'
                        : `Studio (${currentVoiceLabel})`}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Center Time & Transport */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <span className="hidden md:inline font-mono text-[11px] text-[#574F46] tabular-nums w-20 text-right mr-1">
            {fmtTime(currentTime)} / {fmtTime(duration)}
          </span>

          <button
            type="button"
            onClick={() => onSkipSeconds(-10)}
            disabled={isLoading || sourceMode === 'browser'}
            aria-label="Reculer de 10 secondes"
            className="hidden sm:flex w-9 h-9 items-center justify-center rounded-lg text-[#574F46] hover:bg-[#F3EEE6] hover:text-[#1C1917] disabled:opacity-35 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={onTogglePlayPause}
            aria-label={isPlaying ? 'Pause' : 'Lecture'}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-[#9A3412] text-[#FBF9F5] hover:bg-[#7C2D12] disabled:opacity-60 transition-colors"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSkipSeconds(10)}
            disabled={isLoading || sourceMode === 'browser'}
            aria-label="Avancer de 10 secondes"
            className="hidden sm:flex w-9 h-9 items-center justify-center rounded-lg text-[#574F46] hover:bg-[#F3EEE6] hover:text-[#1C1917] disabled:opacity-35 transition-colors"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDownloadWav(activeTrack)}
            disabled={downloadingId === activeTrack.id}
            title="Télécharger ce fichier audio (.wav)"
            aria-label="Télécharger en WAV"
            className="hidden md:flex w-9 h-9 items-center justify-center rounded-lg text-[#574F46] hover:bg-[#F3EEE6] hover:text-[#1E3A5F] disabled:opacity-40 transition-colors"
          >
            {downloadingId === activeTrack.id ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            aria-label="Voix et vitesse"
            aria-expanded={showSettings}
            className={`flex items-center gap-1 px-2.5 h-9 rounded-lg text-xs font-mono tabular-nums transition-colors ${
              showSettings
                ? 'bg-[#1E3A5F] text-[#FBF9F5]'
                : 'text-[#574F46] hover:bg-[#F3EEE6] hover:text-[#1C1917]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{rate}×</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le lecteur"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#574F46] hover:bg-[#F3EEE6] hover:text-[#1C1917] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
