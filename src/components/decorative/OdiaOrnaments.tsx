import React from 'react';
import { WEDDING_CONFIG } from '../../config/wedding';

export const LuxuryStationeryFrame: React.FC<{
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}> = ({ children, className = '', dark = false }) => {
  const cornerStroke = dark ? '#D8B46A' : '#C5A059';
  return (
    <div
      className={`relative rounded-[28px] border shadow-2xl backdrop-blur-md ${
        dark
          ? 'border-[#D8B46A]/55 bg-[#2A0E1B]/82 text-[#FFF6E7]'
          : 'border-[#C5A059]/60 bg-[#FFFDF8]/88 text-[#3E2924]'
      } ${className}`}
    >
      {/* Delicate inner hairline border */}
      <span
        className={`pointer-events-none absolute inset-2.5 rounded-[20px] border ${
          dark ? 'border-[#D8B46A]/25' : 'border-[#C5A059]/30'
        }`}
        aria-hidden="true"
      />
      {/* Corner Gold Filigree Flourishes */}
      {[
        'left-3.5 top-3.5',
        'right-3.5 top-3.5 -scale-x-100',
        'bottom-3.5 left-3.5 -scale-y-100',
        'bottom-3.5 right-3.5 -scale-x-100 -scale-y-100',
      ].map((pos) => (
        <svg
          key={pos}
          viewBox="0 0 28 28"
          className={`pointer-events-none absolute h-5 w-5 opacity-70 ${pos}`}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 18 V6 Q2 2 6 2 H18"
            stroke={cornerStroke}
            strokeWidth="1.2"
          />
          <circle cx="7" cy="7" r="1.4" fill={cornerStroke} />
        </svg>
      ))}
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export const MonogramSeal: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  dark?: boolean;
}> = ({ size = 'md', dark = false }) => {
  const dims =
    size === 'lg'
      ? 'h-24 w-24 text-2xl'
      : size === 'sm'
      ? 'h-11 w-11 text-xs'
      : 'h-16 w-16 text-base';

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full border-2 border-[#C5A059] shadow-md ${dims} ${
        dark
          ? 'bg-[#581C2C] text-[#FFF6E7]'
          : 'bg-[#FFF6E7] text-[#581C2C]'
      }`}
      aria-label="Sambit and Suprabha Monogram"
    >
      <span
        className="pointer-events-none absolute inset-1 rounded-full border border-[#C5A059]/45"
        aria-hidden="true"
      />
      <span className="font-display font-semibold tracking-wider">
        {WEDDING_CONFIG.couple.monogram}
      </span>
    </div>
  );
};

export const JhotiDivider: React.FC<{ className?: string; light?: boolean }> = ({
  className = '',
  light = false,
}) => {
  const stroke = light ? '#D1AF63' : '#C5A059';
  const accent = light ? '#E4A052' : '#A82D2D';

  return (
    <div
      className={`flex items-center justify-center py-3 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 320 32"
        className="h-7 w-64 sm:w-80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 16 H118 M202 16 H308"
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="2.5" fill={stroke} />
        <circle cx="304" cy="16" r="2.5" fill={stroke} />
        {/* Central Odia Lotus Motif */}
        <path
          d="M160 5 C165 11 169 14 160 27 C151 14 155 11 160 5 Z"
          stroke={stroke}
          strokeWidth="1.4"
          fill={accent}
          fillOpacity="0.22"
        />
        <path
          d="M144 16 C149 11 154 12 157 20 C150 21 146 19 144 16 Z"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <path
          d="M176 16 C171 11 166 12 163 20 C170 21 174 19 176 16 Z"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <circle cx="130" cy="16" r="2.5" fill={accent} />
        <circle cx="190" cy="16" r="2.5" fill={accent} />
      </svg>
    </div>
  );
};

export const PeacockPair: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 260 80"
    className={`h-16 w-52 ${className}`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Left Peacock */}
    <g transform="translate(15, 10)">
      <path
        d="M52 54 C32 54 16 40 8 22 C24 26 38 36 48 48"
        stroke="#174C43"
        strokeWidth="2.2"
        fill="#17675F"
        fillOpacity="0.25"
      />
      <circle cx="16" cy="28" r="2.5" fill="#C5A059" />
      <circle cx="24" cy="36" r="2.5" fill="#C5A059" />
      <path
        d="M52 54 C58 54 64 46 66 34 C68 24 72 18 78 20 C74 24 74 30 76 38 C76 48 66 56 52 54 Z"
        fill="#174C43"
        stroke="#C5A059"
        strokeWidth="1.4"
      />
      <circle cx="74" cy="23" r="1.2" fill="#FFF6E7" />
      <path d="M78 20 L84 22 L78 24" fill="#C5A059" />
    </g>

    {/* Center Auspicious Kalash */}
    <g transform="translate(116, 22)">
      <ellipse cx="14" cy="32" rx="11" ry="12" fill="#C5A059" fillOpacity="0.35" stroke="#C5A059" strokeWidth="1.5" />
      <path d="M8 20 L20 20 L18 24 L10 24 Z" fill="#C5A059" />
      <circle cx="14" cy="14" r="5" fill="#96683D" />
      <path d="M14 14 L6 8 M14 14 L22 8 M14 14 L14 5" stroke="#174C43" strokeWidth="1.8" strokeLinecap="round" />
    </g>

    {/* Right Peacock (Mirrored) */}
    <g transform="translate(245, 10) scale(-1, 1)">
      <path
        d="M52 54 C32 54 16 40 8 22 C24 26 38 36 48 48"
        stroke="#174C43"
        strokeWidth="2.2"
        fill="#17675F"
        fillOpacity="0.25"
      />
      <circle cx="16" cy="28" r="2.5" fill="#C5A059" />
      <circle cx="24" cy="36" r="2.5" fill="#C5A059" />
      <path
        d="M52 54 C58 54 64 46 66 34 C68 24 72 18 78 20 C74 24 74 30 76 38 C76 48 66 56 52 54 Z"
        fill="#174C43"
        stroke="#C5A059"
        strokeWidth="1.4"
      />
      <circle cx="74" cy="23" r="1.2" fill="#FFF6E7" />
      <path d="M78 20 L84 22 L78 24" fill="#C5A059" />
    </g>
  </svg>
);

