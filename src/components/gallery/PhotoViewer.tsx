import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ImageOff,
  Loader2,
  RotateCcw,
  Share2,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  getPublicViewUrl,
  type GuestPhotoRecord,
  type PhotoStatus,
} from '../../types/photos';
import { downloadOriginalPhoto } from '../../lib/downloadOriginal';
import { WEDDING_CONFIG } from '../../config/wedding';

export interface PhotoViewerProps {
  photo: GuestPhotoRecord | null;
  currentIndex: number;
  totalCount: number;
  prevPhoto?: GuestPhotoRecord | null;
  nextPhoto?: GuestPhotoRecord | null;
  isFeatured?: boolean;
  showStatusBadge?: boolean;
  showDownloadButton?: boolean;
  requireAuthPreview?: boolean;
  imageSrcOverride?: string | null;
  externalImageError?: string | null;
  titleLabel?: string;
  categoryLabel?: string | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  /** Optional slot for admin moderation actions when reused inside /admin */
  adminControls?: React.ReactNode;
  /** Optional status message displayed above adminControls */
  noticeMessage?: string | null;
  /** When true, prevents Escape from closing (e.g. while an inline confirmation is active) */
  blockEscapeClose?: boolean;
}

const STATUS_BADGE: Record<
  PhotoStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'Pending',
    className: 'bg-[#FFF3CD] text-[#7A5200] border-[#E7AC24]/70',
  },
  visible: {
    label: 'Visible',
    className: 'bg-[#E6F4F1] text-[#174C43] border-[#174C43]/50',
  },
  hidden: {
    label: 'Hidden',
    className: 'bg-[#FCECEB] text-[#A82D2D] border-[#A82D2D]/45',
  },
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function formatZoomLabel(scale: number): string {
  return Number.isInteger(scale) ? `${scale}x` : `${scale.toFixed(1)}x`;
}

