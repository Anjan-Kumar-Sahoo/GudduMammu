import { getSupabaseClient } from './supabase';

export type DriveSettingsAction =
  | 'get_settings'
  | 'verify_connection'
  | 'get_picker_token'
  | 'set_folder'
  | 'create_folder'
  | 'verify_folder'
  | 'disconnect';

export interface DriveConnectionSettings {
  connected: boolean;
  email: string | null;
  folderId: string | null;
  folderName: string | null;
  connectionVerified: boolean | null;
  folderVerified: boolean | null;
  statusMessage: string | null;
}

const ALLOWED_OAUTH_ORIGINS = new Set(['https://accounts.google.com']);

async function extractFunctionError(
  error: unknown,
  fallback: string
): Promise<string> {
  if (!error) return fallback;
  try {
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      const body = (await ctx.json()) as {
        error?: string;
        message?: string;
        reason?: string;
      };
      if (body.error) return body.error;
      if (body.message) return body.message;
      if (body.reason) return body.reason;
    }
  } catch {
    // Ignore non-JSON error bodies
  }
  return error instanceof Error ? error.message : fallback;
}

function normalizeSettings(raw: unknown): DriveConnectionSettings {
  const root = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const nested = (
    root.settings && typeof root.settings === 'object'
      ? root.settings
      : root.data && typeof root.data === 'object'
        ? root.data
        : root
  ) as Record<string, unknown>;

  const email =
    (typeof nested.google_email === 'string' && nested.google_email) ||
    (typeof nested.account_email === 'string' && nested.account_email) ||
    (typeof nested.email === 'string' && nested.email) ||
    null;

  const folderId =
    (typeof nested.destination_folder_id === 'string' &&
      nested.destination_folder_id) ||
    (typeof nested.folder_id === 'string' && nested.folder_id) ||
    null;

  const folderName =
    (typeof nested.destination_folder_name === 'string' &&
      nested.destination_folder_name) ||
    (typeof nested.folder_name === 'string' && nested.folder_name) ||
    null;

  const connected =
    typeof nested.connected === 'boolean'
      ? nested.connected
      : typeof nested.is_connected === 'boolean'
        ? nested.is_connected
        : Boolean(email);

  const connectionVerified =
    typeof nested.connection_verified === 'boolean'
      ? nested.connection_verified
      : typeof root.verified === 'boolean'
        ? root.verified
        : null;

  const folderVerified =
    typeof nested.folder_verified === 'boolean'
      ? nested.folder_verified
      : null;

  const statusMessage =
    typeof root.message === 'string' ? root.message : null;

  return {
    connected,
    email,
    folderId,
    folderName,
    connectionVerified,
    folderVerified,
    statusMessage,
  };
}

/**
 * Invokes `google-drive-auth` and validates the returned Google OAuth URL
 * origin before redirecting the administrator.
 */
export async function requestGoogleDriveAuthUrl(): Promise<string> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase.functions.invoke('google-drive-auth');
  if (error) {
    throw new Error(
      await extractFunctionError(
        error,
        'Could not start Google Drive authorization.'
      )
    );
  }

  const payload = data as {
    success?: boolean;
    authorization_url?: string;
    error?: string;
  } | null;

  if (!payload?.authorization_url) {
    throw new Error(
      payload?.error || 'Google Drive authorization URL was not returned.'
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(payload.authorization_url);
  } catch {
    throw new Error('Received an invalid Google authorization URL.');
  }

  if (!ALLOWED_OAUTH_ORIGINS.has(parsed.origin)) {
    throw new Error('Blocked redirect to an unexpected authorization origin.');
  }

  return parsed.toString();
}

/**
 * Invokes `google-drive-settings` using the current authenticated admin session.
 */
export async function callDriveSettings(
  action: DriveSettingsAction,
  extra?: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase.functions.invoke(
    'google-drive-settings',
    {
      body: { action, ...extra },
    }
  );

  if (error) {
    throw new Error(
      await extractFunctionError(
        error,
        'Google Drive settings request failed.'
      )
    );
  }

  const obj = (data && typeof data === 'object' ? data : {}) as Record<
    string,
    unknown
  >;

  if (obj.success === false || typeof obj.error === 'string') {
    throw new Error(
      typeof obj.error === 'string'
        ? obj.error
        : 'Google Drive request was rejected.'
    );
  }

  return obj;
}

export async function getDriveSettings(): Promise<DriveConnectionSettings> {
  const raw = await callDriveSettings('get_settings');
  return normalizeSettings(raw);
}

export async function verifyDriveConnection(): Promise<DriveConnectionSettings> {
  const raw = await callDriveSettings('verify_connection');
  return normalizeSettings(raw);
}

export async function verifyDriveFolder(): Promise<DriveConnectionSettings> {
  const raw = await callDriveSettings('verify_folder');
  return normalizeSettings(raw);
}

/**
 * Retrieves a short-lived Google Picker OAuth access token.
 * Keep this value strictly in memory — never persist to storage.
 */
export async function fetchPickerAccessToken(): Promise<string> {
  const raw = await callDriveSettings('get_picker_token');
  const token =
    (typeof raw.access_token === 'string' && raw.access_token) ||
    (typeof raw.picker_token === 'string' && raw.picker_token) ||
    (typeof raw.token === 'string' && raw.token) ||
    null;

  if (!token) {
    throw new Error(
      'Backend did not return a short-lived Google Picker token.'
    );
  }
  return token;
}

export async function setDriveDestinationFolder(
  folderId: string
): Promise<DriveConnectionSettings> {
  const raw = await callDriveSettings('set_folder', { folder_id: folderId });
  return normalizeSettings(raw);
}

export async function createDriveDestinationFolder(
  name: string
): Promise<DriveConnectionSettings> {
  const raw = await callDriveSettings('create_folder', { name: name.trim() });
  return normalizeSettings(raw);
}

export async function disconnectDriveAccount(): Promise<void> {
  await callDriveSettings('disconnect');
}
