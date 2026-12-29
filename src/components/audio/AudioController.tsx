import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { CHAPTER_MUSICAL_MOODS, PRIMARY_SOUNDTRACK } from '../../config/audio';
import { useWedding } from '../../store/WeddingContext';

export const AudioController: React.FC = () => {
  const {
    audio,
    activeChapter,
    hasOpenedGateway,
    togglePlay,
    toggleMute,
    setVolume,
    toggleSfx,
  } = useWedding();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const moodKey = hasOpenedGateway ? activeChapter : 'opening';
  const mood = CHAPTER_MUSICAL_MOODS[moodKey];

  // Mount single persistent audio element
  useEffect(() => {
    const el = new Audio(PRIMARY_SOUNDTRACK.src);
    el.loop = PRIMARY_SOUNDTRACK.loop;
    el.preload = 'none';
    el.volume = 0;
    audioRef.current = el;

    return () => {
      if (fadeIntervalRef.current) window.clearInterval(fadeIntervalRef.current);
      el.pause();
      el.src = '';
      audioRef.current = null;
    };
  }, []);

  // Sync play/pause & smooth volume fade
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    if (fadeIntervalRef.current) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }

    const targetVol = audio.isMuted ? 0 : audio.volume;

    if (audio.isPlaying) {
      el.play().catch(() => {
        // Browser blocked autoplay until explicit user gesture
      });
      fadeIntervalRef.current = window.setInterval(() => {
        if (!audioRef.current) return;
        const diff = targetVol - audioRef.current.volume;
        if (Math.abs(diff) < 0.03) {
          audioRef.current.volume = targetVol;
          if (fadeIntervalRef.current) {
            window.clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
        } else {
          audioRef.current.volume = Math.max(
            0,
            Math.min(1, audioRef.current.volume + diff * 0.25)
          );
        }
      }, 60);
    } else {
      fadeIntervalRef.current = window.setInterval(() => {
        if (!audioRef.current) return;
        if (audioRef.current.volume <= 0.03) {
          audioRef.current.volume = 0;
          audioRef.current.pause();
          if (fadeIntervalRef.current) {
            window.clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
        } else {
          audioRef.current.volume = Math.max(0, audioRef.current.volume - 0.05);
        }
      }, 50);
    }
  }, [audio.isPlaying, audio.isMuted, audio.volume]);

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-end gap-2 sm:bottom-6 sm:left-6">
      <div className="relative">
        {expanded && (
          <div
            role="dialog"
            aria-label="Music and sound settings"
            className="mb-3 w-72 rounded-2xl border border-[#C5A059]/60 bg-[#FFF6E7]/95 p-4 text-[#3E2924] shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-start justify-between gap-2 border-b border-[#C5A059]/25 pb-2.5">
              <div>
                <p className="font-display text-sm font-semibold tracking-wide text-[#581C2C]">
                  {PRIMARY_SOUNDTRACK.title}
                </p>
                <p className="text-[11px] text-[#6A4C43]">{mood.atmosphere}</p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close music panel"
                className="rounded-full px-2 py-0.5 text-xs text-[#6A4C43] hover:bg-[#C5A059]/15"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={audio.isPlaying ? 'Pause music' : 'Play music'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#581C2C] text-[#FFF6E7] transition hover:bg-[#A82D2D]"
              >
                {audio.isPlaying ? <Pause size={15} /> : <Play size={15} />}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={audio.isMuted ? 'Unmute music' : 'Mute music'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C5A059]/50 text-[#581C2C] transition hover:bg-[#C5A059]/15"
              >
                {audio.isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audio.isMuted ? 0 : audio.volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                aria-label="Music volume"
                className="h-1.5 w-full cursor-pointer accent-[#C5A059]"
              />
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#C5A059]/20 pt-2.5">
              <span className="flex items-center gap-1.5 text-xs text-[#6A4C43]">
                <Sparkles size={13} className="text-[#C5A059]" />
                Chime Sound Effects
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={audio.sfxEnabled}
                onClick={toggleSfx}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                  audio.sfxEnabled
                    ? 'bg-[#174C43] text-[#FFF6E7]'
                    : 'bg-[#D8B993]/40 text-[#3E2924]'
                }`}
              >
                {audio.sfxEnabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 rounded-full border border-[#C5A059]/65 bg-[#FFF6E7]/90 p-1.5 shadow-lg backdrop-blur-md">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={audio.isPlaying ? 'Pause wedding music' : 'Play wedding music'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#581C2C] text-[#FFF6E7] transition hover:bg-[#A82D2D]"
          >
            {audio.isPlaying ? <Pause size={15} /> : <Play size={15} />}
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-label="Open music controls"
            className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-[#3E2924] transition hover:bg-[#C5A059]/15"
          >
            <Music
              size={14}
              className={audio.isPlaying ? 'animate-pulse text-[#A82D2D]' : 'text-[#C5A059]'}
            />
            <span className="hidden sm:inline">
              {audio.isPlaying ? 'Playing' : 'Music'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
