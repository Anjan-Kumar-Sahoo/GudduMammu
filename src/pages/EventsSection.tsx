import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Flower2,
  Heart,
  MapPin,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { WEDDING_CONFIG } from '../config/wedding';
import { useWedding } from '../store/WeddingContext';
import {
  CoupleIllustration,
  JhotiDivider,
  LuxuryStationeryFrame,
  MonogramSeal,
} from '../components/decorative/OdiaOrnaments';
import {
  KalingaTempleCrest,
  PattachitraBorderBand,
} from '../components/decorative/PattachitraPatterns';
import { CeremonyActions } from '../components/interactions/CeremonyActions';
import { DigitalBlessingsPanel } from '../components/interactions/DigitalBlessingsPanel';
import { triggerSubtleHaptic } from '../utilities/haptics';

interface EventsSectionProps {
  haldiBurst: boolean;
  onTriggerHaldiBurst: () => void;
  weddingBlessingActive: boolean;
  onShowerBlessings: () => void;
}

type EventFilter = 'all' | 'haldi' | 'traditions' | 'wedding' | 'reception';

const FILTER_TABS: { id: EventFilter; label: string; odia: string }[] = [
  { id: 'all', label: 'All Events', odia: 'ସମସ୍ତ' },
  { id: 'haldi', label: 'Haldi', odia: 'ହଳଦୀ' },
  { id: 'traditions', label: 'Traditions', odia: 'ଶୁଭ ଆରମ୍ଭ' },
  { id: 'wedding', label: 'Wedding', odia: 'ବିବାହ' },
  { id: 'reception', label: 'Reception', odia: 'ପ୍ରୀତିଭୋଜନ' },
];

