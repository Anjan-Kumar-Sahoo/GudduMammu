import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit2,
  Loader2,
  Plus,
  X,
} from 'lucide-react';
import { createCategory, updateCategory } from '../../lib/galleryApi';
import {
  slugifyCategoryName,
  type GuestPhotoRecord,
  type PhotoCategoryRecord,
} from '../../types/photos';

interface CategoryManagerProps {
  categories: PhotoCategoryRecord[];
  photos: GuestPhotoRecord[];
  onCategoriesChanged: () => Promise<void>;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_NAME_LEN = 60;

export const CategoryManager: React.FC<CategoryManagerProps> = ({
  categories,
  photos,
  onCategoriesChanged,
}) => {
  // Create form state
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [newSortOrder, setNewSortOrder] = useState<string>(
    String((categories.length + 1) * 10)
  );
  const [newIsActive, setNewIsActive] = useState(true);
  const [creating, setCreating] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editSortOrder, setEditSortOrder] = useState('0');
  const [busyId, setBusyId] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const countsByCategory = useMemo(() => {
    const map = new Map<string, { total: number; visible: number }>();
    for (const c of categories) {
      map.set(c.id, { total: 0, visible: 0 });
    }
    for (const p of photos) {
      if (!p.category_id) continue;
      const entry = map.get(p.category_id) ?? { total: 0, visible: 0 };
      entry.total += 1;
      if (p.status === 'visible') entry.visible += 1;
      map.set(p.category_id, entry);
    }
    return map;
  }, [categories, photos]);

  const handleNewNameChange = (val: string) => {
    setNewName(val);
    if (!slugTouched) {
      setNewSlug(slugifyCategoryName(val));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = newName.trim();
    const trimmedSlug = newSlug.trim().toLowerCase();
    const parsedOrder = Number(newSortOrder);

    if (!trimmedName || trimmedName.length > MAX_NAME_LEN) {
      setErrorMsg(`Category name must be 1–${MAX_NAME_LEN} characters.`);
      return;
    }
    if (!SLUG_REGEX.test(trimmedSlug)) {
      setErrorMsg(
        'Slug must use lowercase letters, numbers, and single hyphens only.'
      );
      return;
    }
    if (categories.some((c) => c.slug.toLowerCase() === trimmedSlug)) {
      setErrorMsg('That slug is already used by another category.');
      return;
    }
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0) {
      setErrorMsg('Sort order must be a non-negative whole number.');
      return;
    }

    setCreating(true);
    try {
      await createCategory({
        name: trimmedName,
        slug: trimmedSlug,
        sort_order: parsedOrder,
        is_active: newIsActive,
      });
      setNewName('');
      setNewSlug('');
      setSlugTouched(false);
      setNewSortOrder(String(parsedOrder + 10));
      setNewIsActive(true);
      setSuccessMsg(`Created category "${trimmedName}".`);
      await onCategoriesChanged();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not create category.'
      );
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (cat: PhotoCategoryRecord) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditSlug(cat.slug);
    setEditSortOrder(String(cat.sort_order));
  };

  const handleSaveEdit = async (cat: PhotoCategoryRecord) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = editName.trim();
    const trimmedSlug = editSlug.trim().toLowerCase();
    const parsedOrder = Number(editSortOrder);

