export interface GalleryCategoryDefinition {
  id: string;
  label: string;
  odiaLabel?: string;
}

/**
 * Single source of truth for gallery event categories.
 * Prepared so dynamic categories fetched from Supabase can replace or extend
 * this list without modifying individual UI components.
 */
export const GALLERY_CATEGORIES: readonly GalleryCategoryDefinition[] = [
  { id: 'all', label: 'All', odiaLabel: 'ସମସ୍ତ' },
  { id: 'engagement', label: 'Engagement', odiaLabel: 'ନିର୍ବନ୍ଧ' },
  { id: 'pre-wedding', label: 'Pre-Wedding', odiaLabel: 'ପ୍ରି-ୱେଡିଂ' },
  { id: 'mehendi', label: 'Mehendi', odiaLabel: 'ମେହେନ୍ଦୀ' },
  { id: 'haldi', label: 'Haldi', odiaLabel: 'ହଳଦୀ' },
  { id: 'wedding', label: 'Wedding', odiaLabel: 'ବିବାହ' },
  { id: 'reception', label: 'Reception', odiaLabel: 'ପ୍ରୀତିଭୋଜନ' },
  { id: 'other', label: 'Other', odiaLabel: 'ଅନ୍ୟାନ୍ୟ' },
] as const;

export const UPLOAD_GALLERY_CATEGORIES = GALLERY_CATEGORIES.filter(
  (c) => c.id !== 'all'
);

export function getCategoryLabel(
  categoryId: string | null | undefined,
  categories: readonly GalleryCategoryDefinition[] = GALLERY_CATEGORIES
): string | null {
  if (!categoryId) return null;
  const match = categories.find(
    (c) => c.id.toLowerCase() === categoryId.toLowerCase()
  );
  return match ? match.label : categoryId;
}

export function formatIstTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(date);
}
