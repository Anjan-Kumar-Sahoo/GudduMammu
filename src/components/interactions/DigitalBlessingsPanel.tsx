import React from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { DIGITAL_BLESSINGS } from '../../config/wedding';
import { useWedding } from '../../store/WeddingContext';
import { triggerSubtleHaptic } from '../../utilities/haptics';

export const DigitalBlessingsPanel: React.FC<{ dark?: boolean }> = ({
  dark = false,
}) => {
  const { selectedBlessing, setSelectedBlessing, playChime } = useWedding();

  const handleSelect = (blessing: string) => {
    triggerSubtleHaptic(14);
    playChime('celebration');
    setSelectedBlessing(blessing);
  };

  return (
    <section
      aria-label="Interactive Digital Blessings"
      className={`mx-auto max-w-2xl rounded-3xl border p-6 text-center shadow-lg ${
        dark
          ? 'border-[#D1AF63]/60 bg-[#3C192B]/85 text-[#FFF6E7]'
          : 'border-[#C5A059]/60 bg-[#FFF6E7]/90 text-[#3E2924]'
      }`}
    >
      <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#C5A059]/20 px-3 py-1 text-xs font-medium uppercase tracking-wider text-[#C5A059]">
        <Sparkles size={13} />
        Interactive Celebration Feature
      </div>
      <h3 className="font-display text-2xl font-semibold">
        Choose a Blessing for the Couple
      </h3>
      <p
        className={`mt-1 text-xs sm:text-sm ${
          dark ? 'text-[#E6CEB3]' : 'text-[#6A4C43]'
        }`}
      >
        Select a blessing below to illuminate a celebratory wish on screen.
      </p>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {DIGITAL_BLESSINGS.map((blessing) => {
          const isSelected = selectedBlessing === blessing;
          return (
            <button
              key={blessing}
              type="button"
              onClick={() => handleSelect(blessing)}
              className={`rounded-2xl border px-4 py-3 text-left text-xs font-medium transition sm:text-sm ${
                isSelected
                  ? 'border-[#C5A059] bg-[#581C2C] text-[#FFF6E7] shadow-md'
                  : dark
                  ? 'border-[#D1AF63]/35 bg-[#581C2C]/40 text-[#FFF6E7] hover:border-[#D1AF63]'
                  : 'border-[#C5A059]/40 bg-[#FFFDF9] text-[#3E2924] hover:border-[#C5A059]'
              }`}
            >
              {blessing}
            </button>
          );
        })}
      </div>

      {selectedBlessing && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 rounded-2xl border border-[#C5A059] bg-gradient-to-r from-[#581C2C] via-[#651D32] to-[#581C2C] px-5 py-4 text-[#FFF6E7] shadow-md"
        >
          <Heart
            size={18}
            className="mx-auto mb-1.5 text-[#E2B850]"
            fill="#E2B850"
          />
          <p className="font-display text-lg italic">“{selectedBlessing}”</p>
          <p className="mt-1 text-[11px] uppercase tracking-widest text-[#E2B850]">
            A celebratory blessing for Sambit &amp; Suprabha
          </p>
        </div>
      )}
    </section>
  );
};
