import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Sparkles } from 'lucide-react';
import {
  fetchActiveCategories,
  fetchPhotoOfTheDay,
} from '../../lib/galleryApi';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useGalleryRealtime } from '../../hooks/useGalleryRealtime';
import {
  getDriveThumbnailUrl,
  type GuestPhotoRecord,
  type PhotoCategoryRecord,
} from '../../types/photos';
import { LuxuryStationeryFrame } from '../decorative/OdiaOrnaments';
import { PhotoViewer } from '../gallery/PhotoViewer';

export const PhotoOfTheDayCard: React.FC = () => {
  const [photo, setPhoto] = useState<GuestPhotoRecord | null>(null);
  const [categories, setCategories] = useState<PhotoCategoryRecord[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [viewerOpen, setViewerOpen] = useState(false);

  const loadFeatured = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    try {
      const [featured, cats] = await Promise.all([
        fetchPhotoOfTheDay(),
        fetchActiveCategories(),
      ]);
      // Strict public safeguard: never render non-visible photo
      if (featured && featured.status === 'visible') {
        setPhoto(featured);
      } else {
        setPhoto(null);
        setViewerOpen(false);
      }
      setCategories(cats);
    } catch {
      // Keep graceful empty/fallback state on error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFeatured();
  }, [loadFeatured]);

  useGalleryRealtime({
    channelName: 'photo-of-the-day-sync',
    onSync: () => {
      void loadFeatured();
    },
    enabled: isSupabaseConfigured,
  });

  const categoryName = photo?.category_id
    ? (categories.find((c) => c.id === photo.category_id)?.name ?? null)
    : null;

  return (
    <>
      <LuxuryStationeryFrame className="overflow-hidden p-0">
        <div className="grid md:grid-cols-12">
          {/* Featured Image Area */}
          <div className="relative min-h-[240px] bg-gradient-to-br from-[#4A172B] via-[#3A1222] to-[#2B0F1C] md:col-span-6 md:min-h-[300px]">
            {loading ? (
              <div className="flex h-full w-full items-center justify-center text-[#E8C982]/80">
                <Camera size={28} className="animate-pulse" />
              </div>
            ) : photo ? (
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                aria-label={`Open Photo of the Day shared by ${photo.sharer_name}`}
                className="group relative block h-full w-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#E8C982]"
              >
                <img
                  src={getDriveThumbnailUrl(photo.drive_file_id, 1000)}
                  alt={`Featured wedding moment shared by ${photo.sharer_name}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </button>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center px-6 py-10 text-center text-[#FFF6E7]">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#D8B46A]/65 bg-[#D8B46A]/15 text-[#E8C982]">
                  <Camera size={24} />
                </span>
                <p className="mt-3 font-odia text-lg font-semibold text-[#E8C982]">
                  ଆଜିର ସ୍ମୃତିଚିତ୍ର
                </p>
                <p className="mt-1 max-w-xs text-xs text-[#E6CEB3]">
                  The family&apos;s featured wedding photograph will shine right
                  here once selected.
                </p>
              </div>
            )}
          </div>

          {/* Copy & CTA */}
          <div className="flex flex-col justify-center p-7 text-center sm:p-9 md:col-span-6 md:text-left">
            <span className="mx-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-[#581C2C] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E8C982] md:mx-0">
              <Sparkles size={12} />
              Photo of the Day
            </span>

            <p className="mt-3 font-odia text-sm font-semibold text-[#A82D2D]">
              ଆଜିର ବିଶେଷ ମୁହୂର୍ତ୍ତ
            </p>
            <h2 className="mt-0.5 font-display text-3xl font-bold text-[#581C2C]">
              Featured Wedding Moment
            </h2>

            {photo ? (
              <>
                <p className="mt-2 font-body text-sm text-[#6A4C43]">
                  Shared by{' '}
                  <strong className="font-semibold text-[#581C2C]">
                    {photo.sharer_name}
                  </strong>
                  {categoryName && (
                    <span className="ml-2 rounded-full bg-[#F5E4CA] px-2.5 py-0.5 text-[11px] font-medium text-[#581C2C]">
                      {categoryName}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-[#96683D]">
                  {new Date(photo.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </>
            ) : (
              <p className="mt-2 font-body text-sm leading-relaxed text-[#6A4C43]">
                Have a favorite moment from the wedding? Share your Google Drive
                photo link in our gallery and it may be featured here after
                family approval.
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-4 md:justify-start">
              {photo && (
                <button
                  type="button"
                  onClick={() => setViewerOpen(true)}
                  className="rounded-full bg-[#581C2C] px-4 py-2 text-xs font-semibold text-[#FFF6E7] shadow-sm transition hover:bg-[#6D2237]"
                >
                  View Full Photo
                </button>
              )}
              <Link
                to="/gallery"
                className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#581C2C] transition hover:text-[#A82D2D]"
              >
                <span>Explore Full Gallery</span>
                <ArrowRight
                  size={14}
                  className="text-[#C5A059] transition group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </LuxuryStationeryFrame>

      <PhotoViewer
        photo={viewerOpen ? photo : null}
        currentIndex={0}
        totalCount={photo ? 1 : 0}
        isFeatured
        titleLabel="Photo of the Day"
        categoryLabel={categoryName}
        onClose={() => setViewerOpen(false)}
        onPrev={() => {}}
        onNext={() => {}}
      />
    </>
  );
};
