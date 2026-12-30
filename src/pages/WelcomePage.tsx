import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/wedding';
import { useWedding } from '../store/WeddingContext';
import {
  CoupleIllustration,
  JhotiDivider,
  LuxuryStationeryFrame,
  PeacockPair,
  SacredInvocationCard,
} from '../components/decorative/OdiaOrnaments';
import {
  ShreeGaneshEmblem,
  ShreeJagannathBlessingSanctuary,
} from '../components/decorative/SacredEmblems';
import { TiltRoyalCard } from '../components/decorative/TiltRoyalCard';
import { WeddingCountdown } from '../components/interactions/WeddingCountdown';
import { PhotoOfTheDayCard } from '../components/interactions/PhotoOfTheDayCard';
import { triggerSubtleHaptic } from '../utilities/haptics';

interface WelcomePageProps {
  isOpeningGateway: boolean;
  onTriggerOpenGateway: () => void;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({
  isOpeningGateway,
  onTriggerOpenGateway,
}) => {
  const navigate = useNavigate();
  const {
    hasOpenedGateway,
    skipGateway,
    setActiveChapter,
    startAudioFromGesture,
    playChime,
    reducedMotion,
  } = useWedding();

  const goToPage = (slug: 'story' | 'events' | 'families' | 'family-tree' | 'gallery') => {
    setActiveChapter(slug);
    navigate(`/${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Opening Experience — Shree Ganesh ji Invocation + 3D Parting Royal Palace Doors
  if (!hasOpenedGateway) {
    return (
      <main
        className="relative z-20 flex min-h-[100dvh] flex-col items-center justify-between overflow-hidden px-4 py-8 text-center"
        style={{ perspective: '1400px' }}
      >
        {/* 3D Parting Royal Palace Doors (Left & Right) */}
        <motion.div
          aria-hidden="true"
          initial={{ rotateY: 0 }}
          animate={{ rotateY: isOpeningGateway ? -105 : 0 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
          className="pointer-events-none fixed inset-y-0 left-0 z-10 w-1/2 border-r-2 border-[#D8B46A]/65 bg-gradient-to-r from-[#2B0F1C] via-[#4A172B] to-[#3A1222] shadow-2xl"
        >
          <div className="h-full w-full border-4 border-[#D8B46A]/15" />
        </motion.div>

        <motion.div
          aria-hidden="true"
          initial={{ rotateY: 0 }}
          animate={{ rotateY: isOpeningGateway ? 105 : 0 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
          className="pointer-events-none fixed inset-y-0 right-0 z-10 w-1/2 border-l-2 border-[#D8B46A]/65 bg-gradient-to-l from-[#2B0F1C] via-[#4A172B] to-[#3A1222] shadow-2xl"
        >
          <div className="h-full w-full border-4 border-[#D8B46A]/15" />
        </motion.div>

        <div className="relative z-30 flex w-full max-w-4xl items-center justify-end">
          <button
            type="button"
            onClick={() => {
              triggerSubtleHaptic(10);
              skipGateway();
            }}
            className="rounded-full border border-[#D8B46A]/60 bg-[#2B0F1C]/80 px-4 py-1.5 text-xs font-medium tracking-wider text-[#FFF6E7] backdrop-blur-md transition hover:bg-[#581C2C]"
          >
            Skip Intro
          </button>
        </div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={
            isOpeningGateway
              ? { opacity: 0, scale: 1.06 }
              : { opacity: 1, scale: 1 }
          }
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative z-30 w-full max-w-md"
        >
          <TiltRoyalCard>
            <LuxuryStationeryFrame dark className="px-7 py-9 sm:px-10 sm:py-11">
              {/* Reverent Shree Ganesh ji Blessing on Entry */}
              <ShreeGaneshEmblem />

              <JhotiDivider light className="my-2.5" />

              <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#D8B46A]">
                An Invitation to a Royal Beginning
              </p>

              <h1 className="mt-2 font-script text-5xl text-[#FFF6E7] sm:text-6xl">
                {WEDDING_CONFIG.couple.displayNames}
              </h1>

              <p className="mt-2 font-display text-lg tracking-[0.2em] text-[#E6CEB3]">
                31 · 01 · 2027
              </p>

              <button
                type="button"
                disabled={isOpeningGateway}
                onClick={() => {
                  triggerSubtleHaptic([12, 30, 18]);
                  startAudioFromGesture();
                  playChime('celebration');
                  onTriggerOpenGateway();
                }}
                className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#E8C982] bg-gradient-to-r from-[#C5A059] via-[#E8C982] to-[#C5A059] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#2B0F1C] shadow-[0_0_24px_rgba(216,180,106,0.45)] transition hover:brightness-110 disabled:opacity-75"
              >
                <Sparkles size={16} />
                <span>
                  {isOpeningGateway
                    ? 'Opening Royal Doors...'
                    : 'Open Our Wedding Invitation'}
                </span>
              </button>
            </LuxuryStationeryFrame>
          </TiltRoyalCard>
        </motion.div>

        <p className="relative z-30 text-[11px] font-medium uppercase tracking-[0.26em] text-[#D8B46A]/90">
          {WEDDING_CONFIG.brand.themeName}
        </p>
      </main>
    );
  }

  const journeySections = [
    {
      slug: 'story' as const,
      eyebrow: 'Two Homes United',
      title: 'Our Story',
      odiaTitle: 'ଆମ କାହାଣୀ',
    },
    {
      slug: 'events' as const,
      eyebrow: '30 Jan – 3 Feb 2027',
      title: 'Wedding Events & Rituals',
      odiaTitle: 'ବିବାହ ଉତ୍ସବ',
    },
    {
      slug: 'families' as const,
      eyebrow: 'With Elders’ Blessings',
      title: 'Our Families',
      odiaTitle: 'ଆମ ପରିବାର',
    },
    {
      slug: 'family-tree' as const,
      eyebrow: 'Sacred Lineage',
      title: 'Our Family Tree',
      odiaTitle: 'ଆମ ବଂଶାବଳୀ',
    },
    {
      slug: 'gallery' as const,
      eyebrow: 'Shared Memories',
      title: 'Celebration Gallery',
      odiaTitle: 'ସ୍ମୃତିଚିତ୍ର ଗ୍ୟାଲେରୀ',
    },
  ];

  return (
    <section
      id="welcome"
      className="relative z-20 mx-auto max-w-4xl px-4 pb-12 sm:px-6"
    >
      {/* Serene Royal Editorial Hero */}
      <div className="flex min-h-[82dvh] flex-col items-center justify-center pb-8 pt-24 text-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75 }}
          className="w-full max-w-2xl"
        >
          <PeacockPair className="mx-auto mb-3" />

          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#17675F] sm:text-xs">
            Together with their beloved families
          </p>

          <h1 className="mt-3 font-script text-6xl text-[#581C2C] sm:text-8xl">
            {WEDDING_CONFIG.couple.displayNames}
          </h1>

          <p className="mt-3 font-display text-xl italic text-[#6A4C43] sm:text-2xl">
            “Two hearts, two families, one beautiful beginning.”
          </p>

          <JhotiDivider className="my-4" />

          <p className="inline-block rounded-full border border-[#C5A059]/75 bg-[#FFFDF9]/90 px-7 py-2 font-display text-lg font-semibold tracking-wider text-[#581C2C] shadow-sm">
            {WEDDING_CONFIG.primaryDate.display}
          </p>
        </motion.div>

        <div className="mt-10 flex flex-col items-center gap-1 text-[11px] font-medium uppercase tracking-[0.25em] text-[#6A4C43]">
          <span>Scroll to Explore</span>
          <ChevronDown size={18} className="animate-bounce text-[#C5A059]" />
        </div>
      </div>

      <div className="space-y-12">
        {/* Shree Jagannath Mahaprabhu Presence & Divine Blessings */}
        <ShreeJagannathBlessingSanctuary />

        {/* Sacred Vedic Invocation */}
        <SacredInvocationCard />

        {/* Original Couple Illustration */}
        <CoupleIllustration variant="welcome" />

        {/* Unfolding Family Invitation Panels with Tactile 3D Tilt */}
        <TiltRoyalCard>
          <LuxuryStationeryFrame className="p-7 text-center sm:p-11">
            <p className="font-odia text-base font-semibold text-[#A82D2D]">
              ଶୁଭ ବିବାହ ନିମନ୍ତ୍ରଣ
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#581C2C] sm:text-4xl">
              With Blessings &amp; Warmth
            </h2>

            <div className="mx-auto mt-5 max-w-2xl space-y-3 font-body text-sm leading-relaxed text-[#3E2924] sm:text-base">
              {WEDDING_CONFIG.invitationMessage.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>

            <JhotiDivider className="my-6" />

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#C5A059]/45 bg-[#FFF9EF]/90 p-6 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#17675F]">
                  Groom
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#581C2C]">
                  {WEDDING_CONFIG.couple.groom.firstName}{' '}
                  <span className="text-lg font-normal text-[#96683D]">
                    ({WEDDING_CONFIG.couple.groom.nickname})
                  </span>
                </h3>
                <p className="mt-2 text-xs italic text-[#6A4C43]">
                  {WEDDING_CONFIG.couple.groom.lineageLabel}
                </p>
                {WEDDING_CONFIG.couple.groom.parents.map((p) => (
                  <p
                    key={p}
                    className="font-display text-base font-semibold text-[#3E2924]"
                  >
                    {p}
                  </p>
                ))}
                <p className="mt-2 text-xs text-[#6A4C43]">
                  {WEDDING_CONFIG.couple.groom.residence}
                </p>
              </div>

              <div className="rounded-2xl border border-[#C5A059]/45 bg-[#FFF9EF]/90 p-6 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#A82D2D]">
                  Bride
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#581C2C]">
                  {WEDDING_CONFIG.couple.bride.firstName}{' '}
                  <span className="text-lg font-normal text-[#96683D]">
                    ({WEDDING_CONFIG.couple.bride.nickname})
                  </span>
                </h3>
                <p className="mt-2 text-xs italic text-[#6A4C43]">
                  {WEDDING_CONFIG.couple.bride.lineageLabel}
                </p>
                {WEDDING_CONFIG.couple.bride.parents.map((p) => (
                  <p
                    key={p}
                    className="font-display text-base font-semibold text-[#3E2924]"
                  >
                    {p}
                  </p>
                ))}
                <p className="mt-2 text-xs text-[#6A4C43]">
                  {WEDDING_CONFIG.couple.bride.residence}
                </p>
              </div>
            </div>
          </LuxuryStationeryFrame>
        </TiltRoyalCard>

        <WeddingCountdown />

        <PhotoOfTheDayCard />

        {/* Interactive Wedding Journey */}
        <LuxuryStationeryFrame className="p-7 sm:p-10">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#96683D]">
              Explore Our Invitation
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#581C2C]">
              Explore the Celebrations
            </h2>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {journeySections.map((ch) => (
              <button
                key={ch.slug}
                type="button"
                onClick={() => {
                  triggerSubtleHaptic(10);
                  playChime('soft');
                  goToPage(ch.slug);
                }}
                className="group flex items-center justify-between rounded-2xl border border-[#C5A059]/45 bg-[#FFF9EF]/90 p-5 text-left transition hover:-translate-y-0.5 hover:border-[#C5A059] hover:shadow-md"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#96683D]">
                    {ch.eyebrow}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[#581C2C]">
                    {ch.title}
                  </h3>
                  <p className="font-odia text-xs text-[#17675F]">
                    {ch.odiaTitle}
                  </p>
                </div>
                <ArrowRight
                  size={18}
                  className="text-[#C5A059] transition group-hover:translate-x-1"
                />
              </button>
            ))}
          </div>
        </LuxuryStationeryFrame>
      </div>
    </section>
  );
};
