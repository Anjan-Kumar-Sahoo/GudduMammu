import React, { useEffect, useState } from 'react';
import { WEDDING_CONFIG } from '../../config/wedding';

interface TimeRemaining {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateRemaining(targetIso: string): TimeRemaining {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - Date.now();

  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { expired: false, days, hours, minutes, seconds };
}

export const WeddingCountdown: React.FC = () => {
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    calculateRemaining(WEDDING_CONFIG.primaryDate.isoTarget)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining(calculateRemaining(WEDDING_CONFIG.primaryDate.isoTarget));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (remaining.expired) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-xl rounded-3xl border border-[#C5A059]/65 bg-[#FFF6E7]/90 px-6 py-5 text-center shadow-md"
      >
        <p className="font-display text-xl font-semibold text-[#581C2C]">
          The Auspicious Celebrations Have Begun
        </p>
        <p className="mt-1 text-sm text-[#6A4C43]">
          Thank you for joining Sambit &amp; Suprabha in their sacred union.
        </p>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: remaining.days },
    { label: 'Hours', value: remaining.hours },
    { label: 'Minutes', value: remaining.minutes },
    { label: 'Seconds', value: remaining.seconds },
  ];

  return (
    <section
      aria-label="Countdown to Sambit and Suprabha's Wedding"
      className="mx-auto max-w-xl rounded-3xl border border-[#C5A059]/65 bg-[#FFF6E7]/90 px-4 py-6 text-center shadow-lg sm:px-8"
    >
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#96683D]">
        Counting Down To The Sacred Wedding
      </p>
      <p className="mt-1 font-display text-sm text-[#3E2924]">
        31 January 2027 · 4:30 PM IST
      </p>

      <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-4">
        {units.map((u) => (
          <div
            key={u.label}
            className="rounded-2xl border border-[#C5A059]/40 bg-[#FFFDF9] px-2 py-3 shadow-sm"
          >
            <span className="block font-display text-2xl font-bold text-[#581C2C] sm:text-3xl">
              {String(u.value).padStart(2, '0')}
            </span>
            <span className="mt-0.5 block text-[11px] uppercase tracking-wider text-[#6A4C43]">
              {u.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
