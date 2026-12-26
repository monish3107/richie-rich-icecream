import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Category, Product, ProductTag, ProductVariant } from '../../types';
import { formatProductPrice } from '../../lib/format';
import { adminFetch, revealEditor } from './adminApi';
import { ImagePickerField } from './ImagePickerField';

const ALL_TAGS: ProductTag[] = ['Bestseller', 'New', 'Seasonal', 'Eggless', 'Featured', "Chef's Pick"];

interface ProductsPanelProps {
  products: Product[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}

export function ProductsPanel({ products, categories, onRefresh }: ProductsPanelProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const catName = new Map(categories.map((c) => [c.id, c.name]));

  const filtered = products.filter((p) => {
    if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
    if (search.trim() && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const openNew = () => {
    setError(null);
    setEditing({
      name: '',
      description: '',
      categoryId: categories[0]?.id ?? '',
      images: [],
      variants: [{ label: 'Standard', price: 100 }],
      tags: [],
      isFeatured: false,
      isAvailable: true,
      displayOrder: products.length + 1,
    });
  };

  const openEdit = (p: Product) => {
    setError(null);
    setEditing({ ...p, variants: p.variants.map((v) => ({ ...v })), images: [...p.images], tags: [...p.tags] });
  };

  const saveProduct = async () => {
    if (!editing) return;
    setError(null);
    setSaving(true);
    try {
      const payload = {
        name: editing.name ?? '',
        description: editing.description ?? '',
        categoryId: editing.categoryId ?? '',
        images: (editing.images ?? []).filter(Boolean),
        variants: (editing.variants ?? []).map((v) => ({
          label: v.label.trim() || 'Standard',
          price: Number(v.price) || 0,
        })),
        tags: editing.tags ?? [],
        isFeatured: Boolean(editing.isFeatured),
        isAvailable: editing.isAvailable !== false,
        displayOrder: Number(editing.displayOrder) || 0,
      };
      if (editing.id) {
        await adminFetch(`/api/admin/products/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save product');
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}" from the menu?`)) return;
    await adminFetch(`/api/admin/products/${p.id}`, { method: 'DELETE' });
    await onRefresh();
  };

  const updateVariant = (idx: number, patch: Partial<ProductVariant>) => {
    if (!editing) return;
    const next = [...(editing.variants ?? [])];
    next[idx] = { ...next[idx], ...patch };
    setEditing({ ...editing, variants: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F6F0E5]">Products</h2>
          <p className="text-xs text-[#A5A19A] mt-1 tabular-nums">{products.length} menu items</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="flex-1 h-10 px-3.5 bg-[#181715] border border-[#F6F0E5]/12 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-10 px-3 bg-[#181715] border border-[#F6F0E5]/12 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Editor drawer */}
      {editing && (
        <div key={editing.id ?? 'new'} ref={revealEditor} className="scroll-mt-4 p-6 bg-[#181715] border border-[#C9A45C]/30 rounded-sm space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl font-semibold text-[#F6F0E5]">
              {editing.id ? 'Edit Product' : 'New Product'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-[#A5A19A] hover:text-[#F6F0E5] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A5A19A] mb-1">Product Name</label>
              <input
                type="text"
                value={editing.name ?? ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#A5A19A] mb-1">Category</label>
              <select
                value={editing.categoryId ?? ''}
                onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A5A19A] mb-1">Description</label>
            <textarea
              rows={2}
              value={editing.description ?? ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full p-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
            />
          </div>

          {/* Variants */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#A5A19A]">Sizes &amp; Prices (₹)</label>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    variants: [...(editing.variants ?? []), { label: 'Large', price: 0 }],
                  })
                }
                className="text-xs text-[#C9A45C] hover:text-[#E5C98A] cursor-pointer"
              >
                + Add Size
              </button>
            </div>
            {(editing.variants ?? []).map((v, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  value={v.label}
                  onChange={(e) => updateVariant(i, { label: e.target.value })}
                  placeholder="Regular / Large"
                  className="flex-1 h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                />
                <input
                  type="number"
                  min={0}
                  value={v.price}
                  onChange={(e) => updateVariant(i, { price: Number(e.target.value) })}
                  className="w-28 h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5] tabular-nums"
                />
                {(editing.variants?.length ?? 0) > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        variants: (editing.variants ?? []).filter((_, j) => j !== i),
                      })
                    }
                    className="p-2 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <ImagePickerField
            label="Product Image"
            value={editing.images?.[0] ?? ''}
            onChange={(url) => setEditing({ ...editing, images: url ? [url] : [] })}
          />

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#A5A19A]">Tags</p>
            <div className="flex flex-wrap gap-2">
              {ALL_TAGS.map((tag) => {
                const active = (editing.tags ?? []).includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      const prev = editing.tags ?? [];
                      setEditing({
                        ...editing,
                        tags: active ? prev.filter((t) => t !== tag) : [...prev, tag],
                      });
                    }}
                    className={`px-3 py-1 text-xs rounded-sm border cursor-pointer ${
                      active
                        ? 'bg-[#C9A45C] text-[#101010] border-[#C9A45C]'
                        : 'bg-[#101010] text-[#A5A19A] border-[#F6F0E5]/15'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#F6F0E5]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.isFeatured)}
                onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                className="accent-[#C9A45C]"
              />
              Featured on homepage
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isAvailable !== false}
                onChange={(e) => setEditing({ ...editing, isAvailable: e.target.checked })}
                className="accent-[#C9A45C]"
              />
              Available at counter
            </label>
          </div>

          {error && <p className="text-xs text-[#F2A6A6]">{error}</p>}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={saveProduct}
              disabled={saving}
              className="px-5 py-2.5 text-xs font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 text-xs text-[#A5A19A] hover:text-[#F6F0E5] cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto border border-[#F6F0E5]/10 rounded-sm bg-[#181715]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#F6F0E5]/10 text-xs text-[#A5A19A]">
            <tr>
              <th className="py-3 px-4 font-medium">Product</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium text-right">Price</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F6F0E5]/6">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#1F1D1A]/60 transition-colors">
                <td className="py-3 px-4 text-[#F6F0E5]">
                  <span className="font-medium">{p.name}</span>
                  {p.isFeatured && <span className="ml-2 text-[11px] text-[#C9A45C]">Featured</span>}
                </td>
                <td className="py-3 px-4 text-xs text-[#A5A19A]">{catName.get(p.categoryId) ?? '—'}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#E5C98A]">
                  {formatProductPrice(p)}
                </td>
                <td className="py-3 px-4 text-xs">
                  <span className={p.isAvailable ? 'text-[#86EFAC]' : 'text-[#A5A19A]'}>
                    {p.isAvailable ? 'Available' : 'Hidden / Out'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label={`Edit ${p.name}`}
                    className="p-1.5 text-[#A5A19A] hover:text-[#E5C98A] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p)}
                    aria-label={`Delete ${p.name}`}
                    className="p-1.5 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface CategoriesPanelProps {
  categories: Category[];
  products: Product[];
  onRefresh: () => Promise<void>;
}

export function CategoriesPanel({ categories, products, onRefresh }: CategoriesPanelProps) {
  const [editing, setEditing] = useState<Partial<Category> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [reassignToId, setReassignToId] = useState('');

  const countFor = (catId: string) => products.filter((p) => p.categoryId === catId).length;

  const saveCategory = async () => {
    if (!editing) return;
    setError(null);
    setSaving(true);
    try {
      const payload = {
        name: editing.name ?? '',
        description: editing.description ?? '',
        image: editing.image ?? '',
        isVisible: editing.isVisible !== false,
        displayOrder: Number(editing.displayOrder) || 0,
      };
      if (editing.id) {
        await adminFetch(`/api/admin/categories/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save category');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    try {
      const count = countFor(deleteTarget.id);
      const query = count > 0 ? `?reassignToId=${encodeURIComponent(reassignToId)}` : '';
      await adminFetch(`/api/admin/categories/${deleteTarget.id}${query}`, { method: 'DELETE' });
      setDeleteTarget(null);
      setReassignToId('');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete category');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F6F0E5]">Categories</h2>
          <p className="text-xs text-[#A5A19A] mt-1 tabular-nums">{categories.length} menu categories</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({
              name: '',
              description: '',
              image: '',
              isVisible: true,
              displayOrder: categories.length + 1,
            });
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {editing && (
        <div key={editing.id ?? 'new'} ref={revealEditor} className="scroll-mt-4 p-6 bg-[#181715] border border-[#C9A45C]/30 rounded-sm space-y-4">
          <h3 className="font-display text-2xl font-semibold text-[#F6F0E5]">
            {editing.id ? 'Edit Category' : 'New Category'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Category Name</label>
              <input
                type="text"
                value={editing.name ?? ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Display Order</label>
              <input
                type="number"
                value={editing.displayOrder ?? 0}
                onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Description</label>
            <input
              type="text"
              value={editing.description ?? ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#F6F0E5] cursor-pointer">
            <input
              type="checkbox"
              checked={editing.isVisible !== false}
              onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
              className="accent-[#C9A45C]"
            />
            Visible on public website
          </label>
          {error && <p className="text-xs text-[#F2A6A6]">{error}</p>}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={saveCategory}
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-[#101010] bg-[#C9A45C] rounded-sm cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Category'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs text-[#A5A19A] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="p-5 bg-[#241616] border border-[#F2A6A6]/35 rounded-sm space-y-3">
          <p className="text-sm text-[#F6F0E5]">
            Delete category <strong>{deleteTarget.name}</strong>?
          </p>
          {countFor(deleteTarget.id) > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-[#F2A6A6]">
                This category has {countFor(deleteTarget.id)} product(s). Reassign them to:
              </p>
              <select
                value={reassignToId}
                onChange={(e) => setReassignToId(e.target.value)}
                className="h-9 px-3 bg-[#101010] border border-[#F6F0E5]/20 rounded-sm text-xs text-[#F6F0E5]"
              >
                <option value="">Select target category...</option>
                {categories
                  .filter((c) => c.id !== deleteTarget.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>
          )}
          {error && <p className="text-xs text-[#F2A6A6]">{error}</p>}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={confirmDelete}
              disabled={countFor(deleteTarget.id) > 0 && !reassignToId}
              className="px-4 py-2 text-xs font-semibold text-[#101010] bg-[#F2A6A6] rounded-sm cursor-pointer disabled:opacity-50"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => {
                setDeleteTarget(null);
                setError(null);
              }}
              className="px-4 py-2 text-xs text-[#A5A19A] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto border border-[#F6F0E5]/10 rounded-sm bg-[#181715]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#F6F0E5]/10 text-xs text-[#A5A19A]">
            <tr>
              <th className="py-3 px-4 font-medium">Order</th>
              <th className="py-3 px-4 font-medium">Name</th>
              <th className="py-3 px-4 font-medium text-right">Items</th>
              <th className="py-3 px-4 font-medium">Visibility</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F6F0E5]/6">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-[#1F1D1A]/60">
                <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#A5A19A]">{c.displayOrder}</td>
                <td className="py-3 px-4 text-[#F6F0E5] font-medium">{c.name}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#E5C98A]">
                  {countFor(c.id)}
                </td>
                <td className="py-3 px-4 text-xs text-[#A5A19A]">{c.isVisible ? 'Visible' : 'Hidden'}</td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...c })}
                    className="p-1.5 text-[#A5A19A] hover:text-[#E5C98A] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setReassignToId('');
                      setDeleteTarget(c);
                    }}
                    className="p-1.5 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
