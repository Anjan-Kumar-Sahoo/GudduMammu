import React from 'react';
import { JhotiDivider } from './OdiaOrnaments';

/**
 * Reverent, static artistic emblem for Shree Ganesh ji displayed upon entering
 * the royal Odia wedding invitation. Never rotated, bounced, or used as a toy.
 */
export const ShreeGaneshEmblem: React.FC = () => (
  <div
    className="mx-auto flex flex-col items-center text-center"
    aria-label="Sacred Invocation to Lord Ganesha"
  >
    <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-[#D8B46A]/65 bg-gradient-to-b from-[#651D32] to-[#3A1222] shadow-[0_0_32px_rgba(216,180,106,0.35)]">
      {/* Serene static inner lotus ring */}
      <span
        className="pointer-events-none absolute inset-1.5 rounded-full border border-[#D8B46A]/40"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 80 80"
        className="h-14 w-14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Traditional golden sacred symbol of Lord Ganesha"
      >
        {/* Sacred Tilak / Crown */}
        <path
          d="M28 24 L40 10 L52 24 Z"
          stroke="#E8C982"
          strokeWidth="1.8"
          fill="#D8B46A"
          fillOpacity="0.22"
        />
        <circle cx="40" cy="24" r="2.2" fill="#E8C982" />
        {/* Stylized Ears */}
        <path
          d="M24 28 C14 28 12 42 22 46"
          stroke="#E8C982"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M56 28 C66 28 68 42 58 46"
          stroke="#E8C982"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Graceful Head & Trunk Curve */}
        <path
          d="M26 28 C26 22 54 22 54 28 C54 40 44 43 41 51 C38 58 42 64 49 62 C53 61 54 57 52 54"
          stroke="#E8C982"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Eyes & Sacred Mark */}
        <circle cx="33" cy="34" r="1.5" fill="#FFF6E7" />
        <circle cx="47" cy="34" r="1.5" fill="#FFF6E7" />
        <path
          d="M40 28 V32"
          stroke="#A82D2D"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Auspicious Lotus Base */}
        <path
          d="M20 68 Q40 60 60 68"
          stroke="#D8B46A"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>

    <p className="mt-3 font-odia text-base font-semibold tracking-wide text-[#E8C982]">
      ଓଁ ଶ୍ରୀ ଗଣେଶାୟ ନମଃ
    </p>
    <p className="text-[11px] uppercase tracking-[0.26em] text-[#E6CEB3]/90">
      Om Shri Ganeshaya Namah
    </p>
  </div>
);

/**
 * Dedicated, deeply respectful Shree Jagannath Mahaprabhu Presence & Blessing
 * sanctuary inspired by Odia temple heritage (Puri / Neela Chakra).
 */
