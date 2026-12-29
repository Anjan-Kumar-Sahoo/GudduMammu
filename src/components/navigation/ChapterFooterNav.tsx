import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { WEDDING_CONFIG } from '../../config/wedding';
import { CHAPTER_PALETTES } from '../../config/theme';
import { useWedding } from '../../store/WeddingContext';
import { triggerSubtleHaptic } from '../../utilities/haptics';

export const ChapterFooterNav: React.FC = () => {
  const navigate = useNavigate();
  const { activeChapter, playChime } = useWedding();

  const current =
    WEDDING_CONFIG.chapters.find((c) => c.slug === activeChapter) ??
    WEDDING_CONFIG.chapters[0];
  const palette = CHAPTER_PALETTES[activeChapter];

  const go = (route: string) => {
    triggerSubtleHaptic(12);
    playChime('soft');
    navigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      aria-label="Chapter pagination"
      className="mx-auto mt-10 flex max-w-2xl flex-col items-center gap-4 pb-20 pt-4 sm:pb-16"
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        {current.prevRoute ? (
          <button
            type="button"
            onClick={() => go(current.prevRoute!)}
            className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/70 px-5 py-2.5 text-sm font-medium transition hover:bg-[#C5A059]/15"
            style={{ color: palette.text }}
          >
            <ArrowLeft size={16} />
            Previous Chapter
          </button>
        ) : (
          <span />
        )}

        {current.nextRoute && current.ctaToNext && (
          <button
            type="button"
            onClick={() => go(current.nextRoute!)}
            className="inline-flex items-center gap-2 rounded-full bg-[#581C2C] px-6 py-3 text-sm font-medium text-[#FFF6E7] shadow-lg transition hover:bg-[#A82D2D]"
          >
            <span>{current.ctaToNext}</span>
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </nav>
  );
};
