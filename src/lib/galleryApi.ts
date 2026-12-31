import { getSupabaseClient } from './supabase';
import type {
  GuestPhotoRecord,
  PhotoCategoryRecord,
  PhotoStatus,
  PublicCategoryCounts,
  SubmitDrivePhotosResponse,
} from '../types/photos';

const PUBLIC_PHOTO_COLUMNS =
  'id, drive_file_id, sharer_name, status, created_at, category_id, is_featured, source_type, original_filename, mime_type, file_size';
const CATEGORY_COLUMNS = 'id, name, slug, sort_order, is_active, created_at';

// ============================================================================
// PUBLIC QUERIES — Every photo query strictly enforces `.eq('status', 'visible')`
// ============================================================================

export async function fetchActiveCategories(): Promise<PhotoCategoryRecord[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('photo_categories')
    .select(CATEGORY_COLUMNS)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;
  return (data as PhotoCategoryRecord[]) ?? [];
}

export async function fetchPublicCategoryCounts(
  categoryIds: string[]
): Promise<PublicCategoryCounts> {
  const supabase = getSupabaseClient();
  if (!supabase) return { total: 0, byCategory: {} };

  const totalPromise = supabase
    .from('guest_photos')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'visible');

  const perCategoryPromises = categoryIds.map(async (catId) => {
    const { count, error } = await supabase
      .from('guest_photos')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'visible')
      .eq('category_id', catId);
    if (error) throw error;
    return [catId, count ?? 0] as const;
  });

  const [totalResult, entries] = await Promise.all([
    totalPromise,
    Promise.all(perCategoryPromises),
  ]);

  if (totalResult.error) throw totalResult.error;

  const byCategory: Record<string, number> = {};
  for (const [id, count] of entries) {
    byCategory[id] = count;
  }

  return {
    total: totalResult.count ?? 0,
    byCategory,
  };
}

export async function fetchPublicPhotosPage(options: {
  categoryId: string | null;
  offset: number;
  limit: number;
}): Promise<{ photos: GuestPhotoRecord[]; totalCount: number }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { photos: [], totalCount: 0 };

  let query = supabase
    .from('guest_photos')
    .select(PUBLIC_PHOTO_COLUMNS, { count: 'exact' })
    .eq('status', 'visible');

  if (options.categoryId) {
    query = query.eq('category_id', options.categoryId);
  }

  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(options.offset, options.offset + options.limit - 1);

  if (error) throw error;
  return {
    photos: (data as GuestPhotoRecord[]) ?? [],
    totalCount: count ?? 0,
  };
}

export async function fetchPublicPhotoById(
  id: string
): Promise<GuestPhotoRecord | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('guest_photos')
    .select(PUBLIC_PHOTO_COLUMNS)
    .eq('id', id)
    .eq('status', 'visible')
    .maybeSingle();

  if (error) throw error;
  return (data as GuestPhotoRecord | null) ?? null;
}

export async function fetchPhotoOfTheDay(): Promise<GuestPhotoRecord | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('guest_photos')
    .select(PUBLIC_PHOTO_COLUMNS)
    .eq('status', 'visible')
    .eq('is_featured', true)
    .maybeSingle();

  if (error) throw error;
  return (data as GuestPhotoRecord | null) ?? null;
}

export async function submitGuestDrivePhotos(payload: {
  name: string;
  link: string;
  category_id: string;
}): Promise<{ data: SubmitDrivePhotosResponse | null; errorMessage: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      data: null,
      errorMessage:
        'Photo sharing will be enabled once the wedding gallery backend is connected.',
    };
  }

  const { data, error } = await supabase.functions.invoke(
    'submit-drive-photos',
    {
      body: {
        name: payload.name,
        link: payload.link,
        category_id: payload.category_id,
      },
    }
  );

  if (error) {
    let extracted: string | null = null;
    try {
      const ctx = (error as { context?: Response }).context;
      if (ctx && typeof ctx.json === 'function') {
        const body = (await ctx.json()) as { error?: string; message?: string };
        extracted = body.error ?? body.message ?? null;
      }
    } catch {
      // Ignore response parsing failure
    }
    return {
      data: null,
      errorMessage:
        extracted ||
        error.message ||
        'Could not process that Google Drive link. Please check sharing permissions and try again.',
    };
  }

  const parsed = data as SubmitDrivePhotosResponse | null;
  if (parsed?.error) {
    return { data: null, errorMessage: parsed.error };
  }

  return { data: parsed, errorMessage: null };
}

