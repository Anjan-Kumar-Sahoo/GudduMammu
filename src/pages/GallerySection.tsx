import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Download,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Star,
} from 'lucide-react';
import {
  fetchActiveCategories,
  fetchPublicCategoryCounts,
  fetchPublicPhotoById,
  fetchPublicPhotosPage,
} from '../lib/galleryApi';
import { downloadOriginalPhoto } from '../lib/downloadOriginal';
import { isSupabaseConfigured } from '../lib/supabase';
import { useGalleryRealtime } from '../hooks/useGalleryRealtime';
import { formatIstTimestamp } from '../config/galleryCategories';
import {
  getDriveThumbnailUrl,
  type GuestPhotoRecord,
  type PhotoCategoryRecord,
  type PublicCategoryCounts,
} from '../types/photos';
import { useWedding } from '../store/WeddingContext';
import { LuxuryStationeryFrame } from '../components/decorative/OdiaOrnaments';
import {
  KalingaTempleCrest,
  PattachitraBorderBand,
} from '../components/decorative/PattachitraPatterns';
import { PhotoViewer } from '../components/gallery/PhotoViewer';
import { GuestPhotoForm } from '../components/gallery/GuestPhotoForm';
import { triggerSubtleHaptic } from '../utilities/haptics';

const PAGE_SIZE = 24;

const SKELETON_HEIGHTS = [
  'h-52',
  'h-72',
  'h-60',
  'h-80',
  'h-64',
  'h-48',
  'h-72',
  'h-56',
];

