export type PhotoStatus = 'pending' | 'visible' | 'hidden';

export interface GuestPhotoRecord {
  id: string;
  drive_file_id: string;
  sharer_name: string;
  status: PhotoStatus;
  created_at: string;
  category_id: string | null;
  is_featured: boolean;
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
