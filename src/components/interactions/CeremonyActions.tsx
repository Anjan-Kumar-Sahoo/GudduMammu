import React, { useState } from 'react';
import { CalendarPlus, Check, Copy, MapPin, Share2 } from 'lucide-react';
import type { CeremonyRecord } from '../../types/wedding';
import { downloadCeremonyIcs } from '../../utilities/calendar';
import {
  buildWhatsAppShareUrl,
  copyInvitationLink,
  triggerNativeShare,
} from '../../utilities/sharing';
import { triggerSubtleHaptic } from '../../utilities/haptics';

interface CeremonyActionsProps {
  ceremony: CeremonyRecord;
  showShare?: boolean;
  dark?: boolean;
}

export const CeremonyActions: React.FC<CeremonyActionsProps> = ({
  ceremony,
  showShare = false,
  dark = false,
}) => {
  const [copied, setCopied] = useState(false);

  const btnOutline = dark
    ? 'border-[#D1AF63]/70 text-[#FFF6E7] hover:bg-[#D1AF63]/15'
    : 'border-[#C5A059]/75 text-[#3E2924] hover:bg-[#C5A059]/15';

  const handleCalendar = () => {
    triggerSubtleHaptic(10);
    downloadCeremonyIcs(ceremony);
  };

  const handleCopy = async () => {
    triggerSubtleHaptic(10);
    const res = await copyInvitationLink();
    if (res === 'copied') {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleShare = async () => {
    triggerSubtleHaptic(10);
    await triggerNativeShare();
  };

  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
      <button
        type="button"
        onClick={handleCalendar}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm ${btnOutline}`}
      >
        <CalendarPlus size={15} />
        Add to Calendar
      </button>

      {ceremony.venue.confirmed && ceremony.venue.mapSearchUrl && (
        <a
          href={ceremony.venue.mapSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#174C43] px-4 py-2 text-xs font-medium text-[#FFF6E7] shadow-sm transition hover:bg-[#17675F] sm:text-sm"
        >
          <MapPin size={15} />
          Get Directions
        </a>
      )}

      {showShare && (
        <>
          <a
            href={buildWhatsAppShareUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#581C2C] px-4 py-2 text-xs font-medium text-[#FFF6E7] shadow-sm transition hover:bg-[#A82D2D] sm:text-sm"
          >
            <Share2 size={15} />
            Share on WhatsApp
          </a>

          <button
            type="button"
            onClick={handleShare}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm ${btnOutline}`}
          >
            <Share2 size={15} />
            Share
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm ${btnOutline}`}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Link Copied' : 'Copy Link'}
          </button>
        </>
      )}
    </div>
  );
};
