import { getSupabaseClient } from './supabase';
import type { GuestPhotoRecord } from '../types/photos';

function sanitizeFilename(raw: string): string {
  return (
    raw
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
      .trim()
      .slice(0, 140) || 'wedding-photo.jpg'
  );
}

/**
 * Extracts filename from Content-Disposition header, supporting RFC 5987 `filename*`.
 */
export function parseContentDispositionFilename(
  header: string | null
): string | null {
  if (!header) return null;

  // Prefer RFC 5987 filename*=UTF-8''...
  const starMatch = header.match(/filename\*\s*=\s*(?:UTF-8''|utf-8'')?([^;]+)/i);
  if (starMatch?.[1]) {
    const rawVal = starMatch[1].trim().replace(/^"(.*)"$/, '$1');
    try {
      return decodeURIComponent(rawVal);
    } catch {
      return rawVal;
    }
  }

  const basicMatch = header.match(/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i);
  if (basicMatch) {
    return (basicMatch[1] || basicMatch[2] || '').trim();
  }

  return null;
}

/**
 * Downloads a single original-quality photograph through the existing
 * `download-photos` Supabase Edge Function (`mode: "download"`).
 * Works for guests (visible photos, no login required) and authorized admins.
 */
export async function downloadOriginalPhoto(
  photo: GuestPhotoRecord
): Promise<void> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
    | string
    | undefined;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Gallery backend is not configured.');
  }

  let bearerToken = supabaseAnonKey;
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      bearerToken = data.session.access_token;
    }
  }

  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/functions/v1/download-photos`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({ photo_id: photo.id, mode: 'download' }),
  });

  if (!res.ok) {
    let message = 'Unable to download this photograph right now.';
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Ignore parse error
    }
    throw new Error(message);
  }

  const blob = await res.blob();
  const cdName = parseContentDispositionFilename(
    res.headers.get('Content-Disposition')
  );
  const driveHeaderName = res.headers.get('X-Drive-Filename');
  const fallbackExt = blob.type.includes('png')
    ? '.png'
    : blob.type.includes('webp')
      ? '.webp'
      : blob.type.includes('gif')
        ? '.gif'
        : '.jpg';
  const filename = sanitizeFilename(
    cdName ||
      driveHeaderName ||
      photo.original_filename ||
      `sambit-suprabha-${photo.id.slice(0, 8)}${fallbackExt}`
  );

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
}

/**
 * Fetches an authenticated image Blob from `download-photos` for admin previews
 * of pending/hidden (or visible) photos. Caller MUST revoke the returned object URL.
 */
export async function fetchAdminPhotoBlobUrl(
  photoId: string,
  mode: 'thumbnail' | 'view',
  signal?: AbortSignal
): Promise<string> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
    | string
    | undefined;
  const supabase = getSupabaseClient();

  if (!supabaseUrl || !supabaseAnonKey || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (!accessToken) {
    throw new Error('Administrator session expired. Please sign in again.');
  }

  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/functions/v1/download-photos`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ photo_id: photoId, mode }),
    signal,
  });

  if (!res.ok) {
    throw new Error(`Preview failed (HTTP ${res.status}).`);
  }

  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