export const ShreeJagannathBlessingSanctuary: React.FC = () => (
  <section
    aria-label="Divine Blessings of Mahaprabhu Shree Jagannath"
    className="relative overflow-hidden rounded-[28px] border border-[#D8B46A]/65 bg-gradient-to-b from-[#3A1222] via-[#4D1729] to-[#2B0F1C] px-6 py-10 text-center text-[#FFF6E7] shadow-2xl sm:px-10"
  >
    {/* Subtle Inner Gold Hairline */}
    <span
      className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#D8B46A]/30"
      aria-hidden="true"
    />

    {/* Serene Neela Chakra Halo (Static & Respectful) */}
    <div className="relative mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border border-[#D8B46A]/55 bg-[#2A0E1B]/80 shadow-[0_0_48px_rgba(216,180,106,0.28)]">
      <svg
        viewBox="0 0 120 120"
        className="h-24 w-24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Sacred Neela Chakra and traditional artistic symbol of Lord Jagannath"
      >
        {/* Outer Neela Chakra Ring */}
        <circle cx="60" cy="60" r="52" stroke="#D8B46A" strokeWidth="1.5" />
        <circle
          cx="60"
          cy="60"
          r="46"
          stroke="#D8B46A"
          strokeWidth="0.9"
          strokeDasharray="3 5"
        />
        {/* 8 Traditional Spokes */}
        {Array.from({ length: 8 }).map((_, i) => (
          <line
            key={i}
            x1="60"
            y1="14"
            x2="60"
            y2="24"
            stroke="#E8C982"
            strokeWidth="1.5"
            transform={`rotate(${i * 45} 60 60)`}
          />
        ))}
        {/* Reverent Stylized Representation of Shree Jagannath's Sacred Eyes & Smile */}
        <circle cx="43" cy="54" r="11" fill="#FFF9EF" stroke="#D8B46A" strokeWidth="1.5" />
        <circle cx="77" cy="54" r="11" fill="#FFF9EF" stroke="#D8B46A" strokeWidth="1.5" />
        <circle cx="43" cy="54" r="5.5" fill="#1E1016" />
        <circle cx="77" cy="54" r="5.5" fill="#1E1016" />
        {/* Sacred Tilak */}
        <path
          d="M55 34 Q60 44 65 34"
          stroke="#E8C982"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M60 36 V49"
          stroke="#A82D2D"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="60" cy="51" r="2.2" fill="#A82D2D" />
        {/* Serene Crimson Smile */}
        <path
          d="M39 74 Q60 88 81 74"
          stroke="#C83E37"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      </svg>
    </div>

    <p className="font-odia text-2xl font-bold text-[#E8C982] sm:text-3xl">
      ଜୟ ଜଗନ୍ନାଥ
    </p>
    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#D8B46A]">
      Jai Jagannath
    </p>

    <JhotiDivider light className="my-2" />

    <h2 className="font-display text-2xl font-semibold text-[#FFF6E7] sm:text-3xl">
      With the Divine Presence &amp; Blessings of
      <span className="block text-[#E8C982]">Mahaprabhu Shree Jagannath</span>
    </h2>

    <p className="mx-auto mt-3 max-w-xl font-body text-sm leading-relaxed text-[#E6CEB3] sm:text-base">
      May Lord Jagannath, Lord Balabhadra, and Devi Subhadra grace Sambit &amp;
      Suprabha’s sacred union with eternal love, peace, prosperity, and
      auspicious beginnings.
    </p>

    <p className="mt-3 font-odia text-sm text-[#D8B46A]">
      ସର୍ବେ ଭବନ୍ତୁ ସୁଖିନଃ · ସର୍ବେ ସନ୍ତୁ ନିରାମୟାଃ
    </p>
  </section>
);

/**
 * Traditional Mango Leaf & Marigold Toran ornament gently framing the top of
 * the royal wedding experience.
 */
export const RoyalToranBanner: React.FC<{ dark?: boolean }> = ({
  dark = false,
}) => (
  <div
    className="pointer-events-none fixed inset-x-0 top-0 z-10 overflow-hidden opacity-80"
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 1200 48"
      preserveAspectRatio="none"
      className="h-9 w-full sm:h-11"
      fill="none"
    >
      <path
        d="M0 4 Q150 28 300 4 Q450 28 600 4 Q750 28 900 4 Q1050 28 1200 4"
        stroke={dark ? '#D8B46A' : '#C5A059'}
        strokeWidth="2"
      />
      {[75, 150, 225, 375, 450, 525, 675, 750, 825, 975, 1050, 1125].map(
        (x, i) => (
          <g key={x}>
            {/* Mango leaf */}
            <path
              d={`M${x} 6 Q${x - 8} 26 ${x} 38 Q${x + 8} 26 ${x} 6 Z`}
              fill={dark ? '#1B5E50' : '#174C43'}
              fillOpacity="0.82"
            />
            {/* Marigold accent bead */}
            <circle
              cx={x}
              cy={i % 2 === 0 ? 12 : 16}
              r="4.2"
              fill={i % 2 === 0 ? '#F49B26' : '#E7AC24'}
            />
          </g>
        )
      )}
    </svg>
  </div>
);