// ============================================================================
// ADMIN QUERIES — Only invoked after verifying membership in `admins`
// ============================================================================

export async function verifyAdminAccess(userId: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  const { data, error } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return false;
  return Boolean(data?.user_id);
}

export async function fetchAllCategoriesAdmin(): Promise<
  PhotoCategoryRecord[]
> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('photo_categories')
    .select(CATEGORY_COLUMNS)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;
  return (data as PhotoCategoryRecord[]) ?? [];
}

export async function fetchAllPhotosAdmin(): Promise<GuestPhotoRecord[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const pageSize = 1000;
  const collected: GuestPhotoRecord[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from('guest_photos')
      .select(PUBLIC_PHOTO_COLUMNS)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error) throw error;
    const batch = (data as GuestPhotoRecord[]) ?? [];
    collected.push(...batch);
    if (batch.length < pageSize) break;
    offset += pageSize;
  }

  return collected;
}

export async function updatePhotoStatus(
  photoId: string,
  status: PhotoStatus
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('guest_photos')
    .update({ status })
    .eq('id', photoId);

  if (error) throw error;
}

export async function bulkUpdatePhotoStatus(
  photoIds: string[],
  status: PhotoStatus
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  if (photoIds.length === 0) return;

  const { error } = await supabase
    .from('guest_photos')
    .update({ status })
    .in('id', photoIds);

  if (error) throw error;
}

export async function updatePhotoCategory(
  photoId: string,
  categoryId: string | null
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('guest_photos')
    .update({ category_id: categoryId })
    .eq('id', photoId);

  if (error) throw error;
}

export async function bulkUpdatePhotoCategory(
  photoIds: string[],
  categoryId: string | null
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  if (photoIds.length === 0) return;

  const { error } = await supabase
    .from('guest_photos')
    .update({ category_id: categoryId })
    .in('id', photoIds);

  if (error) throw error;
}

export async function deletePhotoRecord(photoId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('guest_photos')
    .delete()
    .eq('id', photoId);

  if (error) throw error;
}

export async function bulkDeletePhotos(photoIds: string[]): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  if (photoIds.length === 0) return;

  const { error } = await supabase
    .from('guest_photos')
    .delete()
    .in('id', photoIds);

  if (error) throw error;
}

/**
 * Sets or removes Photo of the Day exclusively via the secure DB RPC.
 * Never directly updates `is_featured` from the frontend.
 */
export async function setPhotoOfTheDay(
  photoId: string | null
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase.rpc('set_photo_of_the_day', {
    p_photo_id: photoId,
  });

  if (error) throw error;
}

export async function createCategory(input: {
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
}): Promise<PhotoCategoryRecord> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('photo_categories')
    .insert({
      name: input.name.trim(),
      slug: input.slug.trim(),
      sort_order: input.sort_order,
      is_active: input.is_active,
    })
    .select(CATEGORY_COLUMNS)
    .single();

  if (error) throw error;
  return data as PhotoCategoryRecord;
}

export async function updateCategory(
  id: string,
  input: Partial<{
    name: string;
    slug: string;
    sort_order: number;
    is_active: boolean;
  }>
): Promise<PhotoCategoryRecord> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('photo_categories')
    .update(input)
    .eq('id', id)
    .select(CATEGORY_COLUMNS)
    .single();

  if (error) throw error;
  return data as PhotoCategoryRecord;
}