export const EventsSection: React.FC<EventsSectionProps> = ({
  haldiBurst,
  onTriggerHaldiBurst,
  weddingBlessingActive,
  onShowerBlessings,
}) => {
  const navigate = useNavigate();
  const { setActiveChapter, replayExperience, playChime, reducedMotion } =
    useWedding();

  const [filter, setFilter] = useState<EventFilter>('all');
  const [bowlMessageVisible, setBowlMessageVisible] = useState(false);
  const [blessingRevealed, setBlessingRevealed] = useState(false);

  const haldi = WEDDING_CONFIG.ceremonies.find((c) => c.id === 'haldi')!;
  const traditions = WEDDING_CONFIG.ceremonies.filter(
    (c) => c.chapterSlug === 'traditions'
  );
  const wedding = WEDDING_CONFIG.ceremonies.find((c) => c.id === 'wedding')!;
  const reception = WEDDING_CONFIG.ceremonies.find(
    (c) => c.id === 'reception'
  )!;

  const showHaldi = filter === 'all' || filter === 'haldi';
  const showTraditions = filter === 'all' || filter === 'traditions';
  const showWedding = filter === 'all' || filter === 'wedding';
  const showReception = filter === 'all' || filter === 'reception';

  const handleHaldiBlessing = () => {
    triggerSubtleHaptic([12, 24]);
    playChime('celebration');
    setBowlMessageVisible(true);
    onTriggerHaldiBurst();
  };

  const handleShower = () => {
    triggerSubtleHaptic([15, 30, 15]);
    playChime('celebration');
    setBlessingRevealed(true);
    onShowerBlessings();
  };

  const handleReplay = () => {
    triggerSubtleHaptic(14);
    playChime('celebration');
    setActiveChapter('welcome');
    replayExperience();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="events"
      className="relative z-20 mx-auto max-w-5xl scroll-mt-20 px-4 pb-16 pt-24 sm:px-6"
    >
      {/* Temple Maroon Banner Header */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="overflow-hidden rounded-3xl border border-[#C5A059]/60 bg-gradient-to-b from-[#4A172B] via-[#3A1222] to-[#2B0F1C] text-center text-[#FFF6E7] shadow-xl"
      >
        <div className="px-6 py-10 sm:py-12">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E8C982]">
            <Calendar size={13} />
            30 Jan – 3 Feb 2027 · Complete Schedule
          </p>
          <h2 className="mt-2 font-odia text-4xl font-bold text-[#E8C982] sm:text-5xl">
            ବିବାହ ଉତ୍ସବ
          </h2>
          <h3 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
            Wedding Events &amp; Rituals
          </h3>
          <p className="mx-auto mt-2 max-w-xl font-display text-lg italic text-[#E6CEB3]">
            Every auspicious ceremony from golden Haldi to the Reception feast
          </p>
        </div>
        <PattachitraBorderBand variant="gold-on-maroon" />
      </motion.div>

      {/* Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter wedding events"
        className="mt-6 flex flex-wrap items-center justify-center gap-2"
      >
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                triggerSubtleHaptic(8);
                playChime('soft');
                setFilter(tab.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[#C5A059] bg-[#581C2C] text-[#FFF6E7] shadow-sm'
                  : 'border-[#C5A059]/50 bg-[#FFFDF9]/90 text-[#3E2924] hover:border-[#581C2C]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-odia text-[10px] ${
                  active ? 'text-[#E8C982]' : 'text-[#96683D]'
                }`}
              >
                {tab.odia}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 space-y-8">
        {/* 1. Haldi Ceremony */}
        {showHaldi && (
          <div id="haldi" className="scroll-mt-24">
            <LuxuryStationeryFrame className="p-6 text-center sm:p-9">
              <p className="inline-block rounded-full bg-[#FBE09C] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#6B4229]">
                Day 1 · Golden Blessings
              </p>
              <h4 className="mt-2 font-odia text-3xl font-bold text-[#A85B35] sm:text-4xl">
                {haldi.odiaTitle}
              </h4>
              <h5 className="font-display text-2xl font-bold text-[#3E2924] sm:text-3xl">
                {haldi.title}
              </h5>
              <p className="mt-1 font-display text-base italic text-[#6B4229]">
                “{haldi.subtitle}”
              </p>

              <div className="mx-auto mt-4 max-w-xl rounded-2xl border border-[#E7AC24]/50 bg-[#FFF9E6] px-5 py-4">
                <p className="font-display text-lg font-semibold text-[#3E2924]">
                  {haldi.dateDisplay} ·{' '}
                  <span className="text-[#A85B35]">{haldi.timeDisplay} IST</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6B4229] sm:text-sm">
                  {haldi.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleHaldiBlessing}
                  disabled={haldiBurst}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#A85B35] px-4 py-2 text-xs font-semibold text-[#FFF6E7] shadow-sm transition hover:bg-[#8E4927] disabled:opacity-70"
                >
                  <Sparkles size={14} className="text-[#FFE7A3]" />
                  Golden Haldi Blessing
                </button>
                <button
                  type="button"
                  onClick={handleHaldiBlessing}
                  disabled={haldiBurst}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A85B35]/60 bg-[#FFFDF7] px-4 py-2 text-xs font-semibold text-[#A85B35] transition hover:bg-[#FFE7A3]/40 disabled:opacity-70"
                >
                  <Flower2 size={14} />
                  Shower Marigold Petals
                </button>
              </div>

              {bowlMessageVisible && (
                <p
                  role="status"
                  aria-live="polite"
                  className="mt-3 font-display text-base italic text-[#581C2C]"
                >
                  “May their journey be filled with happiness and golden
                  memories.”
                </p>
              )}

              <CeremonyActions ceremony={haldi} />
            </LuxuryStationeryFrame>
          </div>
        )}

        {/* 2. Sacred Traditions of Odisha (3 Rituals) */}
        {showTraditions && (
          <div id="traditions" className="scroll-mt-24">
            <LuxuryStationeryFrame className="p-6 sm:p-9">
              <div className="text-center">
                <p className="inline-block rounded-full bg-[#F3C6A2]/70 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#69443A]">
                  Day 2 Morning · Sacred Rituals of Odisha
                </p>
                <h4 className="mt-2 font-odia text-3xl font-bold text-[#A43C32] sm:text-4xl">
                  ଶୁଭ ଆରମ୍ଭ
                </h4>
                <h5 className="font-display text-2xl font-bold text-[#3E2924] sm:text-3xl">
                  Auspicious Beginnings
                </h5>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {traditions.map((ritual) => (
                  <article
                    key={ritual.id}
                    className="flex flex-col rounded-2xl border border-[#CBA77C]/55 bg-[#FFF9EF] p-5 text-left"
                  >
                    <span className="font-odia text-lg font-semibold text-[#A43C32]">
                      {ritual.odiaTitle}
                    </span>
                    <h6 className="font-display text-xl font-bold text-[#3E2924]">
                      {ritual.title}
                    </h6>
                    <p className="mt-1 inline-block w-fit rounded-full bg-[#F3C6A2]/45 px-3 py-0.5 text-[11px] font-semibold text-[#3E2924]">
                      {ritual.timeDisplay} IST
                    </p>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#69443A]">
                      {ritual.description}
                    </p>
                    <CeremonyActions ceremony={ritual} />
                  </article>
                ))}
              </div>
            </LuxuryStationeryFrame>
          </div>
        )}

        {/* 3. Main Wedding & Panigrahana (Royal Maroon Centerpiece) */}
        {showWedding && (
          <div id="wedding" className="scroll-mt-24 space-y-6">
              <LuxuryStationeryFrame
                dark
                className="overflow-hidden bg-gradient-to-b from-[#4E162B] via-[#3A1222] to-[#240A15] px-6 py-10 text-center text-[#FFF6E7] sm:px-10 sm:py-12"
              >
                <p className="inline-block rounded-full border border-[#E8C982]/70 bg-[#E8C982]/15 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E8C982]">
                  The Sacred Union · Two Souls, One Journey
                </p>

                <h4 className="mt-3 font-odia text-4xl font-bold text-[#E8C982] sm:text-5xl">
                  {wedding.odiaTitle}
                </h4>
                <h5 className="mt-1 font-display text-3xl font-bold text-[#FFF6E7] sm:text-5xl">
                  {wedding.title}
                </h5>

                <div className="mx-auto mt-5 inline-block rounded-2xl border border-[#E8C982]/70 bg-[#1E0812]/90 px-7 py-3.5 shadow-lg">
                  <p className="font-display text-2xl font-bold tracking-[0.28em] text-[#E8C982] sm:text-3xl">
                    {WEDDING_CONFIG.primaryDate.numericDisplay}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-widest text-[#F5E6CC]">
                    {wedding.dateDisplay} · {wedding.timeDisplay} IST
                  </p>
                </div>

                <p className="mx-auto mt-5 max-w-xl font-body text-sm leading-relaxed text-[#F5E6CC] sm:text-base">
                  {wedding.description}
                </p>

                <JhotiDivider light className="my-6" />

                <CoupleIllustration variant="wedding" />

                <div className="mx-auto mt-7 max-w-lg rounded-2xl border border-[#E8C982]/55 bg-[#1E0812]/80 px-6 py-5 shadow-lg">
                  <p className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#E8C982]">
                    <MapPin size={14} />
                    Wedding Venue
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#FFF6E7]">
                    {wedding.venue.name}
                  </p>
                  <p className="mt-1 text-sm text-[#F5E6CC]">
                    {wedding.venue.address}
                  </p>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={handleShower}
                    disabled={weddingBlessingActive}
                    className="inline-flex items-center gap-2 rounded-full border border-[#F3D999] bg-gradient-to-r from-[#C5A059] via-[#E8C982] to-[#C5A059] px-7 py-3 text-sm font-bold text-[#2A0E1B] shadow-lg transition hover:brightness-110 disabled:opacity-75"
                  >
                    <Sparkles size={15} />
                    Shower Your Blessings
                  </button>
                  {blessingRevealed && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="mt-3 flex items-center justify-center gap-1.5 font-display text-lg italic text-[#FFF6E7]"
                    >
                      <Heart size={16} className="text-[#E4A052]" fill="#E4A052" />
                      “May love, happiness and togetherness fill every chapter.”
                    </p>
                  )}
                </div>

                <CeremonyActions ceremony={wedding} showShare dark />
              </LuxuryStationeryFrame>

            <DigitalBlessingsPanel dark />
          </div>
        )}

        {/* 4. Reception & Warm Thank You */}
        {showReception && (
          <div id="reception" className="scroll-mt-24 space-y-6">
            <LuxuryStationeryFrame className="p-6 text-center sm:p-9">
              <p className="inline-block rounded-full bg-[#205B4C]/15 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#205B4C]">
                Day 3 · A Royal Celebration of Togetherness
              </p>
              <h4 className="mt-2 font-odia text-3xl font-bold text-[#205B4C] sm:text-4xl">
                {reception.odiaTitle}
              </h4>
              <h5 className="font-display text-2xl font-bold text-[#3E2924] sm:text-3xl">
                {reception.title}
              </h5>
              <p className="mt-1 font-display text-base italic text-[#96683D]">
                “{reception.subtitle}”
              </p>

              <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#5C443D] sm:text-sm">
                {reception.description}
              </p>

              <div className="mx-auto mt-5 max-w-lg rounded-2xl border border-[#C99B85]/50 bg-[#FFFDF9] px-6 py-4">
                <p className="font-display text-lg font-semibold text-[#3E2924]">
                  {reception.dateDisplay} ·{' '}
                  <span className="text-[#205B4C]">
                    {reception.timeDisplay} IST
                  </span>
                </p>
                <div className="mt-2.5 border-t border-[#C99B85]/30 pt-2.5">
                  <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#96683D]">
                    <MapPin size={13} />
                    Reception Venue
                  </p>
                  <p className="mt-0.5 font-display text-xl font-semibold text-[#3E2924]">
                    {reception.venue.name}
                  </p>
                  <p className="text-xs text-[#5C443D]">
                    {reception.venue.address}
                  </p>
                </div>
              </div>

              <CeremonyActions ceremony={reception} showShare />
            </LuxuryStationeryFrame>

            {/* Thank You Card */}
            <LuxuryStationeryFrame className="px-6 py-8 text-center sm:px-10">
              <MonogramSeal size="md" dark />
              <h4 className="mt-3 font-odia text-2xl font-bold text-[#A82D2D] sm:text-3xl">
                ଧନ୍ୟବାଦ
              </h4>
              <p className="font-display text-2xl font-semibold text-[#581C2C]">
                Thank You
              </p>
              <p className="mx-auto mt-2 max-w-lg text-sm italic text-[#3E2924]">
                “Your presence is our greatest joy, and your blessings are our
                most precious gift.”
              </p>
              <div className="mt-4 font-display text-base text-[#581C2C]">
                <p>{WEDDING_CONFIG.hosts.signOff}</p>
                <p className="font-semibold">
                  {WEDDING_CONFIG.couple.displayNames}
                </p>
                <p className="text-sm text-[#3E2924]">
                  {WEDDING_CONFIG.hosts.names}
                </p>
              </div>
              <button
                type="button"
                onClick={handleReplay}
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#205B4C]/60 px-5 py-2 text-xs font-semibold text-[#205B4C] transition hover:bg-[#205B4C]/10"
              >
                <RotateCcw size={14} />
                Replay the Experience
              </button>
            </LuxuryStationeryFrame>
          </div>
        )}
      </div>

      <KalingaTempleCrest className="mt-10" />
    </section>
  );
};
