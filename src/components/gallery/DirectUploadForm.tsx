import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileImage,
  Pause,
  Play,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DirectUploadQueue,
  clearPendingUploadSession,
  loadPendingUploadSession,
  type PersistedUploadSession,
  type QueueSnapshot,
} from '../../lib/directUploadQueue';
import {
  canBrowserPreviewMime,
  detectSupportedImageMime,
  formatFileSize,
  type PhotoCategoryRecord,
} from '../../types/photos';
import { triggerSubtleHaptic } from '../../utilities/haptics';

interface SelectedLocalPhoto {
  clientFileId: string;
  file: File;
  mimeType: string;
}

const MAX_FILES_PER_BATCH = 1000;
const PREVIEW_PAGE_SIZE = 24;
const ACCEPTED_TYPES =
  'image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,image/tiff,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.avif,.heic,.heif,.tif,.tiff,.bmp';

function formatEta(seconds: number | null): string {
  if (!seconds || !Number.isFinite(seconds)) return '';
  if (seconds < 60) return `~${seconds}s left`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `~${mins}m ${secs}s left`;
}

/**
 * Generates & safely revokes an object URL ONLY for the currently visible
 * preview page so selecting 1,000 photos never exhausts browser memory.
 */
const PreviewThumb: React.FC<{
  item: SelectedLocalPhoto;
  disabled: boolean;
  onRemove: (id: string) => void;
}> = ({ item, disabled, onRemove }) => {
  const canPreview = canBrowserPreviewMime(item.mimeType);
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!canPreview) return;
    const objUrl = URL.createObjectURL(item.file);
    setUrl(objUrl);
    return () => {
      URL.revokeObjectURL(objUrl);
    };
  }, [item.file, canPreview]);

  return (
    <div className="group relative overflow-hidden rounded-xl border border-[#C5A059]/45 bg-[#FFF9EF]">
      <div className="flex aspect-square w-full items-center justify-center bg-[#F4E6CE]">
        {url ? (
          <img
            src={url}
            alt={item.file.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 px-2 text-center text-[#6A4C43]">
            <FileImage size={20} className="text-[#96683D]" />
            <span className="line-clamp-2 text-[9px] font-medium leading-tight">
              {item.file.name}
            </span>
          </div>
        )}
      </div>

      {!disabled && (
        <button
          type="button"
          onClick={() => onRemove(item.clientFileId)}
          aria-label={`Remove ${item.file.name}`}
          className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#2B0F1C]/80 text-[#FFF6E7] shadow-sm transition hover:bg-[#A82D2D]"
        >
          <X size={12} />
        </button>
      )}

      <div className="truncate px-1.5 py-1 text-[9px] text-[#6A4C43]">
        {formatFileSize(item.file.size)}
      </div>
    </div>
  );
};

interface DirectUploadFormProps {
  categories: PhotoCategoryRecord[];
  onPlaySuccessChime?: () => void;
}

export const DirectUploadForm: React.FC<DirectUploadFormProps> = ({
  categories,
  onPlaySuccessChime,
}) => {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selected, setSelected] = useState<SelectedLocalPhoto[]>([]);
  const [previewPage, setPreviewPage] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [rejectedSummary, setRejectedSummary] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<QueueSnapshot | null>(null);
  const [savedSession, setSavedSession] =
    useState<PersistedUploadSession | null>(() => loadPendingUploadSession());

  const fileInputRef = useRef<HTMLInputElement>(null);
  const queueRef = useRef<DirectUploadQueue | null>(null);

  const isUploading = Boolean(snapshot?.isRunning);
  const isBatchActive = Boolean(
    snapshot &&
      (snapshot.isRunning ||
        snapshot.isPaused ||
        snapshot.completedFiles < snapshot.totalFiles)
  );

  // Warn before leaving page while uploads are active
  useEffect(() => {
    if (!isUploading) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isUploading]);

  // Clear stale category selection if disabled remotely
  useEffect(() => {
    if (categoryId && !categories.some((c) => c.id === categoryId)) {
      setCategoryId('');
    }
  }, [categories, categoryId]);

  const totalSelectedBytes = useMemo(
    () => selected.reduce((sum, item) => sum + item.file.size, 0),
    [selected]
  );

  const totalPreviewPages = Math.max(
    1,
    Math.ceil(selected.length / PREVIEW_PAGE_SIZE)
  );
  const pagedPreviews = useMemo(() => {
    const start = previewPage * PREVIEW_PAGE_SIZE;
    return selected.slice(start, start + PREVIEW_PAGE_SIZE);
  }, [selected, previewPage]);

  const addFiles = (fileList: FileList | File[]) => {
    setValidationError(null);
    setRejectedSummary(null);

    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const accepted: SelectedLocalPhoto[] = [];
    let rejectedCount = 0;

    for (const file of incoming) {
      const mimeType = detectSupportedImageMime(file);
      if (!mimeType) {
        rejectedCount += 1;
        continue;
      }
      accepted.push({
        clientFileId: crypto.randomUUID(),
        file,
        mimeType,
      });
    }

    if (rejectedCount > 0) {
      setRejectedSummary(
        `${rejectedCount} unsupported file${rejectedCount === 1 ? ' was' : 's were'} skipped (only images are accepted — videos, ZIPs, and documents are not supported).`
      );
    }

    setSelected((prev) => {
      const available = MAX_FILES_PER_BATCH - prev.length;
      if (available <= 0) {
        setValidationError(
          `Maximum ${MAX_FILES_PER_BATCH} photographs per batch.`
        );
        return prev;
      }
      if (accepted.length > available) {
        setValidationError(
          `Only the first ${available} photo${available === 1 ? '' : 's'} were added (limit is ${MAX_FILES_PER_BATCH} per submission).`
        );
      }
      return [...prev, ...accepted.slice(0, available)];
    });
  };

  const handleRemove = (clientFileId: string) => {
    setSelected((prev) => {
      const next = prev.filter((item) => item.clientFileId !== clientFileId);
      const maxPage = Math.max(
        0,
        Math.ceil(next.length / PREVIEW_PAGE_SIZE) - 1
      );
      if (previewPage > maxPage) setPreviewPage(maxPage);
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelected([]);
    setPreviewPage(0);
    setRejectedSummary(null);
    setValidationError(null);
  };

  const handleStartUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploading) return;

    setValidationError(null);
    const cleanName = name.trim();
    if (!cleanName) {
      setValidationError('Please enter your name.');
      return;
    }
    if (!categoryId) {
      setValidationError('Please select a wedding event category.');
      return;
    }
    if (selected.length === 0) {
      setValidationError('Please select at least one photograph to upload.');
      return;
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
      | string
      | undefined;
    if (!supabaseUrl || !supabaseAnonKey) {
      setValidationError(
        'Photo upload backend is not configured in this environment.'
      );
      return;
    }

    const queue = new DirectUploadQueue({
      baseUrl: supabaseUrl,
      anonKey: supabaseAnonKey,
      onUpdate: (snap) => {
        setSnapshot(snap);
        if (
          !snap.isRunning &&
          snap.totalFiles > 0 &&
          snap.completedFiles === snap.totalFiles
        ) {
          triggerSubtleHaptic([12, 24]);
          onPlaySuccessChime?.();
          setSavedSession(null);
        }
      },
    });
    queueRef.current = queue;

    try {
      await queue.createAndStart(cleanName, categoryId, selected);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : 'Unable to start upload batch.'
      );
    }
  };

  const handleResumeSavedSession = async (fileList: FileList | null) => {
    if (!savedSession || !fileList || fileList.length === 0) return;

    const picked = Array.from(fileList);
    const matched: Array<{
      clientFileId: string;
      serverFileId: string;
      file: File;
      mimeType: string;
    }> = [];

    for (const stored of savedSession.files) {
      if (stored.status === 'completed') continue;
      const found = picked.find(
        (f) => f.name === stored.name && f.size === stored.size
      );
      if (found) {
        matched.push({
          clientFileId: stored.clientFileId,
          serverFileId: stored.serverFileId,
          file: found,
          mimeType: stored.mimeType,
        });
      }
    }

    if (matched.length === 0) {
      setValidationError(
        'None of the reselected files matched the pending session metadata (exact filename and size required).'
      );
      return;
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
      | string
      | undefined;
    if (!supabaseUrl || !supabaseAnonKey) return;

    const queue = new DirectUploadQueue({
      baseUrl: supabaseUrl,
      anonKey: supabaseAnonKey,
      onUpdate: setSnapshot,
    });
    queueRef.current = queue;
    setSavedSession(null);
    await queue.restoreAndResume(savedSession, matched);
  };

  const handleStartNewBatch = () => {
    queueRef.current?.cancel();
    queueRef.current = null;
    clearPendingUploadSession();
    setSnapshot(null);
    setSavedSession(null);
    setSelected([]);
    setPreviewPage(0);
    setValidationError(null);
    setRejectedSummary(null);
  };

  const allCompleted = Boolean(
    snapshot &&
      !snapshot.isRunning &&
      snapshot.totalFiles > 0 &&
      snapshot.completedFiles === snapshot.totalFiles
  );

  const selectedCategoryName =
    categories.find((c) => c.id === categoryId)?.name ?? null;

  return (
    <div className="space-y-4">
      {/* Recovery Notice for Interrupted Session */}
      {savedSession && !snapshot && (
        <div className="rounded-2xl border border-[#E7AC24]/60 bg-[#FFF9E6] p-4 text-xs text-[#7A5200]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">
                Unfinished upload session found ({savedSession.files.length}{' '}
                files for {savedSession.guestName})
              </p>
              <p className="mt-0.5 text-[11px]">
                Reselect your original local files to resume incomplete
                transfers without re-uploading completed photos.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="cursor-pointer rounded-full bg-[#581C2C] px-3.5 py-1.5 text-[11px] font-semibold text-[#FFF6E7]">
                Reselect Files
                <input
                  type="file"
                  multiple
                  accept={ACCEPTED_TYPES}
                  className="hidden"
                  onChange={(e) => void handleResumeSavedSession(e.target.files)}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  clearPendingUploadSession();
                  setSavedSession(null);
                }}
                className="rounded-full border border-[#3E2924]/25 px-3 py-1.5 text-[11px] text-[#6A4C43]"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Form (hidden once complete unless starting a new batch) */}
      {!snapshot && (
        <form onSubmit={(e) => void handleStartUpload(e)} className="space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="direct-guest-name"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#581C2C]"
              >
                Your Name *
              </label>
              <input
                id="direct-guest-name"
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
                htmlFor="direct-category"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#581C2C]"
              >
                Event / Category *
              </label>
              <select
                id="direct-category"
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

          {/* Drag & Drop / File Picker Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition sm:p-8 ${
              isDragging
                ? 'border-[#581C2C] bg-[#F6E6CE]'
                : 'border-[#C5A059]/65 bg-[#FFF9EF] hover:border-[#581C2C]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_TYPES}
              className="hidden"
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A059]/60 bg-[#581C2C] text-[#E8C982]">
              <Upload size={20} />
            </span>
            <p className="mt-3 font-display text-xl font-bold text-[#581C2C]">
              Tap to Choose Photos or Drag &amp; Drop
            </p>
            <p className="mt-1 text-xs text-[#6A4C43]">
              Original quality preserved (no compression) · Up to 1,000 images ·
              JPG, PNG, WebP, GIF, AVIF, HEIC, TIFF, BMP
            </p>
          </div>

          {rejectedSummary && (
            <p className="flex items-start gap-2 rounded-xl border border-[#E7AC24]/60 bg-[#FFF9E6] px-3.5 py-2 text-xs text-[#7A5200]">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              <span>{rejectedSummary}</span>
            </p>
          )}

          {validationError && (
            <p
              role="alert"
              className="rounded-xl border border-[#A82D2D]/35 bg-[#FFF5F3] px-3.5 py-2 text-xs text-[#A82D2D]"
            >
              {validationError}
            </p>
          )}

          {/* Selected Summary & Paginated Previews */}
          {selected.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-[#C5A059]/45 bg-[#FFFDF9] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-[#581C2C]">
                  <strong>{selected.length}</strong>{' '}
                  {selected.length === 1 ? 'photo' : 'photos'} selected ·{' '}
                  <strong>{formatFileSize(totalSelectedBytes)}</strong>
                  {selectedCategoryName && (
                    <span className="ml-1.5 text-[#96683D]">
                      → {selectedCategoryName}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleClearSelection}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A82D2D] hover:underline"
                >
                  <Trash2 size={12} />
                  Clear selection
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {pagedPreviews.map((item) => (
                  <PreviewThumb
                    key={item.clientFileId}
                    item={item}
                    disabled={false}
                    onRemove={handleRemove}
                  />
                ))}
              </div>

              {totalPreviewPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-1 text-xs text-[#581C2C]">
                  <button
                    type="button"
                    disabled={previewPage === 0}
                    onClick={() => setPreviewPage((p) => Math.max(0, p - 1))}
                    className="rounded-full border border-[#C5A059]/60 p-1 disabled:opacity-40"
                    aria-label="Previous previews"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <span>
                    Page {previewPage + 1} / {totalPreviewPages}
                  </span>
                  <button
                    type="button"
                    disabled={previewPage >= totalPreviewPages - 1}
                    onClick={() =>
                      setPreviewPage((p) =>
                        Math.min(totalPreviewPages - 1, p + 1)
                      )
                    }
                    className="rounded-full border border-[#C5A059]/60 p-1 disabled:opacity-40"
                    aria-label="Next previews"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isUploading || categories.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#581C2C] px-6 py-3 text-sm font-semibold text-[#FFF6E7] shadow-md transition hover:bg-[#6D2237] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
          >
            <Upload size={15} className="text-[#E8C982]" />
            Start Upload
            {selected.length > 0 ? ` (${selected.length})` : ''}
          </button>
        </form>
      )}

      {/* Live Upload Progress Dashboard */}
      {snapshot && (
        <div className="space-y-4 rounded-2xl border border-[#C5A059]/60 bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-2xl font-bold text-[#581C2C]">
                {allCompleted
                  ? 'Upload Complete!'
                  : snapshot.isPaused
                    ? 'Upload Paused'
                    : snapshot.isRunning
                      ? 'Uploading Original Photos...'
                      : 'Upload Summary'}
              </h4>
              <p className="text-xs text-[#6A4C43]">
                {snapshot.completedFiles} / {snapshot.totalFiles} uploaded ·{' '}
                {snapshot.totalFiles - snapshot.completedFiles} remaining
                {snapshot.failedFiles > 0 && (
                  <span className="ml-1.5 font-semibold text-[#A82D2D]">
                    · {snapshot.failedFiles} failed
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {snapshot.isRunning && !snapshot.isPaused && (
                <button
                  type="button"
                  onClick={() => queueRef.current?.pause()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#C5A059] bg-[#FFF9EF] px-3.5 py-1.5 text-xs font-semibold text-[#581C2C]"
                >
                  <Pause size={12} />
                  Pause
                </button>
              )}

              {snapshot.isPaused && !snapshot.fatalError && (
                <button
                  type="button"
                  onClick={() => void queueRef.current?.resume()}
                  className="inline-flex items-center gap-1 rounded-full bg-[#174C43] px-3.5 py-1.5 text-xs font-semibold text-[#FFF6E7]"
                >
                  <Play size={12} />
                  Resume
                </button>
              )}

              {snapshot.failedFiles > 0 && !snapshot.fatalError && (
                <button
                  type="button"
                  onClick={() => void queueRef.current?.retryFailed()}
                  className="inline-flex items-center gap-1 rounded-full bg-[#A82D2D] px-3.5 py-1.5 text-xs font-semibold text-[#FFF6E7]"
                >
                  <RefreshCw size={12} />
                  Retry Failed ({snapshot.failedFiles})
                </button>
              )}

              {(!snapshot.isRunning || allCompleted) && (
                <button
                  type="button"
                  onClick={handleStartNewBatch}
                  className="rounded-full border border-[#C5A059] px-3.5 py-1.5 text-xs font-semibold text-[#581C2C]"
                >
                  Upload More
                </button>
              )}
            </div>
          </div>

          {/* Byte-based overall progress bar */}
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-semibold">
              <span className="text-[#581C2C]">
                {formatFileSize(snapshot.uploadedBytes)} /{' '}
                {formatFileSize(snapshot.totalBytes)}
              </span>
              <span className="tabular-nums text-[#96683D]">
                {snapshot.overallPercent}%
                {snapshot.speedBytesPerSec
                  ? ` · ~${formatFileSize(snapshot.speedBytesPerSec)}/s`
                  : ''}
                {snapshot.etaSeconds ? ` · ${formatEta(snapshot.etaSeconds)}` : ''}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#F2E1C4]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#581C2C] via-[#A82D2D] to-[#C5A059] transition-all duration-300"
                style={{ width: `${snapshot.overallPercent}%` }}
              />
            </div>
          </div>

          {/* Final success message */}
          {allCompleted && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-[#174C43]/35 bg-[#EFF7F5] px-4 py-3 text-xs text-[#174C43]"
            >
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>
                Thank you for sharing your beautiful memories! Your photographs
                have been received and will appear in the gallery once approved.
              </span>
            </div>
          )}

          {snapshot.fatalError && (
            <p
              role="alert"
              className="rounded-xl border border-[#A82D2D]/35 bg-[#FFF5F3] px-4 py-2.5 text-xs text-[#A82D2D]"
            >
              {snapshot.fatalError}
            </p>
          )}

          {/* Active Uploads (max 3) */}
          {snapshot.activeFiles.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#96683D]">
                Currently Uploading ({snapshot.activeFiles.length})
              </p>
              {snapshot.activeFiles.map((f) => {
                const pct =
                  f.size > 0
                    ? Math.min(100, Math.round((f.bytesUploaded / f.size) * 100))
                    : 0;
                return (
                  <div
                    key={f.clientFileId}
                    className="rounded-xl border border-[#C5A059]/35 bg-[#FFF9EF] px-3 py-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate font-medium text-[#3E2924]">
                        {f.name}
                      </span>
                      <span className="shrink-0 tabular-nums text-[#96683D]">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#EAD8BA]">
                      <div
                        className="h-full rounded-full bg-[#581C2C] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Failed Files List */}
          {snapshot.failedFiles > 0 && (
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-[#A82D2D]/30 bg-[#FFF5F3] p-3 text-[11px] text-[#A82D2D]">
              <p className="font-semibold">
                Failed Photographs ({snapshot.failedFiles})
              </p>
              {snapshot.files
                .filter((f) => f.status === 'failed')
                .map((f) => (
                  <p key={f.clientFileId} className="truncate">
                    • {f.name}: {f.errorMessage || 'Upload failed'}
                  </p>
                ))}
            </div>
          )}

          {isBatchActive && (
            <p className="text-[11px] text-[#96683D]">
              Please keep this browser tab open while uploading. Pausing stops
              new chunks but does not delete photos already saved to Google
              Drive.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
