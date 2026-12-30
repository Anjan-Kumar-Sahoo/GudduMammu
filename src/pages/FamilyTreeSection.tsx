import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Heart, MapPin, Users } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/wedding';
import { useWedding } from '../store/WeddingContext';
import {
  KalingaTempleCrest,
  PattachitraBorderBand,
} from '../components/decorative/PattachitraPatterns';
import { CoupleHumanLogo } from '../components/decorative/CoupleHumanLogo';

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Shri|Smt\.|Late)\s+/gi, '')
    .trim()
    .split(/\s+/);
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  return `${cleaned[0][0]}${cleaned[cleaned.length - 1][0]}`.toUpperCase();
}

export const FamilyTreeSection: React.FC = () => {
  const { reducedMotion } = useWedding();
  const [showExtended, setShowExtended] = useState(true);
  const { groom, bride } = WEDDING_CONFIG.couple;

  return (
    <section
      id="family-tree"
      className="relative z-20 mx-auto max-w-5xl scroll-mt-20 px-4 pb-16 pt-24 sm:px-6"
    >
      {/* Temple Maroon Header */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="overflow-hidden rounded-3xl border border-[#C5A059]/60 bg-gradient-to-b from-[#4A172B] via-[#3A1222] to-[#2B0F1C] text-center text-[#FFF6E7] shadow-xl"
      >
        <div className="px-6 py-10 sm:py-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E8C982]">
            Sacred Lineage &amp; Heritage
          </p>
          <h2 className="mt-2 font-odia text-4xl font-bold text-[#E8C982] sm:text-5xl">
            ଆମ ବଂଶାବଳୀ
          </h2>
          <h3 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
            Our Family Tree
          </h3>
          <p className="mx-auto mt-2 max-w-xl font-display text-lg italic text-[#E6CEB3]">
            Two respected households united through {groom.firstName} &amp;{' '}
            {bride.firstName}
          </p>
        </div>
        <PattachitraBorderBand variant="gold-on-maroon" />
      </motion.div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#6A4C43] sm:text-sm">
          Guided by the love and blessings of both families.
        </p>
        <button
          type="button"
          onClick={() => setShowExtended((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/70 bg-[#FFFDF9] px-4 py-1.5 text-xs font-semibold text-[#581C2C] transition hover:bg-[#C5A059]/15"
        >
          <Users size={13} className="text-[#C5A059]" />
          {showExtended ? 'Hide Loved Ones' : 'Show Loved Ones'}
          {showExtended ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* Two-Column Lineage Chart */}
      <div className="relative mt-6 grid gap-6 lg:grid-cols-2">
        {/* Sacred Union Center Emblem (desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 lg:flex"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#C5A059] bg-[#581C2C] text-[#E8C982] shadow-lg">
            <Heart size={16} fill="#E8C982" />
          </span>
          <span className="rounded-full bg-[#FFF6E7]/95 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#581C2C] shadow-sm">
            Sacred Union
          </span>
        </div>

        {/* Groom's Tree */}
        <div className="rounded-3xl border border-[#C5A059]/55 bg-[#FFFDF9]/95 p-5 shadow-md sm:p-6">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#174C43] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFF6E7]">
              Groom&apos;s Family Tree
            </span>
            <h4 className="mt-2 font-display text-2xl font-bold text-[#581C2C]">
              Jagannath Prasad, Ganjam
            </h4>
          </div>

          {/* Parents */}
          <p className="mt-5 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-[#96683D]">
            Parents · ମାତାପିତା
          </p>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            {[
              { role: 'Father of the Groom', name: groom.parents[0] },
              { role: 'Mother of the Groom', name: groom.parents[1] },
            ].map((person) => (
              <div
                key={person.name}
                className="flex items-start gap-3 rounded-2xl border border-[#C5A059]/45 bg-[#FFF9EF] p-3.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#174C43] font-display text-xs font-bold text-[#FFF6E7]">
                  {getInitials(person.name)}
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#96683D]">
                    {person.role}
                  </p>
                  <p className="font-display text-base font-bold leading-snug text-[#3E2924]">
                    {person.name}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#6A4C43]">
                    <MapPin size={10} className="text-[#C5A059]" />
                    Jagannath Prasad
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Connector Line */}
          <div className="my-3 flex flex-col items-center" aria-hidden="true">
            <span className="h-5 w-px bg-[#C5A059]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#C5A059] bg-[#E8C982]" />
            <span className="h-4 w-px bg-[#C5A059]" />
          </div>

          {/* Groom Highlight Node */}
          <div className="rounded-2xl border border-[#D8B46A] bg-gradient-to-r from-[#581C2C] to-[#3A1222] p-4 text-[#FFF6E7] shadow-md">
            <div className="flex items-center gap-3">
              <CoupleHumanLogo variant="groom" size="md" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E8C982]">
                  The Groom · ବର
                </p>
                <p className="font-display text-xl font-bold">
                  {groom.firstName}{' '}
                  <span className="text-sm font-normal text-[#E6CEB3]">
                    ({groom.nickname})
                  </span>
                </p>
                <p className="text-[11px] text-[#E6CEB3]/90">
                  {groom.lineageLabel} {groom.parents.join(' & ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bride's Tree */}
        <div className="rounded-3xl border border-[#C5A059]/55 bg-[#FFFDF9]/95 p-5 shadow-md sm:p-6">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#A82D2D] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFF6E7]">
              Bride&apos;s Family Tree
            </span>
            <h4 className="mt-2 font-display text-2xl font-bold text-[#581C2C]">
              Buguda, Ganjam
            </h4>
          </div>

          {/* Parents */}
          <p className="mt-5 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-[#96683D]">
            Parents · ମାତାପିତା
          </p>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            {[
              { role: 'Father of the Bride', name: bride.parents[0] },
              { role: 'Mother of the Bride', name: bride.parents[1] },
            ].map((person) => (
              <div
                key={person.name}
                className="flex items-start gap-3 rounded-2xl border border-[#C5A059]/45 bg-[#FFF9EF] p-3.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A82D2D] font-display text-xs font-bold text-[#FFF6E7]">
                  {getInitials(person.name)}
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#96683D]">
                    {person.role}
                  </p>
                  <p className="font-display text-base font-bold leading-snug text-[#3E2924]">
                    {person.name}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#6A4C43]">
                    <MapPin size={10} className="text-[#C5A059]" />
                    Buguda
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Connector Line */}
          <div className="my-3 flex flex-col items-center" aria-hidden="true">
            <span className="h-5 w-px bg-[#C5A059]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#C5A059] bg-[#E8C982]" />
            <span className="h-4 w-px bg-[#C5A059]" />
          </div>

          {/* Bride Highlight Node */}
          <div className="rounded-2xl border border-[#D8B46A] bg-gradient-to-r from-[#581C2C] to-[#3A1222] p-4 text-[#FFF6E7] shadow-md">
            <div className="flex items-center gap-3">
              <CoupleHumanLogo variant="bride" size="md" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E8C982]">
                  The Bride · କନ୍ୟା
                </p>
                <p className="font-display text-xl font-bold">
                  {bride.firstName}{' '}
                  <span className="text-sm font-normal text-[#E6CEB3]">
                    ({bride.nickname})
                  </span>
                </p>
                <p className="text-[11px] text-[#E6CEB3]/90">
                  {bride.lineageLabel} {bride.parents.join(' & ')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Extended Family & Loved Ones */}
      {showExtended && (
        <div className="mt-8 rounded-3xl border border-[#C5A059]/55 bg-[#FFFDF9]/95 p-6 shadow-md sm:p-8">
          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#96683D]">
              With Warmest Regards From · ସ୍ନେହୀ ପରିବାର
            </p>
            <h4 className="mt-1 font-display text-2xl font-bold text-[#581C2C]">
              Beloved Family &amp; Loved Ones
            </h4>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {WEDDING_CONFIG.acknowledgements.map((name) => (
              <div
                key={name}
                className="flex items-center gap-2.5 rounded-xl border border-[#C5A059]/40 bg-[#FFF9EF] px-3 py-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#581C2C] font-display text-[11px] font-bold text-[#E8C982]">
                  {getInitials(name)}
                </span>
                <span className="truncate font-display text-sm font-semibold text-[#3E2924]">
                  {name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <KalingaTempleCrest className="mt-8" />
    </section>
  );
};