    if (!trimmedName || trimmedName.length > MAX_NAME_LEN) {
      setErrorMsg(`Category name must be 1–${MAX_NAME_LEN} characters.`);
      return;
    }
    if (!SLUG_REGEX.test(trimmedSlug)) {
      setErrorMsg(
        'Slug must use lowercase letters, numbers, and single hyphens only.'
      );
      return;
    }
    if (
      categories.some(
        (c) => c.id !== cat.id && c.slug.toLowerCase() === trimmedSlug
      )
    ) {
      setErrorMsg('That slug is already used by another category.');
      return;
    }
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0) {
      setErrorMsg('Sort order must be a non-negative whole number.');
      return;
    }

    setBusyId(cat.id);
    try {
      await updateCategory(cat.id, {
        name: trimmedName,
        slug: trimmedSlug,
        sort_order: parsedOrder,
      });
      setEditingId(null);
      setSuccessMsg(`Updated category "${trimmedName}".`);
      await onCategoriesChanged();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not update category.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (cat: PhotoCategoryRecord) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyId(cat.id);
    try {
      await updateCategory(cat.id, { is_active: !cat.is_active });
      setSuccessMsg(
        `${cat.is_active ? 'Disabled' : 'Enabled'} "${cat.name}".`
      );
      await onCategoriesChanged();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not update category status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSwapOrder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const current = categories[index];
    const neighbor = categories[targetIndex];
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyId(current.id);
    try {
      const nextCurrentOrder =
        neighbor.sort_order === current.sort_order
          ? neighbor.sort_order + direction
          : neighbor.sort_order;
      const nextNeighborOrder = current.sort_order;

      await Promise.all([
        updateCategory(current.id, { sort_order: nextCurrentOrder }),
        updateCategory(neighbor.id, { sort_order: nextNeighborOrder }),
      ]);
      await onCategoriesChanged();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not reorder categories.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Category Form */}
      <form
        onSubmit={(e) => void handleCreate(e)}
        className="rounded-2xl border border-[#C5A059]/55 bg-[#FFFDF9] p-5 shadow-sm"
      >
        <h2 className="font-display text-xl font-bold text-[#581C2C]">
          Add Event Category
        </h2>
        <p className="mt-0.5 text-xs text-[#6A4C43]">
          Permanent deletion is disabled so photographs are never orphaned.
          Disable a category to hide it from public filters and guest uploads.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            maxLength={MAX_NAME_LEN}
            value={newName}
            onChange={(e) => handleNewNameChange(e.target.value)}
            placeholder="Category Name"
            aria-label="Category name"
            className="rounded-xl border border-[#C5A059]/55 bg-[#FFF9EF] px-3.5 py-2 text-xs text-[#3E2924] focus:border-[#581C2C] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/35"
          />
          <input
            type="text"
            value={newSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setNewSlug(e.target.value);
            }}
            placeholder="url-slug"
            aria-label="Category slug"
            className="rounded-xl border border-[#C5A059]/55 bg-[#FFF9EF] px-3.5 py-2 text-xs text-[#3E2924] focus:border-[#581C2C] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/35"
          />
          <input
            type="number"
            min={0}
            value={newSortOrder}
            onChange={(e) => setNewSortOrder(e.target.value)}
            placeholder="Sort order"
            aria-label="Sort order"
            className="rounded-xl border border-[#C5A059]/55 bg-[#FFF9EF] px-3.5 py-2 text-xs text-[#3E2924] focus:border-[#581C2C] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/35"
          />
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#3E2924]">
              <input
                type="checkbox"
                checked={newIsActive}
                onChange={(e) => setNewIsActive(e.target.checked)}
                className="rounded border-[#C5A059] text-[#581C2C]"
              />
              Active
            </label>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#581C2C] px-4 py-2 text-xs font-semibold text-[#FFF6E7] transition hover:bg-[#6D2237] disabled:opacity-65"
            >
              {creating ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Plus size={13} />
              )}
              Add
            </button>
          </div>
        </div>
      </form>

      {errorMsg && (
        <p
          role="alert"
          className="rounded-xl border border-[#A82D2D]/35 bg-[#FFF5F3] px-4 py-2.5 text-xs text-[#A82D2D]"
        >
          {errorMsg}
        </p>
      )}
      {successMsg && (
        <p
          role="status"
          className="rounded-xl border border-[#174C43]/35 bg-[#EFF7F5] px-4 py-2.5 text-xs text-[#174C43]"
        >
          {successMsg}
        </p>
      )}

      {/* Categories List */}
      <div className="overflow-hidden rounded-2xl border border-[#C5A059]/50 bg-[#FFFDF9] shadow-sm">
        <div className="divide-y divide-[#C5A059]/25">
          {categories.map((cat, idx) => {
            const count = countsByCategory.get(cat.id) ?? {
              total: 0,
              visible: 0,
            };
            const isEditing = editingId === cat.id;
            const isBusy = busyId === cat.id;

            return (
              <div
                key={cat.id}
                className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                  cat.is_active ? '' : 'bg-[#F7EFE1]/55 opacity-80'
                }`}
              >
                {isEditing ? (
                  <div className="grid flex-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      maxLength={MAX_NAME_LEN}
                      aria-label="Edit category name"
                      className="rounded-lg border border-[#C5A059] bg-white px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={editSlug}
                      onChange={(e) => setEditSlug(e.target.value)}
                      aria-label="Edit category slug"
                      className="rounded-lg border border-[#C5A059] bg-white px-3 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={editSortOrder}
                      onChange={(e) => setEditSortOrder(e.target.value)}
                      aria-label="Edit sort order"
                      className="rounded-lg border border-[#C5A059] bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                ) : (
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-bold text-[#581C2C]">
                        {cat.name}
                      </span>
                      <span className="rounded-full bg-[#F5E4CA] px-2 py-0.5 text-[10px] font-medium text-[#6A4C43]">
                        /{cat.slug}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          cat.is_active
                            ? 'bg-[#E6F4F1] text-[#174C43]'
                            : 'bg-[#FCECEB] text-[#A82D2D]'
                        }`}
                      >
                        {cat.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#6A4C43]">
                      Order: {cat.sort_order} · Total: {count.total} · Approved:{' '}
                      <strong className="text-[#174C43]">
                        {count.visible}
                      </strong>
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleSaveEdit(cat)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#174C43] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E6357] disabled:opacity-60"
                      >
                        <Check size={13} />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#3E2924]/25 px-3 py-1.5 text-xs text-[#6A4C43]"
                      >
                        <X size={13} />
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={isBusy || idx === 0}
                        onClick={() => void handleSwapOrder(idx, -1)}
                        aria-label={`Move ${cat.name} up`}
                        className="rounded-lg border border-[#C5A059]/45 p-1.5 text-[#581C2C] hover:bg-[#F5E4CA]/50 disabled:opacity-35"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy || idx === categories.length - 1}
                        onClick={() => void handleSwapOrder(idx, 1)}
                        aria-label={`Move ${cat.name} down`}
                        className="rounded-lg border border-[#C5A059]/45 p-1.5 text-[#581C2C] hover:bg-[#F5E4CA]/50 disabled:opacity-35"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEdit(cat)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C5A059]/55 px-2.5 py-1.5 text-xs font-medium text-[#581C2C] hover:bg-[#F5E4CA]/50"
                      >
                        <Edit2 size={12} />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleActive(cat)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                          cat.is_active
                            ? 'border-[#A82D2D]/40 bg-[#FFF5F3] text-[#A82D2D] hover:bg-[#FCECEB]'
                            : 'border-[#174C43]/40 bg-[#EFF7F5] text-[#174C43] hover:bg-[#E1F1EC]'
                        }`}
                      >
                        {cat.is_active ? 'Disable' : 'Enable'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
