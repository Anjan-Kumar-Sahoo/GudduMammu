import { getSupabaseClient } from './supabase';
import { getDriveDownloadUrl, type GuestPhotoRecord } from '../types/photos';

function sanitizeFilename(raw: string): string {
  return (
    raw
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
      .trim()
      .slice(0, 120) || 'wedding-photo.jpg'
  );
}

/**
 * Downloads a single original-quality photograph through the existing
 * `download-photos` Supabase Edge Function, preserving its original filename
 * wherever available. Works for guests (visible photos, no login required)
 * and authorized admins (all statuses).
 */
export async function downloadOriginalPhoto(
  photo: GuestPhotoRecord
): Promise<void> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
    | string
    | undefined;

  if (!supabaseUrl || !supabaseAnonKey) {
    // Fallback to Google Drive direct download flow if env isn't configured
    window.open(
      getDriveDownloadUrl(photo.drive_file_id),
      '_blank',
      'noopener,noreferrer'
    );
    return;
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
    body: JSON.stringify({ photo_id: photo.id }),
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
  const headerName = res.headers.get('X-Drive-Filename');
  const fallbackExt = blob.type.includes('png')
    ? '.png'
    : blob.type.includes('webp')
      ? '.webp'
      : '.jpg';
  const filename = sanitizeFilename(
    headerName || `sambit-suprabha-${photo.id.slice(0, 8)}${fallbackExt}`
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
