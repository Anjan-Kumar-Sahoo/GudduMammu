import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Heart, MapPin, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/wedding';
import { useWedding } from '../store/WeddingContext';
import {
  CoupleIllustration,
  JhotiDivider,
  LuxuryStationeryFrame,
} from '../components/decorative/OdiaOrnaments';
import { CeremonyActions } from '../components/interactions/CeremonyActions';
import { DigitalBlessingsPanel } from '../components/interactions/DigitalBlessingsPanel';
import { triggerSubtleHaptic } from '../utilities/haptics';

interface WeddingPageProps {
  blessingActive: boolean;
  onShowerBlessings: () => void;
}

export const WeddingPage: React.FC<WeddingPageProps> = ({
  blessingActive,
  onShowerBlessings,
}) => {
  const { playChime, reducedMotion } = useWedding();
  const [blessingRevealed, setBlessingRevealed] = useState(false);

  const weddingCeremony = WEDDING_CONFIG.ceremonies.find(
    (c) => c.id === 'wedding'
  )!;

  const handleShower = () => {
    triggerSubtleHaptic([15, 30, 15]);
    playChime('celebration');
    setBlessingRevealed(true);
    onShowerBlessings();
  };

  return (
    <section
      id="wedding"
      className="relative z-20 mx-auto max-w-4xl px-4 pb-12 text-[#FFF6E7] sm:px-6"
    >
      {/* Subtle dark royal maroon backdrop for strong contrast across section boundaries */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 inset-y-4 -z-10 rounded-[2.5rem] bg-gradient-to-b from-[#4A1B31]/90 via-[#3C192B]/95 to-[#2B0F1C]/90 shadow-2xl sm:inset-x-2"
      />
      {/* Serene Royal Maroon & Gold Hero */}
      <div className="flex min-h-[75dvh] flex-col items-center justify-center pb-8 pt-24 text-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75 }}
          className="w-full max-w-xl"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D8B46A] sm:text-xs">
            Two Souls, One Sacred Journey
          </p>

          <h1 className="mt-3 font-odia text-4xl font-bold text-[#D8B46A] sm:text-6xl">
            {weddingCeremony.odiaTitle}
          </h1>
          <h2 className="mt-2 font-display text-4xl font-semibold text-[#FFF6E7] sm:text-5xl">
            {weddingCeremony.title}
          </h2>

          <div className="mx-auto mt-6 inline-block rounded-2xl border border-[#D8B46A]/65 bg-[#3A1222]/75 px-7 py-3.5 backdrop-blur-sm">
            <p className="font-display text-2xl font-bold tracking-[0.3em] text-[#D8B46A] sm:text-3xl">
              {WEDDING_CONFIG.primaryDate.numericDisplay}
            </p>
            <p className="mt-1 text-xs uppercase tracking-widest text-[#E6CEB3]">
              {weddingCeremony.dateDisplay} · {weddingCeremony.timeDisplay} IST
            </p>
          </div>
        </motion.div>

        <div className="mt-10 flex flex-col items-center gap-1 text-[11px] font-medium uppercase tracking-[0.25em] text-[#E6CEB3]">
          <span>Scroll for Details</span>
          <ChevronDown size={18} className="animate-bounce text-[#D8B46A]" />
        </div>
      </div>

      <div className="space-y-10">
        <LuxuryStationeryFrame dark className="px-7 py-10 text-center sm:px-10">
          <p className="mx-auto max-w-xl font-body text-sm leading-relaxed text-[#E6CEB3] sm:text-base">
            {weddingCeremony.description}
          </p>

          <JhotiDivider light className="my-5" />

          <CoupleIllustration variant="wedding" />

          <div className="mt-7 rounded-2xl border border-[#D8B46A]/45 bg-[#581C2C]/45 p-6">
            <button
              type="button"
              onClick={handleShower}
              disabled={blessingActive}
              className="inline-flex items-center gap-2 rounded-full bg-[#D8B46A] px-6 py-3 text-sm font-semibold text-[#2A0E1B] shadow-lg transition hover:bg-[#E8C982] disabled:opacity-75"
            >
              <Sparkles size={16} />
              Shower Your Blessings
            </button>

            {blessingRevealed && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 flex flex-col items-center gap-1"
              >
                <Heart size={18} className="text-[#E4A052]" fill="#E4A052" />
                <p className="font-display text-lg italic text-[#FFF6E7]">
                  “May love, happiness and togetherness fill every chapter of
                  their lives.”
                </p>
              </div>
            )}
          </div>

          <div className="mx-auto mt-7 max-w-lg rounded-2xl border border-[#D8B46A]/45 bg-[#4A172B]/65 px-6 py-5">
            <p className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#D8B46A]">
              <MapPin size={14} />
              Wedding Venue
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-[#FFF6E7]">
              {weddingCeremony.venue.name}
            </p>
            <p className="mt-0.5 text-sm text-[#E6CEB3]">
              {weddingCeremony.venue.address}
            </p>
          </div>

          <CeremonyActions ceremony={weddingCeremony} showShare dark />
        </LuxuryStationeryFrame>

        <DigitalBlessingsPanel dark />
      </div>
    </section>
  );
};
