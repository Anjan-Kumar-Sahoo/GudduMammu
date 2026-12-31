import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  CheckSquare,
  Clock,
  Download,
  Eye,
  EyeOff,
  FolderCog,
  Images,
  Loader2,
  Lock,
  LogOut,
  Maximize2,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Square,
  Star,
  Trash2,
} from 'lucide-react';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import {
  bulkDeletePhotos,
  bulkUpdatePhotoCategory,
  bulkUpdatePhotoStatus,
  deletePhotoRecord,
  fetchAllCategoriesAdmin,
  fetchAllPhotosAdmin,
  setPhotoOfTheDay,
  updatePhotoCategory,
  updatePhotoStatus,
  verifyAdminAccess,
} from '../lib/galleryApi';
import { useGalleryRealtime } from '../hooks/useGalleryRealtime';
import { formatIstTimestamp } from '../config/galleryCategories';
import {
  downloadOriginalPhoto,
  fetchAdminPhotoBlobUrl,
} from '../lib/downloadOriginal';
import {
  formatFileSize,
  type GuestPhotoRecord,
  type PhotoCategoryRecord,
  type PhotoStatus,
} from '../types/photos';
import { WEDDING_CONFIG } from '../config/wedding';
import { PattachitraBorderBand } from '../components/decorative/PattachitraPatterns';
import { PhotoViewer } from '../components/gallery/PhotoViewer';
import { CategoryManager } from '../components/admin/CategoryManager';
import { GoogleDriveSettingsCard } from '../components/admin/GoogleDriveSettingsCard';
import { AdminAuthImage } from '../components/admin/AdminAuthImage';

type AdminViewTab = 'photos' | 'categories';
type FilterTab = 'pending' | 'visible' | 'hidden' | 'all';

const STATUS_STYLES: Record<
  PhotoStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Pending',
    badgeClass: 'bg-[#FFF3CD] text-[#7A5200] border-[#E7AC24]/60',
  },
  visible: {
    label: 'Visible',
    badgeClass: 'bg-[#E6F4F1] text-[#174C43] border-[#174C43]/40',
  },
  hidden: {
    label: 'Hidden',
    badgeClass: 'bg-[#FCECEB] text-[#A82D2D] border-[#A82D2D]/35',
  },
};

