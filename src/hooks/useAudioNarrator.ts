import {useCallback, useEffect, useRef, useState} from 'react';
import {
  clearAllCachedAudio,
  getCachedAudio,
  listCachedAudioMeta,
  saveCachedAudio,
} from '../lib/audioCache';
import type {AudioTrack, AudioVoiceId} from '../types';

export interface StudioVoiceOption {
  id: AudioVoiceId;
  label: string;
  role: string;
}

export const STUDIO_VOICES: StudioVoiceOption[] = [
  {id: 'Kore', label: 'Claire', role: 'Professeure chaleureuse'},
  {id: 'Charon', label: 'Professeur', role: 'Voix grave et posée'},
  {id: 'Zephyr', label: 'Salma', role: 'Lecture douce et claire'},
  {id: 'Puck', label: 'Karim', role: 'Narration dynamique'},
];

interface UseAudioNarratorOptions {
  initialRate: number;
  initialStudioVoice: AudioVoiceId;
  onSettingsChange: (rate: number, studioVoice?: AudioVoiceId) => void;
  onTrackComplete?: (track: AudioTrack) => void;
}

export function useAudioNarrator({
  initialRate,
  initialStudioVoice,
  onSettingsChange,
  onTrackComplete,
}: UseAudioNarratorOptions) {
  const [activeTrack, setActiveTrack] = useState<AudioTrack | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(initialRate || 1);
  const [studioVoice, setStudioVoiceState] = useState<AudioVoiceId>(initialStudioVoice || 'Kore');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'studio' | 'cached' | 'browser' | null>(null);
  const [cachedTrackKeys, setCachedTrackKeys] = useState<Set<string>>(new Set());
  const [cachedBytes, setCachedBytes] = useState(0);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const rateRef = useRef(rate);
  const voiceRef = useRef(studioVoice);
  const activeTrackRef = useRef<AudioTrack | null>(null);
  const onCompleteRef = useRef(onTrackComplete);

  rateRef.current = rate;
  voiceRef.current = studioVoice;
  activeTrackRef.current = activeTrack;
  onCompleteRef.current = onTrackComplete;

  const refreshCacheMeta = useCallback(async () => {
    const items = await listCachedAudioMeta();
    const keys = new Set<string>();
    let bytes = 0;
    for (const item of items) {
      keys.add(`${item.voice}::${item.trackId}`);
      bytes += item.size;
    }
    setCachedTrackKeys(keys);
    setCachedBytes(bytes);
  }, []);

  useEffect(() => {
    refreshCacheMeta();
  }, [refreshCacheMeta]);

  const cleanupAudioElement = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, []);

  const fetchStudioBlob = useCallback(
    async (track: AudioTrack, voice: AudioVoiceId, signal?: AbortSignal): Promise<{blob: Blob; fromCache: boolean}> => {
      const existing = await getCachedAudio(track.id, voice);
      if (existing?.blob) {
        return {blob: existing.blob, fromCache: true};
      }

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          text: track.script,
          voice,
          trackId: track.id,
        }),
        signal,
      });

      if (!res.ok) {
        let message = 'Impossible de charger la voix studio.';
        try {
          const data = (await res.json()) as {error?: string};
          if (data?.error) message = data.error;
        } catch {
          // ignore parse error
        }
        throw new Error(message);
      }

      const blob = await res.blob();
      await saveCachedAudio(track.id, voice, blob);
      await refreshCacheMeta();
      return {blob, fromCache: false};
    },
    [refreshCacheMeta]
  );

  const playTrackWithVoice = useCallback(
    async (track: AudioTrack, voice: AudioVoiceId) => {
      cleanupAudioElement();
      setActiveTrack(track);
      setErrorMsg(null);
      setIsLoading(true);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setSourceMode(null);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const {blob, fromCache} = await fetchStudioBlob(track, voice, controller.signal);
        if (controller.signal.aborted) return;

        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;

        const el = new Audio(url);
        el.playbackRate = rateRef.current;
        el.preload = 'auto';
        audioRef.current = el;

        el.onloadedmetadata = () => {
          if (Number.isFinite(el.duration)) setDuration(el.duration);
        };
        el.ontimeupdate = () => {
          setCurrentTime(el.currentTime);
        };
        el.onended = () => {
          setIsPlaying(false);
          setCurrentTime(el.duration || 0);
          if (activeTrackRef.current) {
            onCompleteRef.current?.(activeTrackRef.current);
          }
        };
        el.onerror = () => {
          setErrorMsg('Lecture du fichier audio impossible.');
          setIsPlaying(false);
          setIsLoading(false);
        };

        setSourceMode(fromCache ? 'cached' : 'studio');
        setIsLoading(false);
        await el.play();
        setIsPlaying(true);
      } catch (err) {
        if (controller.signal.aborted) return;
        const msg = err instanceof Error ? err.message : 'Erreur audio inattendue.';
        setErrorMsg(msg);
        setIsLoading(false);
        setIsPlaying(false);
      }
    },
    [cleanupAudioElement, fetchStudioBlob]
  );

  const playTrack = useCallback(
    (track: AudioTrack) => {
      void playTrackWithVoice(track, voiceRef.current);
    },
    [playTrackWithVoice]
  );

  const playBrowserFallback = useCallback(() => {
    const track = activeTrackRef.current;
    if (!track || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    cleanupAudioElement();
    setErrorMsg(null);
    setSourceMode('browser');
    setIsLoading(false);
    setIsPlaying(true);

    const utter = new SpeechSynthesisUtterance(track.script);
    utter.lang = 'fr-FR';
    utter.rate = rateRef.current;
    const voices = window.speechSynthesis.getVoices();
    const fr = voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
    if (fr) utter.voice = fr;

    utter.onend = () => {
      setIsPlaying(false);
      onCompleteRef.current?.(track);
    };
    utter.onerror = () => {
      setIsPlaying(false);
      setErrorMsg('Lecture de secours indisponible.');
    };
    window.speechSynthesis.speak(utter);
  }, [cleanupAudioElement]);

  const togglePlayPause = useCallback(() => {
    if (!activeTrack) return;
    if (sourceMode === 'browser' && 'speechSynthesis' in window) {
      if (isPlaying) {
        window.speechSynthesis.pause();
        setIsPlaying(false);
      } else {
        window.speechSynthesis.resume();
        setIsPlaying(true);
      }
      return;
    }

    const el = audioRef.current;
    if (!el) {
      void playTrackWithVoice(activeTrack, voiceRef.current);
      return;
    }

    if (el.paused) {
      if (el.duration && el.currentTime >= el.duration - 0.1) {
        el.currentTime = 0;
      }
      void el.play().then(() => setIsPlaying(true)).catch(() => {
        setErrorMsg('Cliquez à nouveau sur Lecture pour démarrer l’audio.');
      });
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [activeTrack, sourceMode, isPlaying, playTrackWithVoice]);

  const seek = useCallback((timeSeconds: number) => {
    const el = audioRef.current;
    if (!el || !Number.isFinite(el.duration)) return;
    const clamped = Math.max(0, Math.min(el.duration, timeSeconds));
    el.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const skipSeconds = useCallback(
    (delta: number) => {
      const el = audioRef.current;
      if (!el) return;
      seek(el.currentTime + delta);
    },
    [seek]
  );

  const setRate = useCallback(
    (nextRate: number) => {
      setRateState(nextRate);
      rateRef.current = nextRate;
      if (audioRef.current) audioRef.current.playbackRate = nextRate;
      onSettingsChange(nextRate, voiceRef.current);
    },
    [onSettingsChange]
  );

  const setStudioVoice = useCallback(
    (nextVoice: AudioVoiceId) => {
      setStudioVoiceState(nextVoice);
      voiceRef.current = nextVoice;
      onSettingsChange(rateRef.current, nextVoice);
      if (activeTrackRef.current) {
        void playTrackWithVoice(activeTrackRef.current, nextVoice);
      }
    },
    [onSettingsChange, playTrackWithVoice]
  );

  const cacheTrackOffline = useCallback(
    async (track: AudioTrack) => {
      setDownloadingId(track.id);
      setErrorMsg(null);
      try {
        await fetchStudioBlob(track, voiceRef.current);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Échec du téléchargement audio.';
        setErrorMsg(msg);
      } finally {
        setDownloadingId(null);
      }
    },
    [fetchStudioBlob]
  );

  const downloadTrackWav = useCallback(
    async (track: AudioTrack) => {
      setDownloadingId(track.id);
      try {
        const {blob} = await fetchStudioBlob(track, voiceRef.current);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bibliobac-${track.id}-${voiceRef.current.toLowerCase()}.wav`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Téléchargement WAV impossible.';
        setErrorMsg(msg);
      } finally {
        setDownloadingId(null);
      }
    },
    [fetchStudioBlob]
  );

  const isTrackCached = useCallback(
    (trackId: string, voice: AudioVoiceId = studioVoice) =>
      cachedTrackKeys.has(`${voice}::${trackId}`),
    [cachedTrackKeys, studioVoice]
  );

  const clearAudioCache = useCallback(async () => {
    await clearAllCachedAudio();
    await refreshCacheMeta();
  }, [refreshCacheMeta]);

  const stop = useCallback(() => {
    cleanupAudioElement();
    setActiveTrack(null);
    setIsLoading(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setErrorMsg(null);
    setSourceMode(null);
  }, [cleanupAudioElement]);

  useEffect(() => {
    return () => {
      cleanupAudioElement();
    };
  }, [cleanupAudioElement]);

  return {
    activeTrack,
    isLoading,
    isPlaying,
    currentTime,
    duration,
    rate,
    studioVoice,
    errorMsg,
    sourceMode,
    cachedBytes,
    downloadingId,
    playTrack,
    playBrowserFallback,
    togglePlayPause,
    seek,
    skipSeconds,
    setRate,
    setStudioVoice,
    cacheTrackOffline,
    downloadTrackWav,
    isTrackCached,
    clearAudioCache,
    stop,
  };
}
