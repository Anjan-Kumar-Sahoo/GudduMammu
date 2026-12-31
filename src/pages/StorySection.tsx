import React from 'react';
import { motion } from 'framer-motion';
import { Heart, MapPin } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/wedding';
import { useWedding } from '../store/WeddingContext';
import { LuxuryStationeryFrame } from '../components/decorative/OdiaOrnaments';
import {
  KalingaTempleCrest,
  PattachitraBorderBand,
} from '../components/decorative/PattachitraPatterns';
import { CoupleHumanLogo } from '../components/decorative/CoupleHumanLogo';

export const StorySection: React.FC = () => {
  const { reducedMotion } = useWedding();
  const { groom, bride } = WEDDING_CONFIG.couple;

  return (
    <section
      id="story"
      className="relative z-20 mx-auto max-w-5xl scroll-mt-20 px-4 pb-16 pt-24 sm:px-6"
    >
      {/* Temple Maroon Banner Header */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="overflow-hidden rounded-3xl border border-[#C5A059]/65 bg-gradient-to-b from-[#4A172B] via-[#3A1222] to-[#2B0F1C] text-center text-[#FFF6E7] shadow-xl"
      >
        <div className="px-6 py-9 sm:py-11">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E8C982]">
            Two Souls · Two Homes · One Sacred Bond
          </p>
          <h2 className="mt-2 font-odia text-4xl font-bold text-[#E8C982] sm:text-5xl">
            ଆମ କାହାଣୀ
          </h2>
          <h3 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
            Our Story
          </h3>
          <p className="mx-auto mt-2 max-w-xl font-display text-lg italic text-[#E6CEB3]">
            Uniting Jagannath Prasad and Buguda in timeless Odia grace
          </p>
        </div>
        <PattachitraBorderBand variant="gold-on-maroon" />
      </motion.div>

      <div className="mt-8 space-y-8">
        {/* Groom & Bride Profile Cards */}
        <div className="relative grid gap-6 md:grid-cols-2">
          {/* Center Sacred Heart Emblem (desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#C5A059] bg-[#581C2C] text-[#E8C982] shadow-lg md:flex"
          >
            <Heart size={18} fill="#E8C982" />
          </div>

          <LuxuryStationeryFrame className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <CoupleHumanLogo variant="groom" size="md" />
              <div>
                <span className="inline-block rounded-full bg-[#174C43] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFF6E7]">
                  Groom&apos;s Side · ବର ପକ୍ଷ
                </span>
                <h4 className="mt-1 font-display text-3xl font-bold leading-tight text-[#581C2C]">
                  {groom.firstName}{' '}
                  <span className="text-xl font-normal text-[#96683D]">
                    ({groom.nickname})
                  </span>
                </h4>
              </div>
            </div>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#174C43]">
              <MapPin size={13} className="text-[#C5A059]" />
              Jagannath Prasad, Ganjam, Odisha
            </p>
            <div className="mt-4 rounded-2xl border border-[#C5A059]/45 bg-[#FFF9EF] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#96683D]">
                Parents&apos; Blessings
              </p>
              <p className="mt-1 font-display text-base font-semibold text-[#3E2924]">
                {groom.lineageLabel} {groom.parents.join(' & ')}
              </p>
            </div>
            <p className="mt-4 font-body text-sm leading-relaxed text-[#6A4C43]">
              Carrying forward the warmth, traditions, and values nurtured by
              his family at {groom.residence}
            </p>
          </LuxuryStationeryFrame>

          <LuxuryStationeryFrame className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <CoupleHumanLogo variant="bride" size="md" />
              <div>
                <span className="inline-block rounded-full bg-[#A82D2D] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFF6E7]">
                  Bride&apos;s Side · କନ୍ୟା ପକ୍ଷ
                </span>
                <h4 className="mt-1 font-display text-3xl font-bold leading-tight text-[#581C2C]">
                  {bride.firstName}{' '}
                  <span className="text-xl font-normal text-[#96683D]">
                    ({bride.nickname})
                  </span>
                </h4>
              </div>
            </div>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#A82D2D]">
              <MapPin size={13} className="text-[#C5A059]" />
              Buguda, Ganjam, Odisha
            </p>
            <div className="mt-4 rounded-2xl border border-[#C5A059]/45 bg-[#FFF9EF] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#96683D]">
                Parents&apos; Blessings
              </p>
              <p className="mt-1 font-display text-base font-semibold text-[#3E2924]">
                {bride.lineageLabel} {bride.parents.join(' & ')}
              </p>
            </div>
            <p className="mt-4 font-body text-sm leading-relaxed text-[#6A4C43]">
              Embodying grace, affection, and the cherished heritage of her
              family home in {bride.residence}
            </p>
          </LuxuryStationeryFrame>
        </div>

        {/* Uploaded Odisha Journey Map Image */}
        <LuxuryStationeryFrame className="overflow-hidden p-2 sm:p-3">
          <img
            src="/images/odisha-journey-map.jpg"
            alt="Sacred Journey Across Ganjam, Odisha — From Jagannath Prasad to Buguda"
            className="block h-auto w-full rounded-[22px] object-contain"
          />
        </LuxuryStationeryFrame>

        <KalingaTempleCrest />
      </div>
    </section>
  );
};