export const PhotoViewer: React.FC<PhotoViewerProps> = ({
  photo,
  currentIndex,
  totalCount,
  prevPhoto,
  nextPhoto,
  isFeatured = false,
  showStatusBadge = false,
  showDownloadButton = true,
  requireAuthPreview = false,
  imageSrcOverride = null,
  externalImageError = null,
  titleLabel = 'Wedding Memories',
  categoryLabel = null,
  onClose,
  onPrev,
  onNext,
  adminControls,
  noticeMessage,
  blockEscapeClose = false,
}) => {
  const [imgLoading, setImgLoading] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(
    null
  );

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'shared'>(
    'idle'
  );
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0, moved: false });

  const pinchRef = useRef<{
    active: boolean;
    startDist: number;
    startScale: number;
  }>({ active: false, startDist: 0, startScale: 1 });

  const lastTapRef = useRef<number>(0);

  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  // Reset image & zoom state when switching photos
  useEffect(() => {
    setImgLoading(true);
    setImgError(false);
    setDimensions(null);
    setShareState('idle');
    setDownloadError(null);
    resetZoom();
  }, [photo?.id, resetZoom]);

  // When an authenticated blob URL arrives asynchronously, clear any stale error state
  useEffect(() => {
    if (imageSrcOverride) {
      setImgError(false);
      setImgLoading(true);
    }
  }, [imageSrcOverride]);

  // Preload adjacent public images only when authorized (skip unauthenticated preload in admin mode)
  useEffect(() => {
    if (!photo || showStatusBadge || requireAuthPreview) return;
    const targets = [prevPhoto, nextPhoto].filter(
      (p): p is GuestPhotoRecord => Boolean(p && p.id !== photo.id && p.status === 'visible')
    );
    targets.forEach((item) => {
      const url = getPublicViewUrl(item.id);
      if (!url) return;
      const preload = new Image();
      preload.src = url;
    });
  }, [photo, prevPhoto, nextPhoto, showStatusBadge]);

  // Lock background scroll while open
  useEffect(() => {
    if (!photo) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [photo]);

  const zoomBy = useCallback((delta: number) => {
    setScale((prev) => {
      const next = clamp(Number((prev + delta).toFixed(2)), MIN_ZOOM, MAX_ZOOM);
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    if (!photo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!blockEscapeClose) onClose();
      } else if (e.key === 'ArrowLeft' && totalCount > 1) {
        onPrev();
      } else if (e.key === 'ArrowRight' && totalCount > 1) {
        onNext();
      } else if (e.key === '+' || e.key === '=') {
        zoomBy(0.5);
      } else if (e.key === '-') {
        zoomBy(-0.5);
      } else if (e.key === '0') {
        resetZoom();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photo, blockEscapeClose, totalCount, onClose, onPrev, onNext, zoomBy, resetZoom]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setImgLoading(false);
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setDimensions({ w: img.naturalWidth, h: img.naturalHeight });
    }
  };

  const handleImageError = () => {
    setImgLoading(false);
    setImgError(true);
  };

  const handleShare = async () => {
    if (!photo) return;
    const shareUrl = `${window.location.origin}/?photo=${encodeURIComponent(photo.id)}#gallery`;
    const shareTitle = `${WEDDING_CONFIG.couple.displayNames} — Wedding Memory`;
    const shareText = `A cherished wedding moment shared by ${photo.sharer_name}.`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setShareState('shared');
        window.setTimeout(() => setShareState('idle'), 2200);
        return;
      } catch (err) {
        // User cancelled or share failed — fall through to copy only if unsupported
        if ((err as DOMException)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareState('copied');
      window.setTimeout(() => setShareState('idle'), 2400);
    } catch {
      // Fallback prompt if clipboard is unavailable
      window.prompt('Copy this shareable link:', shareUrl);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 0.35 : -0.35);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (pinchRef.current.active) return;
    const drag = dragRef.current;
    if (!drag.active) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      drag.moved = true;
    }
    if (scale > 1) {
      setOffset({ x: drag.originX + dx, y: drag.originY + dy });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (pinchRef.current.active) return;
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    // Swipe navigation when at 1x zoom
    if (
      scale === 1 &&
      Math.abs(dx) > 55 &&
      Math.abs(dy) < 95 &&
      totalCount > 1
    ) {
      if (dx < 0) onNext();
      else onPrev();
      return;
    }

    // Double-tap / double-click zoom toggle
    if (!drag.moved) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        if (scale > 1) resetZoom();
        else setScale(2.2);
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = {
        active: true,
        startDist: Math.hypot(dx, dy) || 1,
        startScale: scale,
      };
      dragRef.current.active = false;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current.active) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const next = clamp(
        pinchRef.current.startScale * (dist / pinchRef.current.startDist),
        MIN_ZOOM,
        MAX_ZOOM
      );
      setScale(next);
      if (next <= 1) setOffset({ x: 0, y: 0 });
    }
  };

  const handleTouchEnd = () => {
    if (pinchRef.current.active) {
      pinchRef.current.active = false;
    }
  };

  const handleDownload = async () => {
    if (!photo || downloading) return;
    setDownloading(true);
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
      setDownloading(false);
    }
  };

  if (typeof document === 'undefined') return null;

  // Never fall back to the unauthenticated public GET URL when requireAuthPreview is true
  const imageUrl = requireAuthPreview
    ? imageSrcOverride || ''
    : imageSrcOverride || (photo ? getPublicViewUrl(photo.id) : '');

  const showErrorState = Boolean(externalImageError) || imgError;
  const waitingForAuthBlob = Boolean(
    requireAuthPreview && !imageSrcOverride && !externalImageError
  );
  const canSharePublicly = Boolean(photo && photo.status === 'visible');

  return createPortal(
    <AnimatePresence>
      {photo && (
        <motion.div
          key="wedding-photo-viewer"
          role="dialog"
          aria-modal="true"
          aria-label={`Photo shared by ${photo.sharer_name}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex flex-col bg-[#0B0407]/95 text-[#FFF6E7] backdrop-blur-xl"
        >
          {/* Top Toolbar */}
          <div
            className="flex shrink-0 items-center justify-between gap-2 border-b border-[#D8B46A]/20 bg-[#1B0911]/85 px-3 py-2.5 sm:px-5"
            style={{
              paddingTop: 'max(0.625rem, env(safe-area-inset-top))',
            }}
          >
            {/* Left: Label + Counter */}
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="min-w-0 leading-tight">
                <p className="truncate font-display text-sm font-bold tracking-wide text-[#FFF6E7] sm:text-base">
                  {categoryLabel || titleLabel}
                </p>
                <p className="text-[11px] font-medium text-[#D8B46A]">
                  {totalCount > 0 ? `${currentIndex + 1} / ${totalCount}` : '1 / 1'}
                </p>
              </div>
            </div>

            {/* Center: Zoom Controls (desktop/tablet) */}
            <div className="hidden items-center gap-1 rounded-full border border-[#D8B46A]/25 bg-[#0E0409]/70 px-2 py-1 md:flex">
              <button
                type="button"
                onClick={() => zoomBy(-0.5)}
                disabled={scale <= MIN_ZOOM}
                aria-label="Zoom out"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#F5E6CC] transition hover:bg-[#D8B46A]/20 disabled:opacity-35"
              >
                <ZoomOut size={15} />
              </button>
              <span className="min-w-[2.5rem] text-center text-xs font-semibold tabular-nums text-[#E8C982]">
                {formatZoomLabel(scale)}
              </span>
              <button
                type="button"
                onClick={() => zoomBy(0.5)}
                disabled={scale >= MAX_ZOOM}
                aria-label="Zoom in"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#F5E6CC] transition hover:bg-[#D8B46A]/20 disabled:opacity-35"
              >
                <ZoomIn size={15} />
              </button>
              <button
                type="button"
                onClick={resetZoom}
                disabled={scale === 1 && offset.x === 0 && offset.y === 0}
                aria-label="Reset zoom"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#F5E6CC] transition hover:bg-[#D8B46A]/20 disabled:opacity-35"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            {/* Right: Download Original, Share, Close */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Mobile zoom reset when zoomed */}
              {scale > 1 && (
                <button
                  type="button"
                  onClick={resetZoom}
                  aria-label="Reset zoom"
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-[#D8B46A]/50 bg-[#2B0F1C] px-2.5 text-[11px] font-semibold text-[#E8C982] md:hidden"
                >
                  <RotateCcw size={12} />
                  {formatZoomLabel(scale)}
                </button>
              )}

              {showDownloadButton && (
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => void handleDownload()}
                  aria-label="Download original photo"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D8B46A] bg-gradient-to-r from-[#581C2C] to-[#742238] px-3 text-xs font-semibold text-[#FFF6E7] shadow-sm transition hover:brightness-110 disabled:opacity-65 sm:px-3.5"
                >
                  {downloading ? (
                    <Loader2 size={14} className="animate-spin text-[#E8C982]" />
                  ) : (
                    <Download size={14} className="text-[#E8C982]" />
                  )}
                  <span className="hidden sm:inline">
                    {downloading ? 'Downloading...' : 'Download'}
                  </span>
                </button>
              )}

              {canSharePublicly && (
                <button
                  type="button"
                  onClick={() => void handleShare()}
                  aria-label="Share photo link"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D8B46A]/45 bg-[#2B0F1C]/85 px-2.5 text-xs font-semibold text-[#F5E6CC] transition hover:border-[#D8B46A] hover:text-[#FFF6E7] sm:px-3.5"
                >
                  {shareState === 'copied' ? (
                    <>
                      <Check size={14} className="text-[#6FD3BE]" />
                      <span className="hidden sm:inline">Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 size={14} className="text-[#E8C982]" />
                      <span className="hidden sm:inline">Share</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close photo viewer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B46A]/65 bg-[#3A1222] text-[#FFF6E7] transition hover:bg-[#581C2C]"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Center Image Stage */}
          <div
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => {
              if (e.target === e.currentTarget && scale === 1) {
                onClose();
              }
            }}
            className={`relative flex min-h-0 flex-1 select-none items-center justify-center overflow-hidden px-1 py-2 sm:px-14 sm:py-4 ${
              scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
            }`}
            style={{ touchAction: 'none' }}
          >
            {/* Circular Prev / Next Buttons */}
            {totalCount > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPrev();
                  }}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D8B46A]/55 bg-[#1B0911]/80 text-[#FFF6E7] shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-[#581C2C] sm:left-4 sm:h-12 sm:w-12"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNext();
                  }}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D8B46A]/55 bg-[#1B0911]/80 text-[#FFF6E7] shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-[#581C2C] sm:right-4 sm:h-12 sm:w-12"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            {/* Loading Indicator */}
            {(waitingForAuthBlob || imgLoading) && !showErrorState && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#D8B46A]/30 bg-[#1B0911]/80 px-5 py-3.5 backdrop-blur-md">
                  <Loader2 size={26} className="animate-spin text-[#E8C982]" />
                  <span className="text-[11px] text-[#E6CEB3]">
                    Loading photo...
                  </span>
                </div>
              </div>
            )}

            {/* Graceful Error State */}
            {showErrorState ? (
              <div className="mx-4 flex max-w-sm flex-col items-center gap-2 rounded-2xl border border-[#A82D2D]/45 bg-[#1B0911]/90 px-6 py-8 text-center">
                <ImageOff size={32} className="text-[#E8C982]/80" />
                <p className="font-display text-lg font-semibold text-[#FFF6E7]">
                  Unable to load this image
                </p>
                <p className="text-xs text-[#E6CEB3]/80">
                  {externalImageError ||
                    'This image could not be previewed in your browser. It may be an unsupported format (such as HEIC or TIFF) or temporarily unavailable.'}
                </p>
              </div>
            ) : imageUrl ? (
              <AnimatePresence mode="wait">
                <motion.img
                  key={`${photo.id}-${imageUrl}`}
                  src={imageUrl}
                  alt={`Wedding photo shared by ${photo.sharer_name}`}
                  draggable={false}
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="max-h-full max-w-full object-contain transition-transform duration-150 ease-out"
                  style={{
                    transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
                  }}
                />
              </AnimatePresence>
            ) : null}
          </div>

          {/* Bottom Information Bar + Optional Admin Controls */}
          <div
            className="shrink-0 border-t border-[#D8B46A]/20 bg-[#1B0911]/90 px-3 py-2.5 sm:px-5"
            style={{
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
            }}
          >
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {categoryLabel && (
                  <span className="rounded-full border border-[#D8B46A]/45 bg-[#581C2C]/70 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E8C982]">
                    {categoryLabel}
                  </span>
                )}
                <span className="text-[#E6CEB3]">
                  Shared by{' '}
                  <strong className="font-display text-base font-bold text-[#E8C982]">
                    {photo.sharer_name}
                  </strong>
                </span>
                {showStatusBadge && (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_BADGE[photo.status].className}`}
                  >
                    {STATUS_BADGE[photo.status].label}
                  </span>
                )}
                {isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#D8B46A] bg-[#D8B46A]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E8C982]">
                    <Sparkles size={10} />
                    Photo of the Day
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#E6CEB3]/80">
                <span>
                  {new Date(photo.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                {dimensions && (
                  <span className="tabular-nums text-[#D8B46A]/90">
                    {dimensions.w} × {dimensions.h} px
                  </span>
                )}
              </div>
            </div>

            {(downloadError || noticeMessage) && (
              <p
                role="status"
                className="mt-2 text-center text-xs text-[#E8C982]"
              >
                {downloadError || noticeMessage}
              </p>
            )}

            {adminControls && <div className="mt-2.5">{adminControls}</div>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