export const AdminPage: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  // Sign-in form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin data
  const [activeTab, setActiveTab] = useState<AdminViewTab>('photos');
  const [photos, setPhotos] = useState<GuestPhotoRecord[]>([]);
  const [categories, setCategories] = useState<PhotoCategoryRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  // Filters
  const [filter, setFilter] = useState<FilterTab>('pending');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  // Actions
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Selection / bulk state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkCategoryId, setBulkCategoryId] = useState<string>('');
  const [confirmBulkAction, setConfirmBulkAction] = useState<
    'approve' | 'delete' | null
  >(null);

  // Per-card delete confirmation
  const [confirmDeleteCardId, setConfirmDeleteCardId] = useState<string | null>(
    null
  );

  // Full-screen viewer state (uses authenticated blob URL, revoked on close/switch)
  const [previewQueue, setPreviewQueue] = useState<string[]>([]);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [previewBlobError, setPreviewBlobError] = useState<string | null>(null);
  const [confirmDeleteViewer, setConfirmDeleteViewer] = useState(false);
  const [viewerNotice, setViewerNotice] = useState<string | null>(null);

  const isSyncingRef = useRef(false);

  // Verify session + membership in `admins` table
  const checkAuthAndRole = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    if (!nextSession) {
      setIsAuthorizedAdmin(false);
      setPhotos([]);
      setCategories([]);
      setAuthLoading(false);
      return;
    }

    setAuthLoading(true);
    const allowed = await verifyAdminAccess(nextSession.user.id);
    setIsAuthorizedAdmin(allowed);
    setAuthLoading(false);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      void checkAuthAndRole(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        void checkAuthAndRole(nextSession);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [checkAuthAndRole]);

  const loadAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin || isSyncingRef.current) return;
    isSyncingRef.current = true;
    setLoadingData(true);
    setActionError(null);

    try {
      const [allPhotos, allCats] = await Promise.all([
        fetchAllPhotosAdmin(),
        fetchAllCategoriesAdmin(),
      ]);
      setPhotos(allPhotos);
      setCategories(allCats);
      setLastSyncedAt(new Date());
      setSelectedIds((prev) => {
        const valid = new Set(allPhotos.map((p) => p.id));
        const next = new Set<string>();
        prev.forEach((id) => {
          if (valid.has(id)) next.add(id);
        });
        return next;
      });
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not load admin data. Please verify your permissions.'
      );
    } finally {
      isSyncingRef.current = false;
      setLoadingData(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadAdminData();
    }
  }, [isAuthorizedAdmin, loadAdminData]);

  const { isLiveConnected } = useGalleryRealtime({
    channelName: 'admin-gallery-sync',
    onSync: () => {
      void loadAdminData();
    },
    enabled: isAuthorizedAdmin,
  });

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setAuthError(error.message || 'Invalid email or password.');
    }
    setSigningIn(false);
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setPhotos([]);
    setCategories([]);
    setSelectedIds(new Set());
    setIsAuthorizedAdmin(false);
  };

  const showTempSuccess = (msg: string) => {
    setActionSuccess(msg);
    setActionError(null);
    window.setTimeout(() => {
      setActionSuccess((cur) => (cur === msg ? null : cur));
    }, 3500);
  };

  // Single photo handlers
  const handleStatusChange = async (id: string, nextStatus: PhotoStatus) => {
    setBusyId(id);
    setActionError(null);
    setViewerNotice(null);
    try {
      await updatePhotoStatus(id, nextStatus);
      await loadAdminData();
      const label =
        nextStatus === 'visible'
          ? 'Approved and published to gallery.'
          : nextStatus === 'hidden'
            ? 'Hidden from public gallery.'
            : 'Moved back to Pending.';
      showTempSuccess(label);
      setViewerNotice(label);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not update photo status.';
      setActionError(msg);
      setViewerNotice(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleCategoryChange = async (
    id: string,
    categoryId: string | null
  ) => {
    setBusyId(id);
    setActionError(null);
    setViewerNotice(null);
    try {
      await updatePhotoCategory(id, categoryId);
      setPhotos((prev) =>
        prev.map((p) => (p.id === id ? { ...p, category_id: categoryId } : p))
      );
      showTempSuccess('Category updated without changing moderation status.');
      setViewerNotice('Category updated.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not update category.';
      setActionError(msg);
      setViewerNotice(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleSetFeatured = async (photoId: string | null) => {
    setBusyId(photoId ?? 'featured');
    setActionError(null);
    setViewerNotice(null);
    try {
      await setPhotoOfTheDay(photoId);
      await loadAdminData();
      const msg = photoId
        ? 'Updated Photo of the Day.'
        : 'Removed Photo of the Day.';
      showTempSuccess(msg);
      setViewerNotice(msg);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not update Photo of the Day. Only visible photos can be featured.';
      setActionError(msg);
      setViewerNotice(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setActionError(null);
    setViewerNotice(null);
    try {
      await deletePhotoRecord(id);
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setConfirmDeleteCardId((prev) => (prev === id ? null : prev));
      setPreviewQueue((prevQueue) => {
        const idx = prevQueue.indexOf(id);
        if (idx === -1) return prevQueue;
        const nextQueue = prevQueue.filter((itemId) => itemId !== id);
        if (previewId === id) {
          setPreviewId(
            nextQueue.length === 0
              ? null
              : nextQueue[Math.min(idx, nextQueue.length - 1)]
          );
        }
        return nextQueue;
      });
      showTempSuccess('Photo record deleted (Drive file untouched).');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not delete photo record.';
      setActionError(msg);
      setViewerNotice(msg);
    } finally {
      setBusyId(null);
    }
  };

  // Filtered & sorted list
  const visibleList = useMemo(() => {
    return photos
      .filter((p) => (filter === 'all' ? true : p.status === filter))
      .filter((p) => {
        if (categoryFilter === 'all') return true;
        if (categoryFilter === 'uncategorized') return !p.category_id;
        return p.category_id === categoryFilter;
      })
      .filter((p) => (featuredOnly ? p.is_featured : true))
      .filter((p) => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return true;
        return p.sharer_name.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const diff =
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        return sortOrder === 'newest' ? diff : -diff;
      });
  }, [photos, filter, categoryFilter, featuredOnly, searchQuery, sortOrder]);

  // Bulk handlers
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allVisibleSelected =
    visibleList.length > 0 && visibleList.every((p) => selectedIds.has(p.id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleList.map((p) => p.id)));
    }
  };

  const selectedArray = Array.from(selectedIds);

  const handleBulkStatus = async (status: PhotoStatus) => {
    if (selectedArray.length === 0) return;
    setBulkBusy(true);
    setActionError(null);
    try {
      await bulkUpdatePhotoStatus(selectedArray, status);
      setSelectedIds(new Set());
      setConfirmBulkAction(null);
      await loadAdminData();
      showTempSuccess(
        `Updated ${selectedArray.length} photo${selectedArray.length === 1 ? '' : 's'} to ${status}.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Bulk status update failed.'
      );
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkCategory = async () => {
    if (selectedArray.length === 0) return;
    setBulkBusy(true);
    setActionError(null);
    try {
      await bulkUpdatePhotoCategory(selectedArray, bulkCategoryId || null);
      setSelectedIds(new Set());
      await loadAdminData();
      showTempSuccess(
        `Reassigned category for ${selectedArray.length} photo${selectedArray.length === 1 ? '' : 's'}.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Bulk category update failed.'
      );
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedArray.length === 0) return;
    setBulkBusy(true);
    setActionError(null);
    try {
      await bulkDeletePhotos(selectedArray);
      setSelectedIds(new Set());
      setConfirmBulkAction(null);
      await loadAdminData();
      showTempSuccess(
        `Deleted ${selectedArray.length} photo record${selectedArray.length === 1 ? '' : 's'} (Drive files untouched).`
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Bulk delete failed.'
      );
    } finally {
      setBulkBusy(false);
    }
  };

  // Viewer navigation
  const openLightbox = (photoId: string) => {
    setViewerNotice(null);
    setConfirmDeleteViewer(false);
    setPreviewQueue(visibleList.map((p) => p.id));
    setPreviewId(photoId);
  };

  const closeLightbox = () => {
    setPreviewId(null);
    setConfirmDeleteViewer(false);
    setViewerNotice(null);
  };

  const previewIndex = previewId ? previewQueue.indexOf(previewId) : -1;
  const previewPhoto = previewId
    ? (photos.find((p) => p.id === previewId) ?? null)
    : null;

  // Fetch authenticated full-res preview blob when viewer opens or switches photo
  useEffect(() => {
    if (!previewPhoto || !isAuthorizedAdmin) {
      setPreviewBlobUrl(null);
      setPreviewBlobError(null);
      return;
    }

    const controller = new AbortController();
    let createdUrl: string | null = null;
    setPreviewBlobUrl(null);
    setPreviewBlobError(null);

    fetchAdminPhotoBlobUrl(previewPhoto.id, 'view', controller.signal)
      .then((url) => {
        if (controller.signal.aborted) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setPreviewBlobUrl(url);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setPreviewBlobError(
            err instanceof Error
              ? err.message
              : 'Could not load authenticated preview from the server.'
          );
        }
      });

    return () => {
      controller.abort();
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [previewPhoto?.id, isAuthorizedAdmin]);
  const prevPreviewPhoto =
    previewQueue.length > 1 && previewIndex !== -1
      ? (photos.find(
          (p) =>
            p.id ===
            previewQueue[
              (previewIndex - 1 + previewQueue.length) % previewQueue.length
            ]
        ) ?? null)
      : null;
  const nextPreviewPhoto =
    previewQueue.length > 1 && previewIndex !== -1
      ? (photos.find(
          (p) => p.id === previewQueue[(previewIndex + 1) % previewQueue.length]
        ) ?? null)
      : null;

  const handlePrevPreview = () => {
    if (previewQueue.length <= 1 || previewIndex === -1) return;
    setViewerNotice(null);
    setConfirmDeleteViewer(false);
    setPreviewId(
      previewQueue[
        (previewIndex - 1 + previewQueue.length) % previewQueue.length
      ]
    );
  };

  const handleNextPreview = () => {
    if (previewQueue.length <= 1 || previewIndex === -1) return;
    setViewerNotice(null);
    setConfirmDeleteViewer(false);
    setPreviewId(previewQueue[(previewIndex + 1) % previewQueue.length]);
  };

  const getCategoryName = (catId: string | null) =>
    catId ? (categories.find((c) => c.id === catId)?.name ?? null) : null;

  const counts = {
    pending: photos.filter((p) => p.status === 'pending').length,
    visible: photos.filter((p) => p.status === 'visible').length,
    hidden: photos.filter((p) => p.status === 'hidden').length,
    all: photos.length,
    activeCategories: categories.filter((c) => c.is_active).length,
  };

  return (
    <div className="min-h-[100dvh] bg-[#FFF6E7] text-[#3E2924]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#2B0F1C] text-[#FFF6E7] shadow-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B46A]/45 px-3 py-1.5 text-xs font-medium text-[#E8C982] transition hover:bg-[#D8B46A]/15"
            >
              <ArrowLeft size={13} />
              Invite
            </Link>
            <div className="leading-tight">
              <p className="font-display text-base font-bold sm:text-lg">
                {WEDDING_CONFIG.couple.displayNames}
              </p>
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#D8B46A]">
                Photo Admin
                {isAuthorizedAdmin && (
                  <span
                    className={`inline-block h-1.5 w-1.5 rounded-full ${
                      isLiveConnected ? 'bg-[#6FD3BE]' : 'bg-[#D8B46A]/60'
                    }`}
                    title={
                      isLiveConnected
                        ? 'Realtime connected'
                        : 'Polling fallback active'
                    }
                  />
                )}
              </p>
            </div>
          </div>

          {session && (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B46A]/55 px-3.5 py-1.5 text-xs font-semibold text-[#FFF6E7] transition hover:bg-[#581C2C]"
            >
              <LogOut size={13} />
              Sign Out
            </button>
          )}
        </div>
        <PattachitraBorderBand variant="gold-on-maroon" />
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {!isSupabaseConfigured ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-[#C5A059]/60 bg-[#FFFDF9] p-8 text-center shadow-sm">
            <Lock size={30} className="mx-auto text-[#C5A059]" />
            <h1 className="mt-3 font-display text-3xl font-bold text-[#581C2C]">
              Supabase Not Connected Yet
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6A4C43]">
              Add{' '}
              <code className="rounded bg-[#F5E4CA] px-1.5 py-0.5 text-xs">
                VITE_SUPABASE_URL
              </code>{' '}
              and{' '}
              <code className="rounded bg-[#F5E4CA] px-1.5 py-0.5 text-xs">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              to your environment.
            </p>
          </div>
        ) : authLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#6A4C43]">
            <Loader2 size={28} className="animate-spin text-[#C5A059]" />
            <p className="mt-3 text-sm">Verifying administrator access...</p>
          </div>
        ) : !session ? (
          /* Sign-In Gate */
          <div className="mx-auto max-w-md rounded-3xl border border-[#C5A059]/65 bg-[#FFFDF9] p-8 shadow-lg">
            <div className="text-center">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A059] bg-[#581C2C] text-[#E8C982]">
                <Lock size={20} />
              </span>
              <p className="mt-3 font-odia text-sm font-semibold text-[#A82D2D]">
                ପରିବାର ଆଡମିନ୍
              </p>
              <h1 className="font-display text-3xl font-bold text-[#581C2C]">
                Admin Sign In
              </h1>
              <p className="mt-1 text-xs text-[#6A4C43]">
                Authorized family administrators only.
              </p>
            </div>

            <form
              onSubmit={(e) => void handleSignIn(e)}
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#581C2C]"
                >
                  Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#C5A059]/60 bg-[#FFF9EF] px-4 py-2.5 text-sm text-[#3E2924] focus:border-[#581C2C] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#581C2C]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#C5A059]/60 bg-[#FFF9EF] px-4 py-2.5 text-sm text-[#3E2924] focus:border-[#581C2C] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40"
                />
              </div>

              {authError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#A82D2D]/35 bg-[#FFF5F3] px-3.5 py-2 text-xs text-[#A82D2D]"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#581C2C] px-6 py-3 text-sm font-semibold text-[#FFF6E7] shadow-md transition hover:bg-[#6D2237] disabled:opacity-70"
              >
                {signingIn ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>
        ) : !isAuthorizedAdmin ? (
          /* Reject authenticated non-admins */
          <div className="mx-auto max-w-md rounded-3xl border border-[#A82D2D]/45 bg-[#FFFDF9] p-8 text-center shadow-lg">
            <ShieldAlert size={36} className="mx-auto text-[#A82D2D]" />
            <h1 className="mt-3 font-display text-2xl font-bold text-[#581C2C]">
              Access Denied
            </h1>
            <p className="mt-2 text-sm text-[#6A4C43]">
              The account <strong>{session.user.email}</strong> is not listed in
              the authorized <code className="text-xs">admins</code> table.
            </p>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#581C2C] px-5 py-2.5 text-xs font-semibold text-[#FFF6E7]"
            >
              <LogOut size={13} />
              Sign Out
            </button>
          </div>
        ) : (
          /* Authorized Admin Dashboard */
          <div className="space-y-6">
            {/* Title + Sync */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#581C2C]">
                  Wedding Gallery Management
                </h1>
                <p className="text-xs text-[#6A4C43] sm:text-sm">
                  {session.user.email}
                  {lastSyncedAt && (
                    <span className="ml-2 text-[#96683D]">
                      · Synced {formatIstTimestamp(lastSyncedAt)} IST
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadAdminData()}
                disabled={loadingData}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059] bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#581C2C] transition hover:bg-[#C5A059]/15 disabled:opacity-60"
              >
                <RefreshCw
                  size={14}
                  className={loadingData ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>

            {/* Compact Summary Stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { label: 'Total Photos', value: counts.all, tone: 'text-[#581C2C]' },
                { label: 'Pending Review', value: counts.pending, tone: 'text-[#7A5200]' },
                { label: 'Visible', value: counts.visible, tone: 'text-[#174C43]' },
                { label: 'Hidden', value: counts.hidden, tone: 'text-[#A82D2D]' },
                { label: 'Active Categories', value: counts.activeCategories, tone: 'text-[#581C2C]' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#C5A059]/45 bg-[#FFFDF9] px-4 py-3 shadow-sm"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#96683D]">
                    {stat.label}
                  </p>
                  <p
                    className={`mt-1 font-display text-2xl font-bold tabular-nums ${stat.tone}`}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Compact Google Drive Auto-Collection Settings */}
            <GoogleDriveSettingsCard />

            {/* Primary View Switcher */}
            <div className="flex gap-2 border-b border-[#C5A059]/30 pb-3">
              <button
                type="button"
                onClick={() => setActiveTab('photos')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeTab === 'photos'
                    ? 'bg-[#581C2C] text-[#FFF6E7] shadow-sm'
                    : 'border border-[#C5A059]/50 bg-[#FFFDF9] text-[#3E2924]'
                }`}
              >
                <Images size={14} />
                Photos ({counts.all})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('categories')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeTab === 'categories'
                    ? 'bg-[#581C2C] text-[#FFF6E7] shadow-sm'
                    : 'border border-[#C5A059]/50 bg-[#FFFDF9] text-[#3E2924]'
                }`}
              >
                <FolderCog size={14} />
                Categories ({categories.length})
              </button>
            </div>

            {actionError && (
              <p
                role="alert"
                className="rounded-xl border border-[#A82D2D]/35 bg-[#FFF5F3] px-4 py-2.5 text-xs text-[#A82D2D]"
              >
                {actionError}
              </p>
            )}
            {actionSuccess && (
              <p
                role="status"
                className="rounded-xl border border-[#174C43]/35 bg-[#EFF7F5] px-4 py-2.5 text-xs text-[#174C43]"
              >
                {actionSuccess}
              </p>
            )}

            {activeTab === 'categories' ? (
              <CategoryManager
                categories={categories}
                photos={photos}
                onCategoriesChanged={loadAdminData}
              />
            ) : (
              <div className="space-y-4">
                {/* Status Filter Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(['pending', 'visible', 'hidden', 'all'] as FilterTab[]).map(
                      (tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => {
                            setFilter(tab);
                            setSelectedIds(new Set());
                          }}
                          className={`rounded-full border px-4 py-1.5 text-xs font-semibold capitalize transition ${
                            filter === tab
                              ? 'border-[#581C2C] bg-[#581C2C] text-[#FFF6E7]'
                              : 'border-[#C5A059]/50 bg-[#FFFDF9] text-[#3E2924] hover:border-[#C5A059]'
                          }`}
                        >
                          {tab} ({counts[tab]})
                        </button>
                      )
                    )}
                  </div>

                  {visibleList.length > 0 && (
                    <button
                      type="button"
                      onClick={toggleSelectAllVisible}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#581C2C] hover:underline"
                    >
                      {allVisibleSelected ? (
                        <CheckSquare size={14} />
                      ) : (
                        <Square size={14} />
                      )}
                      {allVisibleSelected
                        ? 'Clear Selection'
                        : `Select All (${visibleList.length})`}
                    </button>
                  )}
                </div>

                {/* Search, Category, Sort, Featured */}
                <div className="grid gap-2.5 sm:grid-cols-4">
                  <div className="relative">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#96683D]"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search sharer's name..."
                      aria-label="Search by sharer's name"
                      className="w-full rounded-xl border border-[#C5A059]/50 bg-[#FFFDF9] py-2 pl-9 pr-3 text-xs focus:border-[#581C2C] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/35"
                    />
                  </div>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    aria-label="Filter by category"
                    className="w-full rounded-xl border border-[#C5A059]/50 bg-[#FFFDF9] px-3 py-2 text-xs focus:border-[#581C2C] focus:outline-none"
                  >
                    <option value="all">All Categories</option>
                    <option value="uncategorized">Uncategorized</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                        {!cat.is_active ? ' (Disabled)' : ''}
                      </option>
                    ))}
                  </select>

                  <select
                    value={sortOrder}
                    onChange={(e) =>
                      setSortOrder(e.target.value as 'newest' | 'oldest')
                    }
                    aria-label="Sort photos"
                    className="w-full rounded-xl border border-[#C5A059]/50 bg-[#FFFDF9] px-3 py-2 text-xs focus:border-[#581C2C] focus:outline-none"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                  </select>

                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C5A059]/50 bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#581C2C]">
                    <input
                      type="checkbox"
                      checked={featuredOnly}
                      onChange={(e) => setFeaturedOnly(e.target.checked)}
                      className="rounded border-[#C5A059]"
                    />
                    <Star size={12} className="text-[#C5A059]" />
                    Featured Only
                  </label>
                </div>

                {/* Bulk Action Toolbar */}
                {selectedIds.size > 0 && (
                  <div className="sticky top-[84px] z-20 rounded-2xl border border-[#D8B46A] bg-[#2B0F1C] p-3.5 text-[#FFF6E7] shadow-xl">
                    {confirmBulkAction ? (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs font-semibold">
                          {confirmBulkAction === 'approve'
                            ? `Approve and publish ${selectedIds.size} selected photo${selectedIds.size === 1 ? '' : 's'} to the public gallery?`
                            : `Delete ${selectedIds.size} selected photo record${selectedIds.size === 1 ? '' : 's'}? (Drive files remain untouched.)`}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={bulkBusy}
                            onClick={() =>
                              void (confirmBulkAction === 'approve'
                                ? handleBulkStatus('visible')
                                : handleBulkDelete())
                            }
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-60 ${
                              confirmBulkAction === 'approve'
                                ? 'bg-[#174C43] hover:bg-[#1E6357]'
                                : 'bg-[#A82D2D] hover:bg-[#C23636]'
                            }`}
                          >
                            {bulkBusy ? 'Processing...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmBulkAction(null)}
                            className="rounded-full border border-[#D8B46A]/50 px-3 py-1.5 text-xs text-[#E6CEB3]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <span className="rounded-full bg-[#D8B46A] px-2.5 py-0.5 text-[#2B0F1C]">
                            {selectedIds.size} selected
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedIds(new Set())}
                            className="text-[11px] text-[#E6CEB3] underline"
                          >
                            Clear
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={bulkBusy}
                            onClick={() => setConfirmBulkAction('approve')}
                            className="rounded-lg bg-[#174C43] px-3 py-1.5 text-[11px] font-semibold hover:bg-[#1E6357]"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={bulkBusy}
                            onClick={() => void handleBulkStatus('hidden')}
                            className="rounded-lg border border-[#A82D2D]/60 bg-[#4B161E] px-3 py-1.5 text-[11px] font-semibold text-[#FFD7D4]"
                          >
                            Hide
                          </button>
                          <button
                            type="button"
                            disabled={bulkBusy}
                            onClick={() => void handleBulkStatus('pending')}
                            className="rounded-lg border border-[#E7AC24]/60 bg-[#4B3611] px-3 py-1.5 text-[11px] font-semibold text-[#FFE9A6]"
                          >
                            Pending
                          </button>

                          <div className="flex items-center gap-1">
                            <select
                              value={bulkCategoryId}
                              onChange={(e) => setBulkCategoryId(e.target.value)}
                              aria-label="Bulk assign category"
                              className="rounded-lg border border-[#D8B46A]/50 bg-[#3A1222] px-2 py-1.5 text-[11px] text-[#FFF6E7]"
                            >
                              <option value="">Uncategorized</option>
                              {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                  {cat.name}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={bulkBusy}
                              onClick={() => void handleBulkCategory()}
                              className="rounded-lg border border-[#D8B46A] px-2.5 py-1.5 text-[11px] font-semibold text-[#E8C982]"
                            >
                              Move
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={bulkBusy}
                            onClick={() => setConfirmBulkAction('delete')}
                            className="rounded-lg border border-[#A82D2D] px-3 py-1.5 text-[11px] font-semibold text-[#FFD7D4] hover:bg-[#A82D2D]/30"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Photos Grid */}
                {loadingData && photos.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-3xl border border-[#C5A059]/40 bg-[#FFFDF9] py-16 text-[#6A4C43]">
                    <Loader2 size={26} className="animate-spin text-[#C5A059]" />
                    <p className="mt-3 text-sm">Loading photographs...</p>
                  </div>
                ) : visibleList.length === 0 ? (
                  <div className="rounded-3xl border border-[#C5A059]/40 bg-[#FFFDF9] py-14 text-center text-sm text-[#6A4C43]">
                    No photographs match the current filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleList.map((photo) => {
                      const meta = STATUS_STYLES[photo.status];
                      const isBusy = busyId === photo.id;
                      const isSelected = selectedIds.has(photo.id);

                      return (
                        <article
                          key={photo.id}
                          className={`overflow-hidden rounded-2xl border bg-[#FFFDF9] shadow-sm transition ${
                            isSelected
                              ? 'border-[#581C2C] ring-2 ring-[#C5A059]'
                              : 'border-[#C5A059]/50'
                          }`}
                        >
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => openLightbox(photo.id)}
                              aria-label={`Preview photo submitted by ${photo.sharer_name}`}
                              className="group relative block aspect-[4/3] w-full overflow-hidden bg-[#2B0F1C]/10 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#C5A059]"
                            >
                              <AdminAuthImage
                                photoId={photo.id}
                                mode="thumbnail"
                                alt={`Submitted by ${photo.sharer_name}`}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                              <span
                                className={`absolute bottom-2.5 left-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                              >
                                {meta.label}
                              </span>
                              {photo.is_featured && (
                                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-[#E8C982] bg-[#2B0F1C]/85 px-2 py-0.5 text-[10px] font-semibold text-[#E8C982]">
                                  <Star size={10} fill="#E8C982" />
                                  Photo of the Day
                                </span>
                              )}
                              <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#D8B46A]/65 bg-[#2B0F1C]/75 text-[#FFF6E7] shadow-sm">
                                <Maximize2 size={14} />
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleSelect(photo.id)}
                              aria-label={`Select photo by ${photo.sharer_name}`}
                              className={`absolute left-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg border shadow-sm transition ${
                                isSelected
                                  ? 'border-[#D8B46A] bg-[#581C2C] text-[#E8C982]'
                                  : 'border-[#C5A059]/60 bg-[#FFFDF9]/90 text-[#581C2C]'
                              }`}
                            >
                              {isSelected ? (
                                <CheckSquare size={15} />
                              ) : (
                                <Square size={15} />
                              )}
                            </button>
                          </div>

                          <div className="space-y-2.5 p-3.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <h2 className="truncate font-display text-lg font-bold text-[#581C2C]">
                                {photo.sharer_name}
                              </h2>
                              <span className="shrink-0 text-[10px] text-[#6A4C43]">
                                {new Date(photo.created_at).toLocaleDateString(
                                  'en-IN',
                                  {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  }
                                )}
                              </span>
                            </div>

                            {/* Source indicator + optional file metadata */}
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              {photo.source_type && (
                                <span
                                  className={`rounded-full border px-2 py-0.5 font-semibold ${
                                    photo.source_type === 'direct_upload'
                                      ? 'border-[#174C43]/35 bg-[#EFF7F5] text-[#174C43]'
                                      : 'border-[#C5A059]/45 bg-[#FFF9EF] text-[#96683D]'
                                  }`}
                                >
                                  {photo.source_type === 'direct_upload'
                                    ? 'Direct Upload'
                                    : 'Google Drive Link'}
                                </span>
                              )}
                              {photo.file_size ? (
                                <span className="text-[#6A4C43]">
                                  {formatFileSize(photo.file_size)}
                                </span>
                              ) : null}
                            </div>
                            {photo.original_filename && (
                              <p className="truncate text-[10px] text-[#6A4C43]/85">
                                {photo.original_filename}
                              </p>
                            )}

                            {/* Category Reassign */}
                            <select
                              value={photo.category_id ?? ''}
                              disabled={isBusy}
                              onChange={(e) =>
                                void handleCategoryChange(
                                  photo.id,
                                  e.target.value || null
                                )
                              }
                              aria-label={`Category for ${photo.sharer_name}'s photo`}
                              className="w-full rounded-lg border border-[#C5A059]/45 bg-[#FFF9EF] px-2.5 py-1.5 text-[11px] font-medium text-[#3E2924] disabled:opacity-60"
                            >
                              <option value="">Uncategorized</option>
                              {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                  {cat.name}
                                  {!cat.is_active ? ' (Disabled)' : ''}
                                </option>
                              ))}
                            </select>

                            {/* Status-Tailored Action Buttons */}
                            <div className="flex flex-wrap gap-1.5">
                              {photo.status !== 'visible' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleStatusChange(photo.id, 'visible')
                                  }
                                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#174C43] px-2.5 py-1.5 text-[11px] font-semibold text-[#FFF6E7] hover:bg-[#1E6357] disabled:opacity-60"
                                >
                                  <Eye size={12} />
                                  Show
                                </button>
                              )}

                              {photo.status !== 'hidden' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleStatusChange(photo.id, 'hidden')
                                  }
                                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#A82D2D]/40 bg-[#FFF5F3] px-2.5 py-1.5 text-[11px] font-semibold text-[#A82D2D] hover:bg-[#FCECEB] disabled:opacity-60"
                                >
                                  <EyeOff size={12} />
                                  Hide
                                </button>
                              )}

                              {photo.status !== 'pending' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleStatusChange(photo.id, 'pending')
                                  }
                                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#E7AC24]/60 bg-[#FFF9E6] px-2.5 py-1.5 text-[11px] font-semibold text-[#7A5200] hover:bg-[#FFF3CD] disabled:opacity-60"
                                >
                                  <Clock size={12} />
                                  Pending
                                </button>
                              )}

                              {photo.status === 'visible' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleSetFeatured(
                                      photo.is_featured ? null : photo.id
                                    )
                                  }
                                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#C5A059] bg-[#FFF9E6] px-2.5 py-1.5 text-[11px] font-semibold text-[#581C2C] hover:bg-[#F5E4CA] disabled:opacity-60"
                                >
                                  <Sparkles size={12} />
                                  {photo.is_featured ? 'Unfeature' : 'Feature'}
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  void downloadOriginalPhoto(photo).catch(
                                    (err) =>
                                      setActionError(
                                        err instanceof Error
                                          ? err.message
                                          : 'Download failed.'
                                      )
                                  );
                                }}
                                aria-label="Download original"
                                title="Download Original"
                                className="inline-flex items-center justify-center rounded-lg border border-[#C5A059]/45 px-2 py-1.5 text-[#581C2C] hover:bg-[#F5E4CA]/50 disabled:opacity-60"
                              >
                                <Download size={12} />
                              </button>

                              {confirmDeleteCardId === photo.id ? (
                                <div className="flex w-full items-center gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleDelete(photo.id)}
                                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#A82D2D] px-2.5 py-1.5 text-[11px] font-semibold text-[#FFF6E7]"
                                  >
                                    <Trash2 size={11} />
                                    Confirm Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteCardId(null)}
                                    className="rounded-lg border border-[#3E2924]/25 px-2.5 py-1.5 text-[11px] text-[#6A4C43]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  aria-label="Delete photo record"
                                  onClick={() => setConfirmDeleteCardId(photo.id)}
                                  className="inline-flex items-center justify-center rounded-lg border border-[#3E2924]/20 px-2 py-1.5 text-[#6A4C43] hover:border-[#A82D2D]/40 hover:bg-[#FFF5F3] hover:text-[#A82D2D]"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Reusable Full-Screen Photo Viewer with Admin Moderation Controls */}
      <PhotoViewer
        photo={previewPhoto}
        currentIndex={Math.max(0, previewIndex)}
        totalCount={previewQueue.length}
        prevPhoto={prevPreviewPhoto}
        nextPhoto={nextPreviewPhoto}
        isFeatured={Boolean(previewPhoto?.is_featured)}
        showStatusBadge
        showDownloadButton
        requireAuthPreview
        imageSrcOverride={previewBlobUrl}
        externalImageError={previewBlobError}
        titleLabel="Photo Moderation"
        categoryLabel={
          previewPhoto ? getCategoryName(previewPhoto.category_id) : null
        }
        noticeMessage={viewerNotice}
        blockEscapeClose={confirmDeleteViewer}
        onClose={closeLightbox}
        onPrev={handlePrevPreview}
        onNext={handleNextPreview}
        adminControls={
          previewPhoto &&
          (confirmDeleteViewer ? (
            <div className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-[#A82D2D]/60 bg-[#3B1118] px-4 py-2.5">
              <p className="text-xs font-medium text-[#FFF6E7]">
                Delete this photo record from the database? (Original Drive file
                stays untouched.)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === previewPhoto.id}
                  onClick={async () => {
                    await handleDelete(previewPhoto.id);
                    setConfirmDeleteViewer(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#A82D2D] px-3.5 py-1.5 text-xs font-semibold text-[#FFF6E7]"
                >
                  <Trash2 size={13} />
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteViewer(false)}
                  className="rounded-lg border border-[#D8B46A]/45 px-3 py-1.5 text-xs text-[#E6CEB3]"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-2">
              {previewPhoto.status !== 'visible' && (
                <button
                  type="button"
                  disabled={busyId === previewPhoto.id}
                  onClick={() =>
                    void handleStatusChange(previewPhoto.id, 'visible')
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#174C43] px-3.5 py-1.5 text-xs font-semibold text-[#FFF6E7] disabled:opacity-60"
                >
                  <Eye size={13} />
                  Show
                </button>
              )}

              {previewPhoto.status !== 'hidden' && (
                <button
                  type="button"
                  disabled={busyId === previewPhoto.id}
                  onClick={() =>
                    void handleStatusChange(previewPhoto.id, 'hidden')
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A82D2D]/60 bg-[#4B161E] px-3.5 py-1.5 text-xs font-semibold text-[#FFD7D4] disabled:opacity-60"
                >
                  <EyeOff size={13} />
                  Hide
                </button>
              )}

              {previewPhoto.status !== 'pending' && (
                <button
                  type="button"
                  disabled={busyId === previewPhoto.id}
                  onClick={() =>
                    void handleStatusChange(previewPhoto.id, 'pending')
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E7AC24]/60 bg-[#4B3611] px-3.5 py-1.5 text-xs font-semibold text-[#FFE9A6] disabled:opacity-60"
                >
                  <Clock size={13} />
                  Move to Pending
                </button>
              )}

              <select
                value={previewPhoto.category_id ?? ''}
                disabled={busyId === previewPhoto.id}
                onChange={(e) =>
                  void handleCategoryChange(
                    previewPhoto.id,
                    e.target.value || null
                  )
                }
                aria-label="Change photo category"
                className="rounded-full border border-[#D8B46A]/55 bg-[#2B0F1C] px-3 py-1.5 text-xs text-[#FFF6E7]"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                    {!cat.is_active ? ' (Disabled)' : ''}
                  </option>
                ))}
              </select>

              {previewPhoto.status === 'visible' && (
                <button
                  type="button"
                  disabled={busyId === previewPhoto.id}
                  onClick={() =>
                    void handleSetFeatured(
                      previewPhoto.is_featured ? null : previewPhoto.id
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B46A] bg-[#D8B46A]/15 px-3.5 py-1.5 text-xs font-semibold text-[#E8C982] disabled:opacity-60"
                >
                  <Sparkles size={13} />
                  {previewPhoto.is_featured
                    ? 'Remove Photo of the Day'
                    : 'Set as Photo of the Day'}
                </button>
              )}

              <button
                type="button"
                disabled={busyId === previewPhoto.id}
                onClick={() => setConfirmDeleteViewer(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF6E7]/25 px-3 py-1.5 text-xs font-medium text-[#E6CEB3] hover:border-[#A82D2D] hover:bg-[#A82D2D]/25"
              >
                <Trash2 size={13} />
                Delete
              </button>
            </div>
          ))
        }
      />
    </div>
  );
};
