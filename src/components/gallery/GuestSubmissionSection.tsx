import React, { useState } from 'react';
import { FolderUp, Link2 } from 'lucide-react';
import type { PhotoCategoryRecord } from '../../types/photos';
import { LuxuryStationeryFrame } from '../decorative/OdiaOrnaments';
import { DirectUploadForm } from './DirectUploadForm';
import { GuestPhotoForm } from './GuestPhotoForm';

interface GuestSubmissionSectionProps {
  categories: PhotoCategoryRecord[];
  onPlaySuccessChime?: () => void;
}

type SubmissionMode = 'direct' | 'drive_link';

export const GuestSubmissionSection: React.FC<GuestSubmissionSectionProps> = ({
  categories,
  onPlaySuccessChime,
}) => {
  const [mode, setMode] = useState<SubmissionMode>('direct');

  return (
    <LuxuryStationeryFrame className="p-5 sm:p-8">
      <div className="flex flex-col items-center justify-between gap-4 border-b border-[#C5A059]/30 pb-5 sm:flex-row">
        <div className="text-center sm:text-left">
          <p className="font-odia text-sm font-semibold text-[#A82D2D]">
            ଆପଣଙ୍କ ଫଟୋ ସେୟାର କରନ୍ତୁ
          </p>
          <h3 className="font-display text-2xl font-bold text-[#581C2C] sm:text-3xl">
            Share Your Wedding Photos
          </h3>
          <p className="mt-0.5 text-xs text-[#6A4C43]">
            No login required · Photos appear publicly only after family
            approval.
          </p>
        </div>

        {/* Mobile-first method switcher */}
        <div
          role="tablist"
          aria-label="Choose photo submission method"
          className="grid w-full grid-cols-2 gap-1.5 rounded-full border border-[#C5A059]/55 bg-[#FFF9EF] p-1 sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'direct'}
            onClick={() => setMode('direct')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              mode === 'direct'
                ? 'bg-[#581C2C] text-[#FFF6E7] shadow-sm'
                : 'text-[#3E2924] hover:text-[#581C2C]'
            }`}
          >
            <FolderUp size={13} />
            Upload Photos
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'drive_link'}
            onClick={() => setMode('drive_link')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              mode === 'drive_link'
                ? 'bg-[#581C2C] text-[#FFF6E7] shadow-sm'
                : 'text-[#3E2924] hover:text-[#581C2C]'
            }`}
          >
            <Link2 size={13} />
            Drive Link
          </button>
        </div>
      </div>

      <div className="mt-5">
        {mode === 'direct' ? (
          <DirectUploadForm
            categories={categories}
            onPlaySuccessChime={onPlaySuccessChime}
          />
        ) : (
          <GuestPhotoForm
            categories={categories}
            onPlaySuccessChime={onPlaySuccessChime}
          />
        )}
      </div>
    </LuxuryStationeryFrame>
  );
};