export const GallerySection: React.FC = () => {
  const { reducedMotion, playChime } = useWedding();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState<PhotoCategoryRecord[]>([]);
  const [counts, setCounts] = useState<PublicCategoryCounts>({
    total: 0,
    byCategory: {},
  });
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);

  const [photos, setPhotos] = useState<GuestPhotoRecord[]>([]);
  const [filteredTotalCount, setFilteredTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [linkedPhoto, setLinkedPhoto] = useState<GuestPhotoRecord | null>(null);
  const [sharedLinkNotice, setSharedLinkNotice] = useState<string | null>(null);

  // Individual photo download state
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const isSyncingRef = useRef(false);
  const activeCategoryRef = useRef<string | null>(null);
  const loadedCountRef = useRef<number>(PAGE_SIZE);
  const openViewerPhotoIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeCategoryRef.current = activeCategoryId;
  }, [activeCategoryId]);

  useEffect(() => {
    loadedCountRef.current = Math.max(PAGE_SIZE, photos.length);
  }, [photos.length]);

  const currentViewerPhoto =
    linkedPhoto ??
    (selectedIndex !== null ? (photos[selectedIndex] ?? null) : null);

  useEffect(() => {
    openViewerPhotoIdRef.current = currentViewerPhoto?.id ?? null;
  }, [currentViewerPhoto?.id]);

  // Core authorized public sync (always strictly `status = 'visible'`)
  const syncGallery = useCallback(
    async (opts?: { categoryOverride?: string | null; resetLimit?: boolean }) => {
      if (!isSupabaseConfigured || isSyncingRef.current) {
        if (!isSupabaseConfigured) setLoading(false);
        return;
      }

      isSyncingRef.current = true;
      setFetchError(null);

      try {
        const activeCats = await fetchActiveCategories();
        setCategories(activeCats);

        // If selected category was disabled/removed, switch back to All gracefully
        let effectiveCategoryId =
          opts?.categoryOverride !== undefined
            ? opts.categoryOverride
            : activeCategoryRef.current;

        if (
          effectiveCategoryId &&
          !activeCats.some((c) => c.id === effectiveCategoryId)
        ) {
          effectiveCategoryId = null;
          setActiveCategoryId(null);
        }

        const targetLimit = opts?.resetLimit
          ? PAGE_SIZE
          : Math.max(PAGE_SIZE, loadedCountRef.current);

        const [nextCounts, pageResult] = await Promise.all([
          fetchPublicCategoryCounts(activeCats.map((c) => c.id)),
          fetchPublicPhotosPage({
            categoryId: effectiveCategoryId,
            offset: 0,
            limit: targetLimit,
          }),
        ]);

        // Defensive client-side safeguard in addition to RLS + `.eq('status', 'visible')`
        const visibleOnly = pageResult.photos.filter(
          (p) => p.status === 'visible'
        );

        setCounts(nextCounts);
        setPhotos(visibleOnly);
        setFilteredTotalCount(pageResult.totalCount);
        setLastSyncedAt(new Date());

        // Revalidate currently open viewer photo so hidden/pending photos disappear immediately
        const openId = openViewerPhotoIdRef.current;
        if (openId) {
          const stillVisible = await fetchPublicPhotoById(openId);
          if (!stillVisible || stillVisible.status !== 'visible') {
            setSelectedIndex(null);
            setLinkedPhoto(null);
            setSharedLinkNotice(
              'This photograph is no longer publicly available.'
            );
          } else {
            setLinkedPhoto((prev) =>
              prev && prev.id === openId ? stillVisible : prev
            );
          }
        }
      } catch {
        setFetchError('Could not load photographs right now. Please try again.');
      } finally {
        isSyncingRef.current = false;
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void syncGallery();
  }, [syncGallery]);

  const { isLiveConnected } = useGalleryRealtime({
    channelName: 'public-gallery-sync',
    onSync: () => {
      void syncGallery();
    },
    enabled: isSupabaseConfigured,
  });

  // Handle shared ?photo={id} deep links directly against Supabase (`status = 'visible'`)
  const linkedPhotoParam = searchParams.get('photo');
  useEffect(() => {
    if (!linkedPhotoParam || !isSupabaseConfigured) return;

    let cancelled = false;
    fetchPublicPhotoById(linkedPhotoParam)
      .then((found) => {
        if (cancelled) return;
        if (found && found.status === 'visible') {
          setSharedLinkNotice(null);
          const idx = photos.findIndex((p) => p.id === found.id);
          if (idx !== -1) {
            setLinkedPhoto(null);
            setSelectedIndex(idx);
          } else {
            setSelectedIndex(null);
            setLinkedPhoto(found);
          }
        } else {
          setSelectedIndex(null);
          setLinkedPhoto(null);
          setSharedLinkNotice(
            'That shared photograph is unavailable or awaiting family approval.'
          );
        }
      })
      .catch(() => {
        if (cancelled) return;
        setSharedLinkNotice('Could not open that shared photograph right now.');
      });

    return () => {
      cancelled = true;
    };
  }, [linkedPhotoParam, photos]);

  const handleCategoryChange = (categoryId: string | null) => {
    triggerSubtleHaptic(8);
    playChime('soft');
    setActiveCategoryId(categoryId);
    setSelectedIndex(null);
    setLinkedPhoto(null);
    setLoading(true);
    void syncGallery({ categoryOverride: categoryId, resetLimit: true });
  };

  const handleLoadMore = async () => {
    if (loadingMore || !isSupabaseConfigured) return;
    setLoadingMore(true);
    try {
      const result = await fetchPublicPhotosPage({
        categoryId: activeCategoryId,
        offset: photos.length,
        limit: PAGE_SIZE,
      });
      const existingIds = new Set(photos.map((p) => p.id));
      const newOnes = result.photos.filter(
        (p) => p.status === 'visible' && !existingIds.has(p.id)
      );
      setPhotos((prev) => [...prev, ...newOnes]);
      setFilteredTotalCount(result.totalCount);
    } catch {
      setFetchError('Could not load additional photographs right now.');
    } finally {
      setLoadingMore(false);
    }
  };

  const handleCloseViewer = () => {
    setSelectedIndex(null);
    setLinkedPhoto(null);
    if (searchParams.has('photo')) {
      const next = new URLSearchParams(searchParams);
      next.delete('photo');
      setSearchParams(next, { replace: true });
    }
  };

  const handlePrevPhoto = () => {
    if (linkedPhoto || photos.length <= 1 || selectedIndex === null) return;
    setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length);
  };

  const handleNextPhoto = () => {
    if (linkedPhoto || photos.length <= 1 || selectedIndex === null) return;
    setSelectedIndex((selectedIndex + 1) % photos.length);
  };

  const getCategoryNameById = (catId: string | null): string | null => {
    if (!catId) return null;
    return categories.find((c) => c.id === catId)?.name ?? null;
  };

  const handleDownloadSingle = async (
    e: React.MouseEvent,
    photo: GuestPhotoRecord
  ) => {
    e.stopPropagation();
    if (downloadingId) return;
    setDownloadingId(photo.id);
    setDownloadError(null);
    try {
      await downloadOriginalPhoto(photo);
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : 'Unable to download this photograph right now.'
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const hasMore = photos.length < filteredTotalCount;
  const activeCategoryName = getCategoryNameById(activeCategoryId);
  const viewerTotalCount = linkedPhoto ? 1 : photos.length;
  const viewerIndex = linkedPhoto ? 0 : (selectedIndex ?? 0);
  const prevPhoto =
    !linkedPhoto && selectedIndex !== null && photos.length > 1
      ? photos[(selectedIndex - 1 + photos.length) % photos.length]
      : null;
  const nextPhoto =
    !linkedPhoto && selectedIndex !== null && photos.length > 1
      ? photos[(selectedIndex + 1) % photos.length]
      : null;

  return (
    <section
      id="gallery"
      className="relative z-20 mx-auto max-w-6xl scroll-mt-20 px-3 pb-16 pt-24 sm:px-6"
    >
      {/* 1. Compact Full-Width Ceremonial Header */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65 }}
        className="overflow-hidden rounded-3xl border border-[#C5A059]/65 bg-gradient-to-b from-[#4E162B] via-[#3A1222] to-[#260B17] text-center text-[#FFF6E7] shadow-xl"
      >
        <div className="px-5 py-8 sm:px-8 sm:py-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D8B46A]/55 bg-[#D8B46A]/10 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8C982]">
            {isLiveConnected ? (
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6FD3BE] opacity-80" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#6FD3BE]" />
              </span>
            ) : (
              <span
                className="h-2 w-2 rounded-full bg-[#E8C982]/60"
                aria-hidden="true"
              />
            )}
            {isLiveConnected ? 'Live Wedding Memories' : 'Wedding Memories'}
          </span>

          <h2 className="mt-3 font-display text-3xl font-bold tracking-wide text-[#FFF6E7] sm:text-5xl">
            Live Wedding Gallery
          </h2>
          <p className="mt-1 font-odia text-xl font-semibold text-[#E8C982] sm:text-2xl">
            ସ୍ମୃତିଚିତ୍ର
          </p>
          <p className="mx-auto mt-2 max-w-2xl font-body text-xs leading-relaxed text-[#E6CEB3] sm:text-sm">
            Every celebration, every smile, every sacred moment — captured and
            shared by the people we love.
          </p>
        </div>
        <PattachitraBorderBand variant="gold-on-maroon" />
      </motion.div>

      {/* 2. Dynamic Event Category Filter Bar + Controls */}
      <div className="mt-6 space-y-3 rounded-2xl border border-[#C5A059]/45 bg-[#FFFDF9]/90 p-3 shadow-sm backdrop-blur-sm sm:p-4">
        <div
          role="tablist"
          aria-label="Filter gallery by event category"
          className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategoryId === null}
            onClick={() => handleCategoryChange(null)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              activeCategoryId === null
                ? 'border-[#581C2C] bg-[#581C2C] text-[#FFF6E7] shadow-sm'
                : 'border-[#C5A059]/60 bg-[#FFF9EF] text-[#3E2924] hover:border-[#581C2C]'
            }`}
          >
            All ({counts.total})
          </button>

          {categories.map((cat) => {
            const active = activeCategoryId === cat.id;
            const count = counts.byCategory[cat.id] ?? 0;
            const isEmpty = count === 0;

            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat.id)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[#581C2C] bg-[#581C2C] text-[#FFF6E7] shadow-sm'
                    : isEmpty
                      ? 'border-[#C5A059]/30 bg-[#FFF9EF]/60 text-[#6A4C43]/60 hover:border-[#C5A059]/60 hover:text-[#3E2924]'
                      : 'border-[#C5A059]/60 bg-[#FFF9EF] text-[#3E2924] hover:border-[#581C2C] hover:text-[#581C2C]'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#C5A059]/25 pt-3 text-xs text-[#6A4C43]">
          <p className="font-medium text-[#581C2C]">
            <strong className="font-bold">{counts.total}</strong> approved{' '}
            {counts.total === 1 ? 'photograph' : 'photographs'}
            {activeCategoryName && (
              <span className="ml-1.5 text-[#96683D]">
                · Showing {filteredTotalCount} in {activeCategoryName}
              </span>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {lastSyncedAt && (
              <span className="text-[11px] text-[#96683D]">
                Synced {formatIstTimestamp(lastSyncedAt)} IST
              </span>
            )}
            <button
              type="button"
              onClick={() => void syncGallery()}
              disabled={loading || !isSupabaseConfigured}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059] bg-[#FFF9EF] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#581C2C] transition hover:bg-[#C5A059]/15 disabled:cursor-not-allowed disabled:opacity-55"
            >
              <RefreshCw
                size={12}
                className={loading ? 'animate-spin' : ''}
              />
              Check for New Photos
            </button>
          </div>
        </div>
      </div>

      {downloadError && (
        <p
          role="alert"
          className="mt-4 rounded-2xl border border-[#A82D2D]/35 bg-[#FFF5F3] px-4 py-2.5 text-center text-xs text-[#A82D2D]"
        >
          {downloadError}
        </p>
      )}

      {sharedLinkNotice && (
        <p
          role="status"
          className="mt-4 rounded-2xl border border-[#C5A059]/50 bg-[#FFF9E6] px-4 py-2.5 text-center text-xs text-[#6B4229]"
        >
          {sharedLinkNotice}
        </p>
      )}

      {/* 3. Responsive Masonry Photography Grid */}
      <div className="mt-6">
        {loading ? (
          <div className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
            {SKELETON_HEIGHTS.map((heightClass, i) => (
              <div
                key={i}
                className={`mb-3 break-inside-avoid animate-pulse rounded-2xl border border-[#C5A059]/25 bg-gradient-to-br from-[#F3E2C6] via-[#FAF0DF] to-[#EAD3B1] sm:mb-4 ${heightClass}`}
              />
            ))}
          </div>
        ) : fetchError ? (
          <div className="rounded-2xl border border-[#A82D2D]/35 bg-[#FFF5F3] p-6 text-center text-sm text-[#A82D2D]">
            {fetchError}
          </div>
        ) : photos.length === 0 ? (
          <LuxuryStationeryFrame className="px-6 py-12 text-center">
            <ImageIcon
              size={36}
              className="mx-auto text-[#C5A059]"
              strokeWidth={1.5}
            />
            <h3 className="mt-3 font-display text-2xl font-semibold text-[#581C2C]">
              {activeCategoryId === null
                ? 'The Gallery Awaits Its First Memories'
                : `No Approved Photos in ${activeCategoryName ?? 'This Category'} Yet`}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-[#6A4C43] sm:text-sm">
              {activeCategoryId !== null
                ? 'Select All to view approved wedding moments, or share new photos below.'
                : isSupabaseConfigured
                  ? 'Share your Google Drive photo link below — once approved by the family, your photos will appear right here with your name.'
                  : 'Connect your Supabase project keys to start collecting and displaying approved wedding photos from guests.'}
            </p>
          </LuxuryStationeryFrame>
        ) : (
          <>
            <div className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
              {photos.map((photo, idx) => {
                const isDownloading = downloadingId === photo.id;
                return (
                  <motion.div
                    key={photo.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min((idx % PAGE_SIZE) * 0.02, 0.25),
                    }}
                    className="group relative mb-3 break-inside-avoid overflow-hidden rounded-xl border border-[#C5A059]/45 bg-[#2B0F1C]/5 shadow-sm transition hover:border-[#C5A059] hover:shadow-lg sm:mb-4 sm:rounded-2xl"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSharedLinkNotice(null);
                        setLinkedPhoto(null);
                        setSelectedIndex(idx);
                      }}
                      className="block w-full text-left"
                    >
                      <img
                        src={getDriveThumbnailUrl(photo.drive_file_id, 800)}
                        alt={`Wedding photo shared by ${photo.sharer_name}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="block h-auto w-full transition duration-500 group-hover:scale-[1.03]"
                      />

                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E0812]/85 via-[#1E0812]/35 to-transparent px-3 pb-2.5 pt-8 pr-11 opacity-95 transition group-hover:opacity-100">
                        <p className="truncate text-[11px] font-medium text-[#FFF6E7] sm:text-xs">
                          Shared by{' '}
                          <span className="font-semibold text-[#E8C982]">
                            {photo.sharer_name}
                          </span>
                        </p>
                      </div>
                    </button>

                    {photo.is_featured && (
                      <span
                        title="Photo of the Day"
                        aria-label="Photo of the Day"
                        className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full border border-[#E8C982] bg-[#2B0F1C]/85 px-2 py-0.5 text-[10px] font-semibold text-[#E8C982] backdrop-blur-sm"
                      >
                        <Star size={10} fill="#E8C982" />
                        <span className="hidden sm:inline">Featured</span>
                      </span>
                    )}

                    {/* Individual Original Download Icon */}
                    <button
                      type="button"
                      disabled={Boolean(downloadingId)}
                      onClick={(e) => void handleDownloadSingle(e, photo)}
                      aria-label={`Download original photo shared by ${photo.sharer_name}`}
                      title="Download original photo"
                      className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full border border-[#D8B46A]/75 bg-[#2B0F1C]/85 text-[#E8C982] shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-[#581C2C] disabled:opacity-65"
                    >
                      {isDownloading ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Download size={14} />
                      )}
                    </button>
                  </motion.div>
                );
              })}
            </div>

            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => void handleLoadMore()}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C5A059] bg-[#581C2C] px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#FFF6E7] shadow-md transition hover:bg-[#6E2238] disabled:opacity-65"
                >
                  {loadingMore ? (
                    <>
                      <RefreshCw size={13} className="animate-spin" />
                      Loading More...
                    </>
                  ) : (
                    <>
                      Load More Photographs ({filteredTotalCount - photos.length}{' '}
                      remaining)
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <KalingaTempleCrest className="my-10" />

      {/* 4. Share Your Photos Form (Dynamic Active Categories) */}
      <GuestPhotoForm
        categories={categories}
        onPlaySuccessChime={() => playChime('celebration')}
      />

      {/* 5. Full-Screen Immersive Photo Viewer */}
      <PhotoViewer
        photo={currentViewerPhoto}
        currentIndex={viewerIndex}
        totalCount={viewerTotalCount}
        prevPhoto={prevPhoto}
        nextPhoto={nextPhoto}
        isFeatured={Boolean(currentViewerPhoto?.is_featured)}
        titleLabel="Wedding Memories"
        categoryLabel={
          currentViewerPhoto
            ? getCategoryNameById(currentViewerPhoto.category_id)
            : null
        }
        onClose={handleCloseViewer}
        onPrev={handlePrevPhoto}
        onNext={handleNextPhoto}
      />
    </section>
  );
};
