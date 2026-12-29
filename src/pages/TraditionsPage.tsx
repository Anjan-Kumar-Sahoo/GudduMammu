import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/wedding';
import { useWedding } from '../store/WeddingContext';
import {
  JhotiDivider,
  LuxuryStationeryFrame,
} from '../components/decorative/OdiaOrnaments';
import { CeremonyActions } from '../components/interactions/CeremonyActions';
import { ChapterFooterNav } from '../components/navigation/ChapterFooterNav';
import { triggerSubtleHaptic } from '../utilities/haptics';

interface TraditionsPageProps {
  traditionStage: 0 | 1 | 2;
  onSelectStage: (stage: 0 | 1 | 2) => void;
}

export const TraditionsPage: React.FC<TraditionsPageProps> = ({
  traditionStage,
  onSelectStage,
}) => {
  const { setActiveChapter, playChime, reducedMotion } = useWedding();

  const traditions = WEDDING_CONFIG.ceremonies.filter(
    (c) => c.chapterSlug === 'traditions'
  );

  useEffect(() => {
    setActiveChapter('traditions');
  }, [setActiveChapter]);

  return (
    <main className="relative z-20 mx-auto max-w-4xl px-4 pb-12 sm:px-6">
      {/* Serene Editorial Hero */}
      <section className="flex min-h-[72dvh] flex-col items-center justify-center pb-8 pt-24 text-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="w-full max-w-xl"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#416A48] sm:text-xs">
            The Sacred Traditions of Odisha
          </p>

          <h1 className="mt-3 font-odia text-5xl font-bold text-[#A43C32] sm:text-6xl">
            ଶୁଭ ଆରମ୍ଭ
          </h1>
          <h2 className="mt-2 font-display text-4xl font-semibold text-[#3E2924] sm:text-5xl">
            Auspicious Beginnings
          </h2>
          <p className="mt-2 text-sm text-[#69443A] sm:text-base">
            Sunday, 31 January 2027 · Three sacred rituals leading to the mandap
          </p>
        </motion.div>

        <div className="mt-10 flex flex-col items-center gap-1 text-[11px] font-medium uppercase tracking-[0.25em] text-[#69443A]">
          <span>Scroll for Rituals</span>
          <ChevronDown size={18} className="animate-bounce text-[#A43C32]" />
        </div>
      </section>

      <LuxuryStationeryFrame className="px-6 py-9 text-center sm:px-10">
        <JhotiDivider className="my-2" />

        {/* Interactive Ritual Selector */}
        <div
          role="tablist"
          aria-label="Select a ritual"
          className="mt-4 grid gap-2.5 sm:grid-cols-3"
        >
          {traditions.map((ritual, idx) => {
            const stageIdx = idx as 0 | 1 | 2;
            const active = traditionStage === stageIdx;
            return (
              <button
                key={ritual.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  triggerSubtleHaptic(10);
                  playChime('soft');
                  onSelectStage(stageIdx);
                }}
                className={`rounded-2xl border px-4 py-3 text-center transition ${
                  active
                    ? 'border-[#A43C32] bg-[#A43C32] text-[#FFF6E7] shadow-md'
                    : 'border-[#CBA77C]/55 bg-[#FFF9EF]/90 text-[#3E2924] hover:border-[#A43C32]'
                }`}
              >
                <span className="block font-odia text-sm font-semibold">
                  {ritual.odiaTitle}
                </span>
                <span className="block font-display text-base font-semibold">
                  {ritual.title}
                </span>
                <span
                  className={`text-xs ${
                    active ? 'text-[#F3C6A2]' : 'text-[#69443A]'
                  }`}
                >
                  {ritual.timeDisplay}
                </span>
              </button>
            );
          })}
        </div>

        {/* Full Ritual Schedule */}
        <div className="mt-7 space-y-4 text-left">
          {traditions.map((ritual, idx) => {
            const isFocused = traditionStage === idx;
            return (
              <article
                key={ritual.id}
                onClick={() => onSelectStage(idx as 0 | 1 | 2)}
                className={`cursor-pointer rounded-2xl border p-5 transition sm:p-6 ${
                  isFocused
                    ? 'border-[#A43C32] bg-[#FFFDF9] shadow-md'
                    : 'border-[#CBA77C]/45 bg-[#FFF9EF]/80 hover:border-[#CBA77C]'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="font-odia text-lg font-semibold text-[#A43C32]">
                      {ritual.odiaTitle}
                    </span>
                    <h3 className="font-display text-2xl font-semibold text-[#3E2924]">
                      {ritual.title}
                    </h3>
                  </div>
                  <div className="rounded-full bg-[#F3C6A2]/45 px-3.5 py-1 text-xs font-semibold text-[#3E2924]">
                    {ritual.dateDisplay} · {ritual.timeDisplay} IST
                  </div>
                </div>

                <p className="mt-2 font-body text-sm leading-relaxed text-[#69443A]">
                  {ritual.description}
                </p>

                <div className="flex justify-start">
                  <CeremonyActions ceremony={ritual} />
                </div>
              </article>
            );
          })}
        </div>
      </LuxuryStationeryFrame>

      <ChapterFooterNav />
    </main>
  );
};
