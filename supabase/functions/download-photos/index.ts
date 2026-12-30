// Supabase Edge Function: download-photos
// READY FOR MANUAL DEPLOYMENT — NOT AUTO-DEPLOYED
//
// Purpose:
//   Streams an original-quality wedding photograph from Google Drive API v3
//   for a validated database photograph UUID, avoiding browser CORS limits
//   and keeping GOOGLE_DRIVE_API_KEY strictly on the server.
//
// Security rules:
//   - Accepts ONLY a database UUID (`photo_id`), never raw Drive IDs or URLs.
//   - Public requests can ONLY download photos where `status = 'visible'`.
//   - `pending` / `hidden` photos require a verified Supabase JWT whose user_id
//     exists in `public.admins`.
//   - Never modifies approval status or `is_featured`.
//
// Deploy manually when approved:
//   supabase functions deploy download-photos --no-verify-jwt
//
// Required secrets (already set for submit-drive-photos):
//   GOOGLE_DRIVE_API_KEY
//   SUPABASE_URL (auto-provided)
//   SUPABASE_SERVICE_ROLE_KEY (auto-provided)
// Optional secret:
//   ALLOWED_ORIGIN (defaults to '*')

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getCorsHeaders() {
  const origin = Deno.env.get('ALLOWED_ORIGIN') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Expose-Headers': 'X-Drive-Filename, Content-Type',
  };
}

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      ...getCorsHeaders(),
      'Content-Type': 'application/json',
    },
  });
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders() });
  }

  if (req.method !== 'POST') {
    return jsonError('Method not allowed.', 405);
  }

  const driveApiKey = Deno.env.get('GOOGLE_DRIVE_API_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!driveApiKey || !supabaseUrl || !serviceRoleKey) {
    return jsonError('Download service is not configured on the server.', 500);
  }

  let photoId = '';
  try {
    const body = (await req.json()) as { photo_id?: unknown };
    photoId = typeof body.photo_id === 'string' ? body.photo_id.trim() : '';
  } catch {
    return jsonError('Invalid JSON body.', 400);
  }

  if (!UUID_REGEX.test(photoId)) {
    return jsonError('Invalid photograph UUID.', 400);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Validate photo record against the database
  const { data: photo, error: photoErr } = await adminClient
    .from('guest_photos')
    .select('id, drive_file_id, status')
    .eq('id', photoId)
    .maybeSingle();

  if (photoErr || !photo) {
    return jsonError('Photograph not found.', 404);
  }

  // 2. Enforce strict visibility: non-visible photos require verified admin
  if (photo.status !== 'visible') {
    const authHeader = req.headers.get('Authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return jsonError('Administrator authentication required.', 403);
    }

    const { data: userData, error: userErr } =
      await adminClient.auth.getUser(token);
    if (userErr || !userData?.user) {
      return jsonError('Invalid administrator session.', 403);
    }

    const { data: adminRow } = await adminClient
      .from('admins')
      .select('user_id')
      .eq('user_id', userData.user.id)
      .maybeSingle();

    if (!adminRow?.user_id) {
      return jsonError('Not an authorized administrator.', 403);
    }
  }

  // 3. Fetch original filename metadata & file stream from Google Drive API v3
  const driveId = encodeURIComponent(photo.drive_file_id);
  const metaRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${driveId}?fields=name,mimeType,size&supportsAllDrives=true&key=${encodeURIComponent(driveApiKey)}`
  );

  let fileName = `photo-${photo.id.slice(0, 8)}.jpg`;
  let mimeType = 'application/octet-stream';
  if (metaRes.ok) {
    const meta = (await metaRes.json()) as {
      name?: string;
      mimeType?: string;
    };
    if (meta.name) fileName = meta.name;
    if (meta.mimeType) mimeType = meta.mimeType;
  }

  const fileRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${driveId}?alt=media&supportsAllDrives=true&key=${encodeURIComponent(driveApiKey)}`
  );

  if (!fileRes.ok || !fileRes.body) {
    return jsonError(
      'Unable to retrieve original file from Google Drive (file may be private or removed).',
      502
    );
  }

  const safeHeaderName = fileName.replace(/[\r\n"]/g, '_');

  return new Response(fileRes.body, {
    status: 200,
    headers: {
      ...getCorsHeaders(),
      'Content-Type': fileRes.headers.get('Content-Type') || mimeType,
      'X-Drive-Filename': safeHeaderName,
      'Content-Disposition': `attachment; filename="${safeHeaderName}"`,
      'Cache-Control': 'private, no-store',
    },
  });
});