export const SacredInvocationCard: React.FC = () => (
  <section
    aria-label="Sacred Vedic Invocation"
    className="mx-auto max-w-2xl rounded-3xl border border-[#C5A059]/60 bg-[#FFF6E7]/95 px-6 py-7 text-center shadow-lg"
  >
    {/* Respectful static lotus & kalash emblem (no spinning or playful interaction) */}
    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A059]/50 bg-[#A82D2D]/10">
      <svg
        viewBox="0 0 36 36"
        className="h-7 w-7"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M18 6 C22 12 24 16 18 26 C12 16 14 12 18 6 Z"
          fill="#A82D2D"
          fillOpacity="0.85"
        />
        <path
          d="M8 18 C12 14 15 16 17 24 C12 24 9 21 8 18 Z"
          fill="#C5A059"
        />
        <path
          d="M28 18 C24 14 21 16 19 24 C24 24 27 21 28 18 Z"
          fill="#C5A059"
        />
        <path
          d="M10 27 H26"
          stroke="#96683D"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>

    <p className="font-odia text-lg font-semibold text-[#A82D2D] sm:text-xl">
      {WEDDING_CONFIG.invocations.odia}
    </p>
    <p className="mt-1 font-display text-sm italic tracking-wide text-[#96683D]">
      {WEDDING_CONFIG.invocations.transliteration}
    </p>

    <JhotiDivider className="my-2" />

    <div className="space-y-0.5 font-body text-sm leading-relaxed text-[#3E2924] sm:text-base">
      {WEDDING_CONFIG.invocations.vishnuMangalaMantra.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  </section>
);

export const CoupleIllustration: React.FC<{
  variant?: 'welcome' | 'wedding' | 'reception';
}> = ({ variant = 'welcome' }) => {
  const isDark = variant === 'wedding';
  const frameBg = isDark
    ? 'bg-[#3C192B]/80 border-[#D1AF63]/60'
    : 'bg-[#FFF7EA]/90 border-[#C5A059]/60';

  return (
    <figure
      className={`mx-auto max-w-md rounded-3xl border p-5 text-center shadow-lg ${frameBg}`}
    >
      <svg
        viewBox="0 0 280 200"
        className="mx-auto h-48 w-full max-w-[260px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Original artistic illustration of an Odia bride and groom in traditional wedding attire"
      >
        {/* Heritage Arch Backdrop */}
        <path
          d="M40 190 L40 90 Q40 24 140 18 Q240 24 240 90 L240 190 Z"
          fill={isDark ? '#581C2C' : '#F6E7D1'}
          stroke="#C5A059"
          strokeWidth="2"
        />
        <path
          d="M52 190 L52 94 Q52 38 140 32 Q228 38 228 94 L228 190"
          stroke="#C5A059"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Groom (Ivory & Muted Gold Attire) */}
        <g transform="translate(82, 64)">
          {/* Mukut / Crown */}
          <path d="M18 14 L26 2 L34 14 Z" fill="#C5A059" />
          {/* Head */}
          <circle cx="26" cy="22" r="11" fill="#E8B896" />
          {/* Kurta / Sherwani */}
          <path
            d="M8 38 Q26 32 44 38 L48 118 L4 118 Z"
            fill="#FFF7EA"
            stroke="#C5A059"
            strokeWidth="1.5"
          />
          {/* Gold Stole / Uttariya */}
          <path
            d="M14 37 Q26 56 38 37 L42 96 L34 96 L26 58 L18 96 L10 96 Z"
            fill="#D1AF63"
            fillOpacity="0.55"
          />
          {/* Garland */}
          <path
            d="M17 38 Q26 56 35 38"
            stroke="#F49B26"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>

        {/* Bride (Traditional Maroon, Red & Gold Odia Bridal Attire) */}
        <g transform="translate(148, 70)">
          {/* Hair & Maang Tikka */}
          <circle cx="26" cy="20" r="11.5" fill="#2A1916" />
          <circle cx="26" cy="22" r="10.5" fill="#E8B896" />
          <circle cx="26" cy="14" r="2.2" fill="#D1AF63" />
          {/* Bridal Veil / Odhni */}
          <path
            d="M12 18 Q26 4 40 18 L52 112 L6 112 Z"
            fill="#A82D2D"
            fillOpacity="0.28"
          />
          {/* Bridal Saree */}
          <path
            d="M10 36 Q26 31 42 36 L49 112 L3 112 Z"
            fill="#A72B30"
            stroke="#D1AF63"
            strokeWidth="1.5"
          />
          {/* Gold Zari Border */}
          <path
            d="M12 36 L38 112"
            stroke="#D1AF63"
            strokeWidth="3"
            strokeOpacity="0.85"
          />
          {/* Garland */}
          <path
            d="M17 36 Q26 52 35 36"
            stroke="#FFF6E7"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </svg>
      <figcaption
        className={`mt-2 text-xs italic ${
          isDark ? 'text-[#E6CEB3]' : 'text-[#6A4C43]'
        }`}
      >
        Original artistic illustration celebrating Odia wedding traditions
      </figcaption>
    </figure>
  );
};
