import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  FolderUp,
  Loader2,
} from 'lucide-react';
import { submitGuestDrivePhotos } from '../../lib/galleryApi';
import type { PhotoCategoryRecord } from '../../types/photos';
import { LuxuryStationeryFrame } from '../decorative/OdiaOrnaments';
import { triggerSubtleHaptic } from '../../utilities/haptics';

interface GuestPhotoFormProps {
  categories: PhotoCategoryRecord[];
  onPlaySuccessChime?: () => void;
}

export const GuestPhotoForm: React.FC<GuestPhotoFormProps> = ({
  categories,
  onPlaySuccessChime,
}) => {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [link, setLink] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [detailMsg, setDetailMsg] = useState<string | null>(null);
  const [truncatedWarning, setTruncatedWarning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // If currently selected category becomes disabled/removed, clear selection
  useEffect(() => {
    if (categoryId && !categories.some((c) => c.id === categoryId)) {
      setCategoryId('');
    }
  }, [categories, categoryId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSuccessMsg(null);
    setDetailMsg(null);
    setTruncatedWarning(false);
    setErrorMsg(null);

    const cleanName = name.trim();
    const cleanLink = link.trim();

    if (!cleanName) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (cleanName.length > 80) {
      setErrorMsg('Name must be 80 characters or fewer.');
      return;
    }
    if (!categoryId) {
      setErrorMsg('Please select a wedding event category.');
      return;
    }
    if (!cleanLink) {
      setErrorMsg('Please paste a Google Drive file or folder link.');
      return;
    }

    try {
      const parsed = new URL(cleanLink);
      if (!parsed.hostname.endsWith('drive.google.com')) {
        setErrorMsg(
          'Please enter a valid Google Drive link (drive.google.com).'
        );
        return;
      }
    } catch {
      setErrorMsg('Please enter a valid Google Drive URL.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, errorMessage } = await submitGuestDrivePhotos({
        name: cleanName,
        link: cleanLink,
        category_id: categoryId,
      });

      if (errorMessage) {
        setErrorMsg(errorMessage);
        return;
      }

      triggerSubtleHaptic([12, 24]);
      onPlaySuccessChime?.();

      const submittedCount = data?.submitted ?? 0;
      const duplicateCount = data?.duplicates ?? 0;

      if (submittedCount === 0 && duplicateCount > 0) {
        setDetailMsg(
          `All ${duplicateCount} photo${duplicateCount === 1 ? '' : 's'} in this link were already submitted earlier.`
        );
      } else {
        setSuccessMsg(
          'Your photographs have been submitted successfully and are awaiting family approval.'
        );
        const parts: string[] = [];
        if (submittedCount > 0) {
          parts.push(
            `${submittedCount} new photo${submittedCount === 1 ? '' : 's'} added for review`
          );
        }
        if (duplicateCount > 0) {
          parts.push(
            `${duplicateCount} duplicate${duplicateCount === 1 ? '' : 's'} skipped`
          );
        }
        if (parts.length > 0) {
          setDetailMsg(parts.join(' · '));
        }
      }

      if (data?.truncated) {
        setTruncatedWarning(true);
      }

      setLink('');
    } catch {
      setErrorMsg(
        'Network error while submitting photographs. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LuxuryStationeryFrame className="p-6 sm:p-9">
      <div className="grid gap-7 md:grid-cols-5 md:items-start">
        <div className="md:col-span-2">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A059]/60 bg-[#581C2C] text-[#E8C982]">
            <FolderUp size={20} />
          </div>
          <p className="mt-3 font-odia text-sm font-semibold text-[#A82D2D]">
            ଆପଣଙ୍କ ଫଟୋ ସେୟାର କରନ୍ତୁ
          </p>
          <h3 className="font-display text-2xl font-bold text-[#581C2C] sm:text-3xl">
            Share Your Photos
          </h3>

          <ol className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#6A4C43] sm:text-sm">
            <li>1. Upload photographs to Google Drive.</li>
            <li>
              2. Set sharing to{' '}
              <strong className="text-[#3E2924]">
                “Anyone with the link”
              </strong>
              .
            </li>
            <li>3. Select the appropriate wedding event.</li>
            <li>4. Submit the link for family review.</li>
            <li>
              5. Photographs appear here only after administrator approval.
            </li>
          </ol>

          <div className="mt-4 rounded-xl border border-[#C5A059]/40 bg-[#FFF9EF] p-3 text-[11px] leading-relaxed text-[#6A4C43]">
            <p className="flex items-start gap-1.5">
              <Camera size={13} className="mt-0.5 shrink-0 text-[#A82D2D]" />
              <span>
                Approved photographs and your name will be publicly displayed on
                this wedding website. Website moderation controls site
                visibility, not Google Drive sharing permissions.
              </span>
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-3.5 md:col-span-3"
          noValidate
        >
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sharer-name"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#581C2C]"
              >
                Your Name *
              </label>
              <input
                id="sharer-name"
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Priya & Rahul"
                className="w-full rounded-xl border border-[#C5A059]/55 bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#3E2924] placeholder:text-[#96683D]/60 focus:border-[#581C2C] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40"
              />
            </div>

            <div>
              <label
                htmlFor="upload-category"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#581C2C]"
              >
                Event / Category *
              </label>
              <select
                id="upload-category"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-[#C5A059]/55 bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#3E2924] focus:border-[#581C2C] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40"
              >
                <option value="">Select wedding event...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="drive-url"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#581C2C]"
            >
              Google Drive File or Folder Link *
            </label>
            <input
              id="drive-url"
              type="url"
              required
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://drive.google.com/drive/folders/..."
              className="w-full rounded-xl border border-[#C5A059]/55 bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#3E2924] placeholder:text-[#96683D]/60 focus:border-[#581C2C] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40"
            />
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="rounded-xl border border-[#A82D2D]/35 bg-[#FFF5F3] px-3.5 py-2.5 text-xs text-[#A82D2D]"
            >
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-[#174C43]/35 bg-[#EFF7F5] px-3.5 py-2.5 text-xs text-[#174C43]"
            >
              <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">{successMsg}</p>
                {detailMsg && (
                  <p className="mt-0.5 text-[11px] opacity-90">{detailMsg}</p>
                )}
              </div>
            </div>
          )}

          {!successMsg && detailMsg && (
            <p
              role="status"
              className="rounded-xl border border-[#C5A059]/55 bg-[#FFF9E6] px-3.5 py-2.5 text-xs text-[#7A5200]"
            >
              {detailMsg}
            </p>
          )}

          {truncatedWarning && (
            <p
              role="status"
              className="flex items-start gap-2 rounded-xl border border-[#E7AC24]/60 bg-[#FFF9E6] px-3.5 py-2.5 text-xs text-[#7A5200]"
            >
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              <span>
                This folder contained more than the per-submission limit (up to
                500 photos). Only the first batch was submitted — you can split
                remaining photos into another folder if needed.
              </span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || categories.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#581C2C] px-6 py-3 text-sm font-semibold text-[#FFF6E7] shadow-md transition hover:bg-[#6D2237] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Reading Drive Link...
              </>
            ) : (
              <>
                <FolderUp size={15} className="text-[#E8C982]" />
                Submit Photos for Review
              </>
            )}
          </button>
        </form>
      </div>
    </LuxuryStationeryFrame>
  );
};
