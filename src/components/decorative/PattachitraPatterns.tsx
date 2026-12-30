import React from 'react';

/**
 * Original Pattachitra & Kalinga temple geometric border band.
 * Inspired by traditional Raghurajpur scroll borders (stepped temple teeth,
 * lotus diamonds, vermilion & antique-gold dots).
 */
export const PattachitraBorderBand: React.FC<{
  variant?: 'gold-on-maroon' | 'maroon-on-ivory';
  className?: string;
}> = ({ variant = 'gold-on-maroon', className = '' }) => {
  const isGold = variant === 'gold-on-maroon';
  const bg = isGold ? '#2B0F1C' : '#FFF6E7';
  const stroke = isGold ? '#D8B46A' : '#581C2C';
  const accent = isGold ? '#A82D2D' : '#C5A059';
  const ivory = isGold ? '#FFF6E7' : '#A82D2D';

  const patternId = isGold
    ? 'pattachitra-band-gold'
    : 'pattachitra-band-maroon';

  return (
    <div
      aria-hidden="true"
      className={`h-5 w-full overflow-hidden ${className}`}
      style={{ backgroundColor: bg }}
    >
      <svg
        className="h-full w-full"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="48"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            {/* Horizontal hairline rules */}
            <line x1="0" y1="1.5" x2="48" y2="1.5" stroke={stroke} strokeWidth="1" />
            <line x1="0" y1="18.5" x2="48" y2="18.5" stroke={stroke} strokeWidth="1" />

            {/* Kalinga stepped temple tooth */}
            <path
              d="M0 17 L6 17 L6 13 L10 13 L10 10 L12 6 L14 10 L14 13 L18 13 L18 17 L24 17"
              fill="none"
              stroke={stroke}
              strokeWidth="1"
              opacity="0.9"
            />
            <circle cx="12" cy="13.5" r="1.6" fill={accent} />

            {/* Lotus diamond medallion */}
            <path
              d="M36 4 L43 10 L36 16 L29 10 Z"
              fill={accent}
              fillOpacity="0.85"
              stroke={stroke}
              strokeWidth="0.9"
            />
            <circle cx="36" cy="10" r="1.8" fill={ivory} />
            <circle cx="24" cy="10" r="1.1" fill={stroke} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
};

/**
 * Compact Kalinga temple crest divider for section headings and cards.
 */
export const KalingaTempleCrest: React.FC<{
  dark?: boolean;
  className?: string;
}> = ({ dark = false, className = '' }) => {
  const line = dark ? '#D8B46A' : '#C5A059';
  const fill = dark ? '#FFF6E7' : '#581C2C';
  const jewel = '#A82D2D';

  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex max-w-xs items-center justify-center gap-3 ${className}`}
    >
      <span
        className="h-px flex-1"
        style={{
          background: `linear-gradient(90deg, transparent, ${line})`,
        }}
      />
      <svg
        width="56"
        height="28"
        viewBox="0 0 56 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Temple shikhara silhouette */}
        <path
          d="M28 2 C25 7 22 10 18 14 L18 22 L38 22 L38 14 C34 10 31 7 28 2 Z"
          stroke={line}
          strokeWidth="1.2"
          fill={fill}
          fillOpacity="0.12"
        />
        {/* Inner sanctum arch */}
        <path
          d="M24 22 L24 16 Q28 11 32 16 L32 22"
          stroke={line}
          strokeWidth="1"
          fill={jewel}
          fillOpacity="0.7"
        />
        {/* Kalasha finial */}
        <circle cx="28" cy="3.5" r="2" fill={line} />
        {/* Side petals */}
        <path
          d="M14 19 Q8 16 4 19 Q8 22 14 19 Z"
          stroke={line}
          strokeWidth="0.9"
          fill={line}
          fillOpacity="0.3"
        />
        <path
          d="M42 19 Q48 16 52 19 Q48 22 42 19 Z"
          stroke={line}
          strokeWidth="0.9"
          fill={line}
          fillOpacity="0.3"
        />
        {/* Base plinth */}
        <line x1="12" y1="24" x2="44" y2="24" stroke={line} strokeWidth="1.2" />
      </svg>
      <span
        className="h-px flex-1"
        style={{
          background: `linear-gradient(270deg, transparent, ${line})`,
        }}
      />
    </div>
  );
};
