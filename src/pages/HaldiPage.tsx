import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Flower2, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/wedding';
import { useWedding } from '../store/WeddingContext';
import {
  JhotiDivider,
  LuxuryStationeryFrame,
} from '../components/decorative/OdiaOrnaments';
import { CeremonyActions } from '../components/interactions/CeremonyActions';
import { ChapterFooterNav } from '../components/navigation/ChapterFooterNav';
import { triggerSubtleHaptic } from '../utilities/haptics';

interface HaldiPageProps {
  haldiBurst: boolean;
  onTriggerHaldiBurst: () => void;
}

export const HaldiPage: React.FC<HaldiPageProps> = ({
  haldiBurst,
  onTriggerHaldiBurst,
}) => {
  const { setActiveChapter, playChime, reducedMotion } = useWedding();
  const [bowlMessageVisible, setBowlMessageVisible] = useState(false);

  const haldiCeremony = WEDDING_CONFIG.ceremonies.find((c) => c.id === 'haldi')!;

  useEffect(() => {
    setActiveChapter('haldi');
  }, [setActiveChapter]);

  const handleBowlInteract = () => {
    triggerSubtleHaptic([12, 24]);
    playChime('celebration');
    setBowlMessageVisible(true);
    onTriggerHaldiBurst();
  };

  return (
    <main className="relative z-20 mx-auto max-w-3xl px-4 pb-12 sm:px-6">
      {/* Serene Editorial Hero */}
      <section className="flex min-h-[72dvh] flex-col items-center justify-center pb-8 pt-24 text-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="w-full max-w-xl"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#A85B35] sm:text-xs">
            Golden Blessings
          </p>

          <h1 className="mt-3 font-odia text-5xl font-bold text-[#A85B35] sm:text-6xl">
            {haldiCeremony.odiaTitle}
          </h1>
          <h2 className="mt-2 font-display text-4xl font-semibold text-[#3E2924] sm:text-5xl">
            {haldiCeremony.title}
          </h2>
          <p className="mt-2 font-display text-xl italic text-[#6B4229]">
            “{haldiCeremony.subtitle}”
          </p>
        </motion.div>

        <div className="mt-10 flex flex-col items-center gap-1 text-[11px] font-medium uppercase tracking-[0.25em] text-[#6B4229]">
          <span>Scroll for Details</span>
          <ChevronDown size={18} className="animate-bounce text-[#A85B35]" />
        </div>
      </section>

      <LuxuryStationeryFrame className="px-7 py-10 text-center sm:px-10">
        <div className="mx-auto max-w-md rounded-2xl border border-[#E7AC24]/45 bg-[#FFF9E6]/90 px-6 py-5">
          <p className="font-display text-xl font-semibold text-[#3E2924]">
            {haldiCeremony.dateDisplay}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-[#A85B35]">
            {haldiCeremony.timeDisplay} IST
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#6B4229] sm:text-sm">
            {haldiCeremony.description}
          </p>
        </div>

        <JhotiDivider className="my-5" />

        <div className="rounded-2xl border border-[#E7AC24]/50 bg-[#FFFDF7]/90 p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#A85B35]">
            Interactive Blessing
          </p>
          <p className="mt-1 text-xs text-[#6B4229] sm:text-sm">
            Tap below to release a gentle shower of golden marigold petals.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleBowlInteract}
              disabled={haldiBurst}
              className="inline-flex items-center gap-2 rounded-full bg-[#A85B35] px-5 py-2.5 text-sm font-medium text-[#FFF6E7] shadow-md transition hover:bg-[#8E4927] disabled:opacity-70"
            >
              <Sparkles size={16} className="text-[#FFE7A3]" />
              Golden Haldi Blessing
            </button>

            <button
              type="button"
              onClick={handleBowlInteract}
              disabled={haldiBurst}
              className="inline-flex items-center gap-2 rounded-full border border-[#A85B35]/60 bg-[#FFFDF7] px-5 py-2.5 text-sm font-medium text-[#A85B35] transition hover:bg-[#FFE7A3]/40 disabled:opacity-70"
            >
              <Flower2 size={16} />
              Shower Marigold Petals
            </button>
          </div>

          {bowlMessageVisible && (
            <p
              role="status"
              aria-live="polite"
              className="mt-4 font-display text-lg italic text-[#581C2C]"
            >
              “May their journey be filled with happiness and golden memories.”
            </p>
          )}
        </div>

        <CeremonyActions ceremony={haldiCeremony} />
      </LuxuryStationeryFrame>

      <ChapterFooterNav />
    </main>
  );
};
