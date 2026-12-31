export type PhotoStatus = 'pending' | 'visible' | 'hidden';
export type PhotoSourceType = 'drive_link' | 'direct_upload';

export interface GuestPhotoRecord {
  id: string;
  drive_file_id: string;
  sharer_name: string;
  status: PhotoStatus;
  created_at: string;
  category_id: string | null;
  is_featured: boolean;
  source_type?: PhotoSourceType | null;
  original_filename?: string | null;
  mime_type?: string | null;
  file_size?: number | null;
}

export interface PhotoCategoryRecord {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface SubmitDrivePhotosResponse {
  success?: boolean;
  submitted?: number;
  duplicates?: number;
  totalFound?: number;
  truncated?: boolean;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  message?: string;
  error?: string;
}

export interface PublicCategoryCounts {
  total: number;
  byCategory: Record<string, number>;
}

export const SUPPORTED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/heic',
  'image/heif',
  'image/tiff',
  'image/bmp',
] as const;

const EXTENSION_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jpe: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  heic: 'image/heic',
  heif: 'image/heif',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  bmp: 'image/bmp',
};

const SUPPORTED_MIME_SET = new Set<string>(SUPPORTED_IMAGE_MIME_TYPES);

/**
 * Resolves a supported image MIME type for a File, falling back safely to
 * filename extension when browsers leave `file.type` empty (common for HEIC/TIFF).
 * Returns `null` for unsupported formats (videos, ZIPs, documents, etc.).
 */
export function detectSupportedImageMime(file: {
  name: string;
  type: string;
}): string | null {
  const rawType = file.type.trim().toLowerCase();
  if (rawType) {
    if (rawType === 'image/jpg') return 'image/jpeg';
    if (rawType === 'image/x-ms-bmp') return 'image/bmp';
    if (SUPPORTED_MIME_SET.has(rawType)) return rawType;
    return null;
  }

  const dotIdx = file.name.lastIndexOf('.');
  if (dotIdx === -1) return null;
  const ext = file.name.slice(dotIdx + 1).toLowerCase();
  return EXTENSION_TO_MIME[ext] ?? null;
}

export function canBrowserPreviewMime(mimeType: string): boolean {
  const lower = mimeType.toLowerCase();
  return ![
    'image/heic',
    'image/heif',
    'image/tiff',
  ].includes(lower);
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return '';
  }
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function getEdgeFunctionBaseUrl(): string | null {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  if (!supabaseUrl) return null;
  return `${supabaseUrl.replace(/\/$/, '')}/functions/v1`;
}

/**
 * Public thumbnail URL served through the existing `download-photos` Edge Function
 * using database photograph UUID (never raw Google Drive file IDs).
 */
export function getPublicThumbnailUrl(photoId: string): string {
  const base = getEdgeFunctionBaseUrl();
  if (!base) return '';
  return `${base}/download-photos?photo_id=${encodeURIComponent(photoId)}&mode=thumbnail`;
}

/**
 * Public full-resolution view URL served through `download-photos` Edge Function.
 */
export function getPublicViewUrl(photoId: string): string {
  const base = getEdgeFunctionBaseUrl();
  if (!base) return '';
  return `${base}/download-photos?photo_id=${encodeURIComponent(photoId)}&mode=view`;
}

export function getDriveFullResUrl(fileId: string, width = 1800): string {
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w${width}`;
}

export function getDriveThumbnailUrl(fileId: string, size = 800): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${size}`;
}

export function getDriveDownloadUrl(fileId: string): string {
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
}

export function getDriveViewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/view`;
}

export function slugifyCategoryName(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
