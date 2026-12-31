import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Users } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/wedding';
import { useWedding } from '../store/WeddingContext';
import { LuxuryStationeryFrame } from '../components/decorative/OdiaOrnaments';
import {
  KalingaTempleCrest,
  PattachitraBorderBand,
} from '../components/decorative/PattachitraPatterns';
import { CoupleHumanLogo } from '../components/decorative/CoupleHumanLogo';
import { triggerSubtleHaptic } from '../utilities/haptics';

export const FamiliesSection: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveChapter, playChime, reducedMotion } = useWedding();
  const { groom, bride } = WEDDING_CONFIG.couple;

  const goToFamilyTree = () => {
    triggerSubtleHaptic(10);
    playChime('soft');
    setActiveChapter('family-tree');
    navigate('/family-tree');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="families"
      className="relative z-20 mx-auto max-w-5xl scroll-mt-20 px-4 pb-16 pt-24 sm:px-6"
    >
      {/* Temple Maroon Section Header */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="overflow-hidden rounded-3xl border border-[#C5A059]/60 bg-gradient-to-b from-[#4A172B] via-[#3A1222] to-[#2B0F1C] text-center text-[#FFF6E7] shadow-xl"
      >
        <div className="px-6 py-10 sm:py-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E8C982]">
            Two Families Becoming One
          </p>
          <h2 className="mt-2 font-odia text-4xl font-bold text-[#E8C982] sm:text-5xl">
            ଆମ ପରିବାର
          </h2>
          <h3 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
            Our Families
          </h3>
          <p className="mx-auto mt-2 max-w-xl font-display text-lg italic text-[#E6CEB3]">
            With endless gratitude to our parents, elders, and beloved relatives
          </p>
        </div>
        <PattachitraBorderBand variant="gold-on-maroon" />
      </motion.div>

      <div className="mt-8 space-y-8">
        {/* Two Household Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-[#C5A059]/60 bg-[#FFFDF9] shadow-lg">
            <div className="relative bg-gradient-to-br from-[#581C2C] via-[#461524] to-[#2B0F1C] px-6 py-8 text-center text-[#FFF6E7]">
              <CoupleHumanLogo variant="groom" size="md" className="mx-auto" />
              <p className="mt-3 font-display text-xl italic text-[#FFF6E7]">
                {groom.parents.join(' & ')}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C982]">
                Jagannath Prasad, Ganjam
              </p>
            </div>
            <div className="p-6">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#174C43] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FFF6E7]">
                <MapPin size={11} />
                Groom&apos;s Family · ବର ପକ୍ଷ
              </span>
              <h4 className="mt-3 font-display text-2xl font-bold text-[#581C2C]">
                The Sahu Household
              </h4>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#C5A059]/45 bg-[#FFF9EF] p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#96683D]">
                    Father of the Groom
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[#3E2924]">
                    {groom.parents[0]}
                  </p>
                </div>
                <div className="rounded-xl border border-[#C5A059]/45 bg-[#FFF9EF] p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#96683D]">
                    Mother of the Groom
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[#3E2924]">
                    {groom.parents[1]}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#6A4C43] sm:text-sm">
                With deep roots at {groom.residence} the Sahu family joyfully
                welcomes Suprabha and her loved ones with open hearts and
                sacred Odia traditions.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#C5A059]/60 bg-[#FFFDF9] shadow-lg">
            <div className="relative bg-gradient-to-br from-[#581C2C] via-[#461524] to-[#2B0F1C] px-6 py-8 text-center text-[#FFF6E7]">
              <CoupleHumanLogo variant="bride" size="md" className="mx-auto" />
              <p className="mt-3 font-display text-xl italic text-[#FFF6E7]">
                {bride.parents.join(' & ')}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C982]">
                Buguda, Ganjam
              </p>
            </div>
            <div className="p-6">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#A82D2D] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FFF6E7]">
                <MapPin size={11} />
                Bride&apos;s Family · କନ୍ୟା ପକ୍ଷ
              </span>
              <h4 className="mt-3 font-display text-2xl font-bold text-[#581C2C]">
                The Family in Buguda
              </h4>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#C5A059]/45 bg-[#FFF9EF] p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#96683D]">
                    Father of the Bride
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[#3E2924]">
                    {bride.parents[0]}
                  </p>
                </div>
                <div className="rounded-xl border border-[#C5A059]/45 bg-[#FFF9EF] p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#96683D]">
                    Mother of the Bride
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[#3E2924]">
                    {bride.parents[1]}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#6A4C43] sm:text-sm">
                From {bride.residence} Suprabha&apos;s family rejoices in
                uniting two cherished households in devotion, harmony, and
                lasting affection.
              </p>
            </div>
          </div>
        </div>

        {/* Unity Banner */}
        <LuxuryStationeryFrame
          dark
          className="bg-gradient-to-b from-[#4E162B] via-[#3A1222] to-[#240A15] px-6 py-9 text-center text-[#FFF6E7] sm:px-10"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8C982]">
            Jagannath Prasad · Buguda
          </p>
          <h4 className="mt-2 font-display text-3xl font-bold text-[#E8C982] sm:text-4xl">
            Two Families, One Beautiful Beginning
          </h4>
          <KalingaTempleCrest dark className="my-4" />
          <p className="mx-auto max-w-2xl font-display text-base italic leading-relaxed text-[#FFF6E7] sm:text-lg">
            “Through the sacred union of {groom.firstName} and{' '}
            {bride.firstName}, two loving homes unite into one extended family
            bound by respect, blessings, and joy.”
          </p>
          <p className="mt-3 text-xs text-[#F5E6CC]">
            With warmest regards from:{' '}
            <strong className="text-[#E8C982]">
              {WEDDING_CONFIG.acknowledgements.join(' · ')}
            </strong>{' '}
            &amp; the entire Sahu family.
          </p>
          <button
            type="button"
            onClick={goToFamilyTree}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#F3D999] bg-gradient-to-r from-[#C5A059] via-[#E8C982] to-[#C5A059] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#2B0F1C] shadow-lg transition hover:brightness-110"
          >
            <Users size={15} />
            Explore Our Family Tree
            <ArrowRight size={15} />
          </button>
        </LuxuryStationeryFrame>
      </div>
    </section>
  );
};
