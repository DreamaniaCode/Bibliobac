import {useState} from 'react';
import {
  CheckCircle2,
  Download,
  HardDriveDownload,
  Headphones,
  Loader2,
  Pause,
  Play,
  Trash2,
} from 'lucide-react';
import {NOVELS} from '../data/novels';
import {STUDIO_VOICES} from '../hooks/useAudioNarrator';
import {formatBytes} from '../lib/audioCache';
import type {AudioTrack, AudioVoiceId, NovelId, StudentProgress} from '../types';
import {CoverArt} from './CoverArt';

interface AudioLibraryViewProps {
  progress: StudentProgress;
  activeTrack: AudioTrack | null;
  isPlaying: boolean;
  isLoading: boolean;
  studioVoice: AudioVoiceId;
  cachedBytes: number;
  downloadingId: string | null;
  isTrackCached: (trackId: string, voice?: AudioVoiceId) => boolean;
  onVoiceChange: (voice: AudioVoiceId) => void;
  onPlayTrack: (track: AudioTrack) => void;
  onTogglePlayPause: () => void;
  onCacheOffline: (track: AudioTrack) => void;
  onDownloadWav: (track: AudioTrack) => void;
  onClearCache: () => void;
}

export function AudioLibraryView({
  progress,
  activeTrack,
  isPlaying,
  isLoading,
  studioVoice,
  cachedBytes,
  downloadingId,
  isTrackCached,
  onVoiceChange,
  onPlayTrack,
  onTogglePlayPause,
  onCacheOffline,
  onDownloadWav,
  onClearCache,
}: AudioLibraryViewProps) {
  const [selectedNovelId, setSelectedNovelId] = useState<NovelId>('boite-merveilles');
  const novel = NOVELS.find((n) => n.id === selectedNovelId) ?? NOVELS[0];

  const fullTrack: AudioTrack = {
    id: `full-${novel.id}`,
    novelId: novel.id,
    title: `Résumé complet · ${novel.title}`,
    subtitle: `${novel.author} (${novel.year})`,
    script: novel.fullAudioScript,
  };

  const fullActive = activeTrack?.id === fullTrack.id;
  const fullCached = isTrackCached(fullTrack.id);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5DDD0]">
        <div>
          <p className="text-xs font-medium text-[#9A3412] tracking-wide">
            Studio Audio · Voix française naturelle (24 kHz WAV)
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
            Bibliothèque audio & hors ligne
          </h1>
          <p className="mt-2 text-sm text-[#574F46] max-w-2xl leading-relaxed">
            Écoutez une narration humaine claire et posée. Chaque audio écouté ou enregistré est stocké automatiquement dans votre appareil pour une révision sans internet.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 bg-white border border-[#E5DDD0] rounded-lg px-4 py-2.5 text-xs">
          <HardDriveDownload className="w-4 h-4 text-[#1E3A5F]" />
          <div>
            <p className="font-mono font-medium text-[#1C1917] tabular-nums">
              {formatBytes(cachedBytes)} en cache
            </p>
            <p className="text-[#574F46]">Stockage hors ligne</p>
          </div>
          {cachedBytes > 0 && (
            <button
              type="button"
              onClick={onClearCache}
              title="Vider le cache audio hors ligne"
              className="ml-2 p-1.5 rounded-md text-[#9A3412] hover:bg-[#9A3412]/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Voice Selector */}
      <section className="space-y-3">
        <h2 className="text-xs font-medium text-[#574F46] uppercase tracking-wider">
          Choisir le narrateur studio
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {STUDIO_VOICES.map((voice) => {
            const active = studioVoice === voice.id;
            return (
              <button
                key={voice.id}
                type="button"
                onClick={() => onVoiceChange(voice.id)}
                className={`text-left rounded-xl border p-4 transition-colors min-h-[76px] ${
                  active
                    ? 'border-[#1E3A5F] bg-white ring-1 ring-[#1E3A5F]/20'
                    : 'border-[#E5DDD0] bg-[#F3EEE6]/50 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-medium text-[#1C1917]">
                    {voice.label}
                  </span>
                  {active && (
                    <CheckCircle2 className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                  )}
                </div>
                <p className="mt-1 text-xs text-[#574F46]">{voice.role}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Novel Selector */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E5DDD0] pb-4">
        {NOVELS.map((n) => {
          const active = n.id === selectedNovelId;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedNovelId(n.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors min-h-[42px] whitespace-nowrap border ${
                active
                  ? 'bg-[#1E3A5F] border-[#1E3A5F] text-[#FBF9F5]'
                  : 'bg-white border-[#E5DDD0] text-[#574F46] hover:text-[#1C1917]'
              }`}
            >
              {n.title}
            </button>
          );
        })}
      </div>

      {/* Featured Full-Book Audio Card */}
      <section className="rounded-xl border border-[#E5DDD0] bg-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <CoverArt
          src={novel.coverImage}
          alt={novel.title}
          fallbackTitle={novel.shortTitle}
          accentColor={novel.accentColor}
          className="w-20 aspect-[3/4] rounded-lg border border-[#E5DDD0] shrink-0"
        />
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="text-xs text-[#574F46] flex flex-wrap items-center gap-x-2">
            <span className="font-medium text-[#9A3412]">Synthèse intégrale</span>
            <span aria-hidden="true">·</span>
            <span>{novel.author}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">~{novel.fullAudioDurationMin} min</span>
            {fullCached && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#166534] font-medium">Disponible hors ligne</span>
              </>
            )}
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-medium text-[#1C1917]">
            {novel.title}
          </h3>
          <p className="text-sm text-[#574F46] leading-relaxed line-clamp-2">
            {novel.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => (fullActive ? onTogglePlayPause() : onPlayTrack(fullTrack))}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors min-h-[44px] whitespace-nowrap"
          >
            {fullActive && isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : fullActive && isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            <span>{fullActive && isPlaying ? 'Pause' : 'Écouter'}</span>
          </button>

          <button
            type="button"
            disabled={downloadingId === fullTrack.id}
            onClick={() => onDownloadWav(fullTrack)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-4 py-2.5 text-sm font-medium text-[#1E3A5F] hover:bg-[#F3EEE6] disabled:opacity-50 transition-colors min-h-[44px] whitespace-nowrap"
          >
            {downloadingId === fullTrack.id ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>.WAV</span>
          </button>
        </div>
      </section>

      {/* Chapter Audio Tracklist */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display text-xl font-medium text-[#1C1917]">
            Épisodes par chapitre ({novel.chapters.length})
          </h3>
          <span className="font-mono text-xs text-[#574F46] tabular-nums">
            {progress.listenedAudio[novel.id].length} écouté(s)
          </span>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-xl divide-y divide-[#EBE3D7]">
          {novel.chapters.map((ch) => {
            const track: AudioTrack = {
              id: ch.id,
              novelId: novel.id,
              chapterId: ch.id,
              title: `${ch.indexLabel} · ${ch.title}`,
              subtitle: novel.title,
              script: ch.audioScript,
            };
            const isActive = activeTrack?.id === ch.id;
            const cached = isTrackCached(ch.id);
            const listened = progress.listenedAudio[novel.id].includes(ch.id);
            const busy = downloadingId === ch.id;

            return (
              <div
                key={ch.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FBF9F5]/80 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => (isActive ? onTogglePlayPause() : onPlayTrack(track))}
                    aria-label={isActive && isPlaying ? `Mettre en pause ${ch.title}` : `Écouter ${ch.title}`}
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? 'bg-[#9A3412] text-[#FBF9F5]'
                        : 'bg-[#F3EEE6] text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-[#FBF9F5]'
                    }`}
                  >
                    {isActive && isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isActive && isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="text-xs text-[#574F46] flex flex-wrap items-center gap-x-2">
                      <span className="font-mono text-[#9A3412] font-medium">{ch.indexLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ch.sectionLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">~{ch.durationMin} min</span>
                      {listened && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#166534] inline-flex items-center gap-1">
                            <Headphones className="w-3 h-3" /> Écouté
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-medium text-[#1C1917] truncate mt-0.5">
                      {ch.title}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-13 sm:pl-0">
                  {cached ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#166534] font-medium px-2.5 py-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Hors ligne</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onCacheOffline(track)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE6] disabled:opacity-50 min-h-[36px] whitespace-nowrap"
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <HardDriveDownload className="w-3.5 h-3.5 text-[#1E3A5F]" />
                      )}
                      <span>Enregistrer</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDownloadWav(track)}
                    aria-label={`Télécharger ${ch.indexLabel} en WAV`}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5DDD0] bg-white text-[#574F46] hover:text-[#1E3A5F] hover:bg-[#F3EEE6] disabled:opacity-50 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
