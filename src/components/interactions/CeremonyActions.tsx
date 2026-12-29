import React from 'react';
import { MapPin } from 'lucide-react';
import type { CeremonyRecord } from '../../types/wedding';

interface CeremonyActionsProps {
  ceremony: CeremonyRecord;
  showShare?: boolean;
  dark?: boolean;
}

export const CeremonyActions: React.FC<CeremonyActionsProps> = ({
  ceremony,
}) => {
  const directionsUrl =
    ceremony.venue.verifiedCustomerMapUrl ?? ceremony.venue.mapSearchUrl;

  if (!ceremony.venue.confirmed || !directionsUrl) {
    return null;
  }

  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-[#174C43] px-5 py-2.5 text-xs font-medium text-[#FFF6E7] shadow-sm transition hover:bg-[#17675F] sm:text-sm"
      >
        <MapPin size={15} />
        Get Directions
      </a>
    </div>
  );
};
