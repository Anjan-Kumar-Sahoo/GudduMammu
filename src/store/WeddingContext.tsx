import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { WEDDING_CONFIG } from '../config/wedding';
import type { ChapterSlug, QualityTier } from '../types/wedding';
import {
  detectOptimalQualityTier,
  prefersReducedMotion,
} from '../utilities/performance';

interface AudioState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  sfxEnabled: boolean;
  hasInteracted: boolean;
}

interface WeddingContextValue {
  hasOpenedGateway: boolean;
  openGateway: () => void;
  skipGateway: () => void;
  replayExperience: () => void;
  qualityTier: QualityTier;
  setQualityTier: (tier: QualityTier) => void;
  reducedMotion: boolean;
  activeChapter: ChapterSlug;
  setActiveChapter: (slug: ChapterSlug) => void;
  selectedBlessing: string | null;
  setSelectedBlessing: (blessing: string | null) => void;
  audio: AudioState;
  togglePlay: () => void;
  startAudioFromGesture: () => void;
  toggleMute: () => void;
  setVolume: (vol: number) => void;
  toggleSfx: () => void;
  playChime: (pitch?: 'soft' | 'celebration') => void;
}

const GATEWAY_STORAGE_KEY = 'ss_gateway_opened_v1';
const AUDIO_PREFS_KEY = 'ss_audio_prefs_v1';
const QUALITY_PREFS_KEY = 'ss_quality_tier_v1';

const WeddingContext = createContext<WeddingContextValue | null>(null);

export const WeddingProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [hasOpenedGateway, setHasOpenedGateway] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(GATEWAY_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [qualityTier, setQualityTierState] = useState<QualityTier>(() => {
    try {
      const saved = localStorage.getItem(QUALITY_PREFS_KEY) as QualityTier | null;
      if (saved === 'high' || saved === 'balanced' || saved === 'lightweight') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return detectOptimalQualityTier();
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    prefersReducedMotion()
  );

  const [activeChapter, setActiveChapter] = useState<ChapterSlug>('welcome');
  const [selectedBlessing, setSelectedBlessing] = useState<string | null>(null);

  const [audio, setAudio] = useState<AudioState>(() => {
    let savedVolume = 0.55;
    let savedMuted = false;
    let savedSfx = WEDDING_CONFIG.features.sfxEnabledByDefault;
    try {
      const raw = localStorage.getItem(AUDIO_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AudioState>;
        if (typeof parsed.volume === 'number') savedVolume = parsed.volume;
        if (typeof parsed.isMuted === 'boolean') savedMuted = parsed.isMuted;
        if (typeof parsed.sfxEnabled === 'boolean') savedSfx = parsed.sfxEnabled;
      }
    } catch {
      // Ignore storage errors
    }
    return {
      isPlaying: false,
      isMuted: savedMuted,
      volume: savedVolume,
      sfxEnabled: savedSfx,
      hasInteracted: false,
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        AUDIO_PREFS_KEY,
        JSON.stringify({
          volume: audio.volume,
          isMuted: audio.isMuted,
          sfxEnabled: audio.sfxEnabled,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [audio.volume, audio.isMuted, audio.sfxEnabled]);

  const setQualityTier = useCallback((tier: QualityTier) => {
    setQualityTierState(tier);
    try {
      localStorage.setItem(QUALITY_PREFS_KEY, tier);
    } catch {
      // Ignore
    }
  }, []);

  const openGateway = useCallback(() => {
    setHasOpenedGateway(true);
    try {
      sessionStorage.setItem(GATEWAY_STORAGE_KEY, 'true');
    } catch {
      // Ignore
    }
  }, []);

  const skipGateway = useCallback(() => {
    setHasOpenedGateway(true);
    try {
      sessionStorage.setItem(GATEWAY_STORAGE_KEY, 'true');
    } catch {
      // Ignore
    }
  }, []);

  const replayExperience = useCallback(() => {
    setHasOpenedGateway(false);
    try {
      sessionStorage.removeItem(GATEWAY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const startAudioFromGesture = useCallback(() => {
    setAudio((prev) => ({
      ...prev,
      isPlaying: true,
      hasInteracted: true,
    }));
  }, []);

  const togglePlay = useCallback(() => {
    setAudio((prev) => ({
      ...prev,
      isPlaying: !prev.isPlaying,
      hasInteracted: true,
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setAudio((prev) => ({
      ...prev,
      isMuted: !prev.isMuted,
      hasInteracted: true,
    }));
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setAudio((prev) => ({
      ...prev,
      volume: clamped,
      isMuted: clamped === 0 ? true : prev.isMuted && clamped > 0 ? false : prev.isMuted,
    }));
  }, []);

  const toggleSfx = useCallback(() => {
    setAudio((prev) => ({
      ...prev,
      sfxEnabled: !prev.sfxEnabled,
    }));
  }, []);

  const playChime = useCallback(
    (pitch: 'soft' | 'celebration' = 'soft') => {
      if (!audio.sfxEnabled || audio.isMuted || reducedMotion) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        const notes =
          pitch === 'celebration' ? [523.25, 659.25, 783.99] : [587.33, 880];

        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.04, now + idx * 0.08 + 0.04);
          gain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + idx * 0.08 + 0.65
          );
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.7);
        });
        setTimeout(() => {
          ctx.close().catch(() => {});
        }, 1200);
      } catch {
        // Ignore audio context restrictions
      }
    },
    [audio.sfxEnabled, audio.isMuted, reducedMotion]
  );

  const value = useMemo<WeddingContextValue>(
    () => ({
      hasOpenedGateway,
      openGateway,
      skipGateway,
      replayExperience,
      qualityTier,
      setQualityTier,
      reducedMotion,
      activeChapter,
      setActiveChapter,
      selectedBlessing,
      setSelectedBlessing,
      audio,
      togglePlay,
      startAudioFromGesture,
      toggleMute,
      setVolume,
      toggleSfx,
      playChime,
    }),
    [
      hasOpenedGateway,
      openGateway,
      skipGateway,
      replayExperience,
      qualityTier,
      setQualityTier,
      reducedMotion,
      activeChapter,
      selectedBlessing,
      audio,
      togglePlay,
      startAudioFromGesture,
      toggleMute,
      setVolume,
      toggleSfx,
      playChime,
    ]
  );

  return (
    <WeddingContext.Provider value={value}>{children}</WeddingContext.Provider>
  );
};

export function useWedding(): WeddingContextValue {
  const ctx = useContext(WeddingContext);
  if (!ctx) {
    throw new Error('useWedding must be used within WeddingProvider');
  }
  return ctx;
}
