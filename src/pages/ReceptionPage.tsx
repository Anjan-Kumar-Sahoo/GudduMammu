import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Home, MapPin, RotateCcw } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/wedding';
import { useWedding } from '../store/WeddingContext';
import {
  JhotiDivider,
  LuxuryStationeryFrame,
  MonogramSeal,
} from '../components/decorative/OdiaOrnaments';
import { CeremonyActions } from '../components/interactions/CeremonyActions';
import { triggerSubtleHaptic } from '../utilities/haptics';

export const ReceptionPage: React.FC = () => {
  const { setActiveChapter, replayExperience, playChime, reducedMotion } =
    useWedding();

  const receptionCeremony = WEDDING_CONFIG.ceremonies.find(
    (c) => c.id === 'reception'
  )!;

  const handleReturnWelcome = () => {
    triggerSubtleHaptic(10);
    playChime('soft');
    setActiveChapter('welcome');
    const el = document.getElementById('welcome');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.history.replaceState(null, '', '/');
  };

  const handleReplay = () => {
    triggerSubtleHaptic(14);
    playChime('celebration');
    setActiveChapter('welcome');
    replayExperience();
    window.history.replaceState(null, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="reception"
      className="relative z-20 mx-auto max-w-4xl px-4 pb-12 sm:px-6"
    >
      {/* Serene Daylight Reception Hero */}
      <div className="flex min-h-[72dvh] flex-col items-center justify-center pb-8 pt-24 text-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="w-full max-w-xl"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#205B4C] sm:text-xs">
            A Royal Celebration of Togetherness
          </p>

          <h1 className="mt-3 font-odia text-5xl font-bold text-[#205B4C] sm:text-6xl">
            {receptionCeremony.odiaTitle}
          </h1>
          <h2 className="mt-2 font-display text-4xl font-semibold text-[#3E2924] sm:text-5xl">
            {receptionCeremony.title}
          </h2>

          <p className="mt-2 font-display text-xl italic text-[#96683D] sm:text-2xl">
            “An Afternoon of Love, Laughter &amp; Celebration”
          </p>
        </motion.div>

        <div className="mt-10 flex flex-col items-center gap-1 text-[11px] font-medium uppercase tracking-[0.25em] text-[#205B4C]">
          <span>Scroll for Details</span>
          <ChevronDown size={18} className="animate-bounce text-[#205B4C]" />
        </div>
      </div>

      <div className="space-y-10">
        <LuxuryStationeryFrame className="px-7 py-10 text-center sm:px-10">
          <p className="mx-auto max-w-xl font-body text-sm leading-relaxed text-[#5C443D] sm:text-base">
            {receptionCeremony.description}
          </p>

          <JhotiDivider className="my-5" />

          <div className="mx-auto max-w-lg rounded-2xl border border-[#C99B85]/45 bg-[#FFFDF9]/90 px-6 py-5">
            <p className="font-display text-xl font-semibold text-[#3E2924]">
              {receptionCeremony.dateDisplay}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#205B4C]">
              {receptionCeremony.timeDisplay} IST
            </p>

            <div className="mt-3 border-t border-[#C99B85]/30 pt-3">
              <p className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#96683D]">
                <MapPin size={14} />
                Reception Venue
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#3E2924]">
                {receptionCeremony.venue.name}
              </p>
              <p className="text-sm text-[#5C443D]">
                {receptionCeremony.venue.address}
              </p>
            </div>
          </div>

          <CeremonyActions ceremony={receptionCeremony} showShare />
        </LuxuryStationeryFrame>

        {/* Final Thank You & VIP Credit */}
        <LuxuryStationeryFrame className="px-7 py-11 text-center sm:px-10">
          <MonogramSeal size="md" dark />

          <h2 className="mt-4 font-odia text-3xl font-bold text-[#A82D2D] sm:text-4xl">
            ଧନ୍ୟବାଦ
          </h2>
          <p className="font-display text-3xl font-semibold text-[#581C2C]">
            Thank You
          </p>

          <p className="mx-auto mt-4 max-w-xl font-body text-base italic leading-relaxed text-[#3E2924]">
            “Your presence is our greatest joy, and your blessings are our most
            precious gift.”
          </p>

          <div className="mt-5 font-display text-lg text-[#581C2C]">
            <p>{WEDDING_CONFIG.hosts.signOff}</p>
            <p className="font-semibold">{WEDDING_CONFIG.couple.displayNames}</p>
            <p className="text-base text-[#3E2924]">
              {WEDDING_CONFIG.hosts.names}
            </p>
            <p className="text-sm italic text-[#6A4C43]">
              {WEDDING_CONFIG.hosts.familyLine}
            </p>
          </div>

          <JhotiDivider className="my-5" />

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#96683D]">
              With Warmest Regards From
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#3E2924]">
              {WEDDING_CONFIG.acknowledgements.join(' · ')} &amp; the entire Sahu
              family
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReturnWelcome}
              className="inline-flex items-center gap-2 rounded-full border border-[#C5A059] px-5 py-2.5 text-sm font-medium text-[#3E2924] transition hover:bg-[#C5A059]/15"
            >
              <Home size={15} />
              Return to Welcome
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-2 rounded-full border border-[#205B4C]/60 px-5 py-2.5 text-sm font-medium text-[#205B4C] transition hover:bg-[#205B4C]/10"
            >
              <RotateCcw size={15} />
              Replay the Experience
            </button>
          </div>

          <p className="mt-8 border-t border-[#C5A059]/25 pt-5 text-xs text-[#6A4C43]">
            Made by{' '}
            <a
              href={WEDDING_CONFIG.brand.studioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#581C2C] underline decoration-[#C5A059]/60 underline-offset-4 hover:text-[#A82D2D]"
            >
              {WEDDING_CONFIG.brand.studioName}
            </a>
          </p>
        </LuxuryStationeryFrame>
      </div>
    </section>
  );
};
