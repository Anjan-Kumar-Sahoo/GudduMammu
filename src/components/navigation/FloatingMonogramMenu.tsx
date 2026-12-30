import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { WEDDING_CONFIG } from '../../config/wedding';
import { CHAPTER_PALETTES } from '../../config/theme';
import { useWedding } from '../../store/WeddingContext';
import type { ChapterSlug, QualityTier } from '../../types/wedding';
import { triggerSubtleHaptic } from '../../utilities/haptics';

export const FloatingMonogramMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { activeChapter, setActiveChapter, qualityTier, setQualityTier, playChime } = useWedding();

  const currentChapter =
    WEDDING_CONFIG.chapters.find((c) => c.slug === activeChapter) ??
    WEDDING_CONFIG.chapters[0];
  const palette = CHAPTER_PALETTES[activeChapter];

  const handleNavigate = (slug: ChapterSlug) => {
    triggerSubtleHaptic(10);
    playChime('soft');
    setOpen(false);
    setActiveChapter(slug);
    const el = document.getElementById(slug);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    const nextHash = slug === 'welcome' ? '/' : `/#${slug}`;
    window.history.replaceState(null, '', nextHash);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
      {/* Chapter Progress Pill */}
      <div
        className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[#C5A059]/55 px-3.5 py-1.5 shadow-md backdrop-blur-md"
        style={{
          backgroundColor: palette.isDarkHeader
            ? 'rgba(60, 25, 43, 0.85)'
            : 'rgba(255, 246, 231, 0.88)',
          color: palette.isDarkHeader ? '#FFF6E7' : '#3E2924',
        }}
      >
        <span className="font-display text-xs font-semibold tracking-widest uppercase sm:text-sm">
          {currentChapter.numberLabel}
        </span>
        <div className="hidden items-center gap-1 sm:flex" aria-hidden="true">
          {WEDDING_CONFIG.chapters.map((ch) => (
            <span
              key={ch.slug}
              className={`h-1.5 rounded-full transition-all ${
                ch.slug === activeChapter
                  ? 'w-5 bg-[#C5A059]'
                  : 'w-1.5 bg-[#C5A059]/35'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Floating S & S Monogram Menu */}
      <div className="pointer-events-auto relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Open chapter navigation menu"
          className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#C5A059] bg-[#581C2C] font-display text-sm font-semibold tracking-wider text-[#FFF6E7] shadow-lg transition hover:scale-105 hover:bg-[#651D32]"
        >
          {open ? <X size={18} /> : WEDDING_CONFIG.couple.monogram}
        </button>

        {open && (
          <nav
            aria-label="Wedding chapters"
            className="absolute right-0 mt-3 w-72 rounded-3xl border border-[#C5A059]/70 bg-[#FFF6E7]/95 p-4 text-[#3E2924] shadow-2xl backdrop-blur-lg"
          >
            <div className="border-b border-[#C5A059]/25 pb-2.5 text-center">
              <p className="font-script text-2xl text-[#581C2C]">
                {WEDDING_CONFIG.couple.displayNames}
              </p>
              <p className="text-[11px] uppercase tracking-widest text-[#96683D]">
                {WEDDING_CONFIG.primaryDate.display}
              </p>
            </div>

            <ul className="mt-3 space-y-1.5">
              {WEDDING_CONFIG.chapters.map((ch) => {
                const active = ch.slug === activeChapter;
                return (
                  <li key={ch.slug}>
                    <button
                      type="button"
                      onClick={() => handleNavigate(ch.slug)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition ${
                        active
                          ? 'bg-[#581C2C] text-[#FFF6E7]'
                          : 'hover:bg-[#C5A059]/15 text-[#3E2924]'
                      }`}
                    >
                      <div>
                        <span className="block font-display text-sm font-semibold">
                          {ch.title}
                        </span>
                        <span
                          className={`font-odia text-xs ${
                            active ? 'text-[#E2B850]' : 'text-[#96683D]'
                          }`}
                        >
                          {ch.odiaTitle}
                        </span>
                      </div>
                      <span className="text-[11px] opacity-75">
                        0{ch.index}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Visual Quality Selector */}
            <div className="mt-4 border-t border-[#C5A059]/25 pt-3">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#6A4C43]">
                <Sparkles size={12} className="text-[#C5A059]" />
                Visual Effects
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['high', 'balanced', 'lightweight'] as QualityTier[]).map(
                  (tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setQualityTier(tier)}
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-medium capitalize transition ${
                        qualityTier === tier
                          ? 'bg-[#174C43] text-[#FFF6E7]'
                          : 'bg-[#D8B993]/30 text-[#3E2924] hover:bg-[#D8B993]/50'
                      }`}
                    >
                      {tier === 'lightweight' ? 'Light' : tier}
                    </button>
                  )
                )}
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};
