// Supabase Edge Function: submit-drive-photos
// Reads a public Google Drive file or folder link server-side using GOOGLE_DRIVE_API_KEY
// and stores only { drive_file_id, sharer_name, status: 'pending' } in Postgres.
//
// Deploy with:
//   supabase functions deploy submit-drive-photos --no-verify-jwt
//
// Required secrets (set in Supabase Dashboard -> Edge Functions -> Secrets):
//   GOOGLE_DRIVE_API_KEY
//   SUPABASE_URL (auto-provided)
//   SUPABASE_SERVICE_ROLE_KEY (auto-provided)
// Optional secret:
//   ALLOWED_ORIGIN (defaults to '*')

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

interface ParsedDriveTarget {
  type: 'file' | 'folder';
  id: string;
}

interface DriveFileItem {
  id: string;
  mimeType: string;
  name?: string;
}

const MAX_FILES_PER_SUBMISSION = 100;

function getCorsHeaders() {
  const origin = Deno.env.get('ALLOWED_ORIGIN') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...getCorsHeaders(),
      'Content-Type': 'application/json',
    },
  });
}

function parseDriveLink(rawUrl: string): ParsedDriveTarget | null {
  const input = rawUrl.trim();
  if (!input) return null;

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }

  if (!url.hostname.endsWith('drive.google.com')) {
    return null;
  }

  // Folder URL: https://drive.google.com/drive/folders/<ID> or /drive/u/0/folders/<ID>
  const folderMatch = url.pathname.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (folderMatch) {
    return { type: 'folder', id: folderMatch[1] };
  }

  // File URL: https://drive.google.com/file/d/<ID>/view
  const fileMatch = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (fileMatch) {
    return { type: 'file', id: fileMatch[1] };
  }

  // Open/uc URL: https://drive.google.com/open?id=<ID> or /uc?id=<ID>
  const idParam = url.searchParams.get('id');
  if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) {
    return { type: 'file', id: idParam };
  }

  return null;
}

async function fetchFolderImages(
  folderId: string,
  apiKey: string
): Promise<DriveFileItem[]> {
  const collected: DriveFileItem[] = [];
  let pageToken: string | undefined;

  while (collected.length < MAX_FILES_PER_SUBMISSION) {
    const query = `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`;
    const params = new URLSearchParams({
      q: query,
      fields: 'nextPageToken,files(id,name,mimeType)',
      pageSize: '100',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
      key: apiKey,
    });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params.toString()}`
    );
    if (!res.ok) {
      const errText = await res.text();
      console.error('Drive folder API error:', res.status, errText);
      if (res.status === 403 || res.status === 404) {
        throw new Error(
          'Could not access this Google Drive folder. Please make sure sharing is set to "Anyone with the link".'
        );
      }
      throw new Error('Google Drive API could not read this folder right now.');
    }

    const data = (await res.json()) as {
      files?: DriveFileItem[];
      nextPageToken?: string;
    };

    if (Array.isArray(data.files)) {
      for (const file of data.files) {
        if (file.id && file.mimeType?.startsWith('image/')) {
          collected.push(file);
          if (collected.length >= MAX_FILES_PER_SUBMISSION) break;
        }
      }
    }

    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  return collected;
}

async function fetchSingleFile(
  fileId: string,
  apiKey: string
): Promise<DriveFileItem> {
  const params = new URLSearchParams({
    fields: 'id,name,mimeType',
    supportsAllDrives: 'true',
    key: apiKey,
  });

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?${params.toString()}`
  );
  if (!res.ok) {
    const errText = await res.text();
    console.error('Drive file API error:', res.status, errText);
    if (res.status === 403 || res.status === 404) {
      throw new Error(
        'Could not access this Google Drive file. Please make sure sharing is set to "Anyone with the link".'
      );
    }
    throw new Error('Google Drive API could not read this file right now.');
  }

  const file = (await res.json()) as DriveFileItem;
  if (!file.id) {
    throw new Error('Google Drive returned an invalid file response.');
  }
  return file;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders() });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const driveApiKey = Deno.env.get('GOOGLE_DRIVE_API_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!driveApiKey || !supabaseUrl || !serviceRoleKey) {
    console.error('Missing required server environment secrets.');
    return jsonResponse(
      { error: 'Photo submission service is not configured yet.' },
      500
    );
  }

  let payload: { sharerName?: unknown; driveUrl?: unknown };
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const sharerName =
    typeof payload.sharerName === 'string' ? payload.sharerName.trim() : '';
  const driveUrl =
    typeof payload.driveUrl === 'string' ? payload.driveUrl.trim() : '';

  if (!sharerName || sharerName.length > 80) {
    return jsonResponse(
      { error: 'Please enter your name (1–80 characters).' },
      400
    );
  }

  const parsed = parseDriveLink(driveUrl);
  if (!parsed) {
    return jsonResponse(
      {
        error:
          'Please paste a valid Google Drive file or folder link (drive.google.com).',
      },
      400
    );
  }

  try {
    let imageFiles: DriveFileItem[] = [];

    if (parsed.type === 'folder') {
      imageFiles = await fetchFolderImages(parsed.id, driveApiKey);
    } else {
      const file = await fetchSingleFile(parsed.id, driveApiKey);
      if (file.mimeType === 'application/vnd.google-apps.folder') {
        imageFiles = await fetchFolderImages(file.id, driveApiKey);
      } else if (file.mimeType?.startsWith('image/')) {
        imageFiles = [file];
      } else {
        return jsonResponse(
          { error: 'This link does not point to an image or photo folder.' },
          400
        );
      }
    }

    if (imageFiles.length === 0) {
      return jsonResponse(
        {
          error:
            'No image files were found. Make sure the link contains photos and is shared with "Anyone with the link".',
        },
        404
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const rows = imageFiles.map((file) => ({
      drive_file_id: file.id,
      sharer_name: sharerName,
      status: 'pending' as const,
    }));

    const { data, error } = await supabase
      .from('guest_photos')
      .upsert(rows, { onConflict: 'drive_file_id', ignoreDuplicates: true })
      .select('id');

    if (error) {
      console.error('Database insert error:', error);
      return jsonResponse(
        { error: 'Could not save the submitted photos. Please try again.' },
        500
      );
    }

    const addedCount = Array.isArray(data) ? data.length : 0;
    const skippedCount = imageFiles.length - addedCount;

    return jsonResponse({
      ok: true,
      found: imageFiles.length,
      added: addedCount,
      duplicatesSkipped: skippedCount,
      message:
        addedCount > 0
          ? `${addedCount} photo${addedCount === 1 ? '' : 's'} submitted for family review. They will appear once approved.`
          : 'These photos were already submitted earlier and are in review or published.',
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to process Drive link.';
    return jsonResponse({ error: message }, 400);
  }
});
