import React from 'react';

interface CoupleAvatarProps {
  variant: 'groom' | 'bride';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-16 w-16',
};

/**
 * Original stylized human portrait emblems for an Odia groom and bride,
 * inspired by traditional Pattachitra line art.
 */
export const CoupleHumanLogo: React.FC<CoupleAvatarProps> = ({
  variant,
  size = 'md',
  className = '',
}) => {
  const isGroom = variant === 'groom';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-2 border-[#C5A059] shadow-md ${
        isGroom
          ? 'bg-gradient-to-br from-[#174C43] to-[#0E312B]'
          : 'bg-gradient-to-br from-[#A82D2D] to-[#6B1818]'
      } ${SIZE_MAP[size]} ${className}`}
      aria-hidden="true"
    >
      {isGroom ? (
        <svg
          viewBox="0 0 64 64"
          className="h-[88%] w-[88%]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Groom traditional pagadi / mukuta crown */}
          <path
            d="M19 24 C20 13 44 13 45 24 L43 26 L21 26 Z"
            fill="#E8C982"
            stroke="#FFF6E7"
            strokeWidth="1.2"
          />
          <path d="M26 17 L32 10 L38 17" fill="#E8C982" stroke="#FFF6E7" strokeWidth="1" />
          <circle cx="32" cy="18" r="2.2" fill="#A82D2D" />
          {/* Ears */}
          <circle cx="20.5" cy="31" r="2.2" fill="#F2C9A0" />
          <circle cx="43.5" cy="31" r="2.2" fill="#F2C9A0" />
          {/* Head */}
          <ellipse cx="32" cy="31" rx="11" ry="12" fill="#F2C9A0" />
          {/* Hairline & gentle eyes */}
          <path d="M22 25 Q32 22 42 25" stroke="#2B1A14" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M26 29.5 Q28 28.2 30 29.5" stroke="#2B1A14" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M34 29.5 Q36 28.2 38 29.5" stroke="#2B1A14" strokeWidth="1.4" strokeLinecap="round" />
          {/* Tilak */}
          <path d="M32 25 L32 28" stroke="#A82D2D" strokeWidth="1.6" strokeLinecap="round" />
          {/* Smile */}
          <path d="M28.5 36.2 Q32 39 35.5 36.2" stroke="#6B3E2E" strokeWidth="1.4" strokeLinecap="round" />
          {/* Sherwani / Kurta shoulders */}
          <path
            d="M11 60 C12 46 21 43 32 43 C43 43 52 46 53 60 Z"
            fill="#FFF6E7"
            stroke="#C5A059"
            strokeWidth="1.5"
          />
          {/* Gold collar & stole */}
          <path d="M27 43 L32 51 L37 43" stroke="#C5A059" strokeWidth="2" />
          <path d="M32 51 L32 60" stroke="#C5A059" strokeWidth="1.5" />
          <path d="M20 46 Q25 53 26 60" stroke="#A82D2D" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="h-[88%] w-[88%]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Draped odhni / bridal veil */}
          <path
            d="M13 58 C12 31 16 14 32 14 C48 14 52 31 51 58"
            fill="#581C2C"
            stroke="#E8C982"
            strokeWidth="1.6"
          />
          {/* Maang tikka & bridal mukuta */}
          <path d="M22 20 Q32 12 42 20" stroke="#E8C982" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="18" r="2.2" fill="#E8C982" />
          {/* Hair framing face */}
          <path d="M20 33 C19 21 25 18 32 18 C39 18 45 21 44 33" fill="#231210" />
          {/* Face */}
          <ellipse cx="32" cy="31" rx="10.2" ry="11.2" fill="#F5D2AF" />
          {/* Jhumka earrings */}
          <circle cx="20.2" cy="35" r="2" fill="#E8C982" />
          <circle cx="43.8" cy="35" r="2" fill="#E8C982" />
          {/* Bindi */}
          <circle cx="32" cy="26.5" r="1.6" fill="#A82D2D" />
          {/* Graceful arched eyes */}
          <path d="M26 30 Q28 28.4 30 30" stroke="#231210" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M34 30 Q36 28.4 38 30" stroke="#231210" strokeWidth="1.4" strokeLinecap="round" />
          {/* Smile */}
          <path d="M28.8 36.2 Q32 38.6 35.2 36.2" stroke="#A82D2D" strokeWidth="1.4" strokeLinecap="round" />
          {/* Bridal saree shoulders */}
          <path
            d="M12 60 C13 46 21 43 32 43 C43 43 51 46 52 60 Z"
            fill="#FFF6E7"
            stroke="#E8C982"
            strokeWidth="1.5"
          />
          {/* Gold necklace */}
          <path d="M26 44 Q32 49.5 38 44" stroke="#E8C982" strokeWidth="2.2" strokeLinecap="round" />
          {/* Red & gold saree pallu */}
          <path
            d="M19 46 C26 52 38 56 49 60 L14 60 Z"
            fill="#A82D2D"
            opacity="0.92"
          />
          <path d="M19 46 Q33 54 47 59" stroke="#E8C982" strokeWidth="1.5" />
        </svg>
      )}
    </span>
  );
};

/**
 * Geographically proportioned Odisha state outline SVG highlighting
 * Jagannath Prasad & Jugudi in Ganjam district (southern-central Odisha).
 */
export const OdishaHeritageMap: React.FC = () => {
  return (
    <svg
      viewBox="0 0 420 340"
      className="h-auto w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Odisha map highlighting Jagannath Prasad and Jugudi in Ganjam district"
    >
      {/* Subtle compass mandala ring */}
      <circle
        cx="210"
        cy="170"
        r="142"
        stroke="#C5A059"
        strokeWidth="0.9"
        strokeDasharray="4 6"
        opacity="0.45"
      />

      {/* Bay of Bengal soft wave tint on south-east */}
      <path
        d="M352 78 C362 128 334 176 294 212 C258 244 218 262 178 290 L380 290 L380 78 Z"
        fill="#DCECE8"
        opacity="0.38"
      />
      <text
        x="328"
        y="244"
        fill="#174C43"
        fontSize="9"
        fontWeight="600"
        letterSpacing="1.6"
        opacity="0.65"
        transform="rotate(-32 328 244)"
      >
        BAY OF BENGAL
      </text>

      {/* Geographically recognizable Odisha outline */}
      <path
        d="M150 56
           L176 48 L206 54 L234 40 L262 46 L292 58 L322 50 L344 64 L352 84
           L340 102 L344 118 L332 134 L346 150 L338 164 L318 176 L300 186
           L286 202 L262 214 L242 224 L218 238 L200 256 L186 276 L168 294
           L150 288 L138 270 L122 276 L108 264 L114 246 L100 232 L82 224
           L72 206 L86 190 L98 178 L86 164 L78 148 L92 134 L94 118
           L108 106 L104 90 L118 76 L136 68 Z"
        fill="#F4E5C8"
        stroke="#A87A35"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Subtle inner border echoing Pattachitra parchment */}
      <path
        d="M154 64
           L178 57 L206 62 L234 49 L259 54 L290 66 L318 59 L336 70 L342 84
           L331 102 L334 118 L323 133 L336 149 L328 161 L309 172 L292 182
           L278 196 L256 208 L236 218 L212 232 L194 249 L180 268 L166 283
           L153 279 L142 262 L125 267 L116 259 L121 244 L108 228 L91 220
           L82 205 L95 190 L107 177 L95 163 L87 148 L100 135 L102 120
           L116 107 L112 92 L124 81 L141 74 Z"
        fill="none"
        stroke="#C5A059"
        strokeWidth="0.9"
        strokeDasharray="3 4"
        opacity="0.7"
      />

      {/* Ganjam district highlight glow */}
      <ellipse
        cx="210"
        cy="214"
        rx="28"
        ry="19"
        fill="#E8C982"
        fillOpacity="0.45"
        stroke="#A82D2D"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* Subtle Mahanadi River curve */}
      <path
        d="M114 112 Q174 134 226 144 Q278 154 336 156"
        stroke="#7BA7AD"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* State label */}
      <text
        x="212"
        y="120"
        textAnchor="middle"
        fill="#8A5F2E"
        fontSize="15"
        fontWeight="700"
        letterSpacing="7"
      >
        ODISHA
      </text>
      <text
        x="212"
        y="138"
        textAnchor="middle"
        fill="#A82D2D"
        fontSize="12"
        fontWeight="600"
        opacity="0.85"
      >
        ଓଡ଼ିଶା
      </text>

      {/* Connecting ceremonial arc inside Ganjam */}
      <path
        d="M196 208 Q210 192 224 218"
        stroke="#A82D2D"
        strokeWidth="2"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />

      {/* Jagannath Prasad Pin */}
      <circle
        cx="196"
        cy="208"
        r="7.5"
        fill="#174C43"
        stroke="#FFF6E7"
        strokeWidth="2"
      />
      <circle cx="196" cy="208" r="2.2" fill="#E8C982" />
      <line x1="188" y1="208" x2="146" y2="200" stroke="#174C43" strokeWidth="1.2" />
      <rect x="26" y="188" width="124" height="24" rx="12" fill="#174C43" />
      <text
        x="88"
        y="204"
        textAnchor="middle"
        fill="#FFF6E7"
        fontSize="10"
        fontWeight="600"
      >
        Jagannath Prasad
      </text>

      {/* Jugudi Pin */}
      <circle
        cx="224"
        cy="218"
        r="7.5"
        fill="#581C2C"
        stroke="#FFF6E7"
        strokeWidth="2"
      />
      <circle cx="224" cy="218" r="2.2" fill="#E8C982" />
      <line x1="232" y1="218" x2="278" y2="224" stroke="#581C2C" strokeWidth="1.2" />
      <rect x="276" y="212" width="90" height="24" rx="12" fill="#581C2C" />
      <text
        x="321"
        y="228"
        textAnchor="middle"
        fill="#FFF6E7"
        fontSize="10"
        fontWeight="600"
      >
        Jugudi
      </text>

      {/* Ganjam caption */}
      <text
        x="210"
        y="246"
        textAnchor="middle"
        fill="#6B1818"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="1.8"
      >
        GANJAM · ଗଞ୍ଜାମ
      </text>
    </svg>
  );
};
