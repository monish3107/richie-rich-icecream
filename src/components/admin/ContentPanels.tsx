import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { GalleryItem, SiteConfig } from '../../types';
import { adminFetch } from './adminApi';
import { ImagePickerField } from './ImagePickerField';
import { SafeImage } from '../SafeImage';

interface GalleryPanelProps {
  items: GalleryItem[];
  onRefresh: () => Promise<void>;
}

export function GalleryPanel({ items, onRefresh }: GalleryPanelProps) {
  const [image, setImage] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<GalleryItem['category']>('Desserts');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async () => {
    setError(null);
    if (!image.trim()) {
      setError('Select or upload an image first.');
      return;
    }
    setAdding(true);
    try {
      await adminFetch('/api/admin/gallery', {
        method: 'POST',
        body: JSON.stringify({
          image,
          caption,
          category,
          displayOrder: items.length + 1,
          isVisible: true,
        }),
      });
      setImage('');
      setCaption('');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add gallery photo');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold text-[#F6F0E5]">Gallery</h2>
        <p className="text-xs text-[#A5A19A] mt-1 tabular-nums">{items.length} photos</p>
      </div>

      <div className="p-6 bg-[#181715] border border-[#C9A45C]/25 rounded-sm space-y-4">
        <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">Add Photo</h3>
        <ImagePickerField label="Photo" value={image} onChange={setImage} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs text-[#A5A19A] mb-1">Caption</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Short description..."
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GalleryItem['category'])}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            >
              <option value="Desserts">Desserts</option>
              <option value="In-Store">In-Store</option>
              <option value="Posters">Posters</option>
              <option value="Brand">Brand</option>
            </select>
          </div>
        </div>
        {error && <p className="text-xs text-[#F2A6A6]">{error}</p>}
        <button
          type="button"
          onClick={handleAdd}
          disabled={adding}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#101010] bg-[#C9A45C] rounded-sm cursor-pointer disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          {adding ? 'Adding...' : 'Add to Gallery'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-[#181715] border border-[#F6F0E5]/10 rounded-sm overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] bg-[#101010]">
              <SafeImage src={item.image} alt={item.caption} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="text-[11px] text-[#C9A45C]">{item.category}</p>
                <p className="mt-1 text-xs text-[#F6F0E5] line-clamp-2">{item.caption || 'No caption'}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#F6F0E5]/8">
                <button
                  type="button"
                  onClick={async () => {
                    await adminFetch(`/api/admin/gallery/${item.id}`, {
                      method: 'PUT',
                      body: JSON.stringify({
                        image: item.image,
                        caption: item.caption,
                        category: item.category,
                        displayOrder: item.displayOrder,
                        isVisible: !item.isVisible,
                      }),
                    });
                    await onRefresh();
                  }}
                  className="text-xs text-[#A5A19A] hover:text-[#E5C98A] cursor-pointer"
                >
                  {item.isVisible ? 'Visible (hide)' : 'Hidden (show)'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Delete this photo from the gallery?')) return;
                    await adminFetch(`/api/admin/gallery/${item.id}`, { method: 'DELETE' });
                    await onRefresh();
                  }}
                  className="p-1 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SettingsPanelProps {
  config: SiteConfig;
  categories: import('../../types').Category[];
  onRefresh: () => Promise<void>;
}

type SettingsTab = 'brand' | 'hero' | 'sections' | 'contact';

export function SettingsPanel({ config, categories, onRefresh }: SettingsPanelProps) {
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [tab, setTab] = useState<SettingsTab>('brand');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(config);

  const save = async () => {
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      await adminFetch('/api/admin/config', {
        method: 'PUT',
        body: JSON.stringify(draft),
      });
      await onRefresh();
      setSavedMsg('Website settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F6F0E5]">
            Website &amp; Store Settings
          </h2>
          <p className="text-xs text-[#A5A19A] mt-1">
            Edit every heading, label, image, default menu tab, and section across your website.
          </p>
          {dirty && <p className="text-xs text-[#F2C94C] mt-1">You have unsaved changes</p>}
        </div>
        <div className="flex gap-2">
          {dirty && (
            <button
              type="button"
              onClick={() => setDraft(config)}
              className="px-4 py-2 text-xs text-[#A5A19A] border border-[#F6F0E5]/15 rounded-sm cursor-pointer"
            >
              Discard
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={saving || !dirty}
            className="px-5 py-2 text-xs font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {savedMsg && <p className="text-xs text-[#86EFAC]">{savedMsg}</p>}
      {error && <p className="text-xs text-[#F2A6A6]">{error}</p>}

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#F6F0E5]/10 pb-3">
        {(
          [
            { id: 'brand', label: 'Brand, Nav & Visibility' },
            { id: 'hero', label: 'Hero & Facts Strip' },
            { id: 'sections', label: 'Sections & Live Offer Bar' },
            { id: 'contact', label: 'About, Visit & Contact' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-sm border cursor-pointer transition-colors ${
              tab === t.id
                ? 'bg-[#C9A45C] text-[#101010] border-[#C9A45C] font-semibold'
                : 'bg-[#181715] text-[#A5A19A] border-[#F6F0E5]/10 hover:text-[#F6F0E5]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'brand' && (
        <div className="space-y-6">
          <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">Brand Identity</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Brand Name</label>
                <input
                  type="text"
                  value={draft.brandName}
                  onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Brand Subtitle</label>
                <input
                  type="text"
                  value={draft.brandSubtitle}
                  onChange={(e) => setDraft({ ...draft, brandSubtitle: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Devanagari Name (optional)</label>
                <input
                  type="text"
                  value={draft.devanagariName}
                  onChange={(e) => setDraft({ ...draft, devanagariName: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
            </div>
            <ImagePickerField
              label="Brand Logo"
              value={draft.logo}
              onChange={(url) => setDraft({ ...draft, logo: url })}
            />
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Footer Tagline</label>
              <input
                type="text"
                value={draft.footerNote}
                onChange={(e) => setDraft({ ...draft, footerNote: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
          </div>

          <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">Navigation Labels</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(['menu', 'offers', 'explore', 'gallery', 'visit'] as const).map((key) => (
                <div key={key}>
                  <label className="block text-xs text-[#A5A19A] mb-1 capitalize">{key}</label>
                  <input
                    type="text"
                    value={draft.navigationLabels[key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        navigationLabels: {
                          ...draft.navigationLabels,
                          [key]: e.target.value,
                        },
                      })
                    }
                    className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-3">
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">Section Visibility</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-[#F6F0E5]">
              {(Object.keys(draft.sectionVisibility) as (keyof SiteConfig['sectionVisibility'])[]).map(
                (key) => (
                  <label key={key} className="flex items-center gap-2 capitalize cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.sectionVisibility[key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          sectionVisibility: {
                            ...draft.sectionVisibility,
                            [key]: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#C9A45C]"
                    />
                    {key}
                  </label>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'hero' && (
        <div className="space-y-6">
          <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">Hero Banner</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={draft.heroEyebrow}
                  onChange={(e) => setDraft({ ...draft, heroEyebrow: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Sub-eyebrow</label>
                <input
                  type="text"
                  value={draft.heroSubEyebrow}
                  onChange={(e) => setDraft({ ...draft, heroSubEyebrow: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Hero Headline</label>
              <input
                type="text"
                value={draft.heroHeading}
                onChange={(e) => setDraft({ ...draft, heroHeading: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Hero Description</label>
              <textarea
                rows={2}
                value={draft.heroDescription}
                onChange={(e) => setDraft({ ...draft, heroDescription: e.target.value })}
                className="w-full p-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Primary Button Label</label>
                <input
                  type="text"
                  value={draft.heroPrimaryCta}
                  onChange={(e) => setDraft({ ...draft, heroPrimaryCta: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Secondary Link Label</label>
                <input
                  type="text"
                  value={draft.heroSecondaryCta}
                  onChange={(e) => setDraft({ ...draft, heroSecondaryCta: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
            </div>
            <ImagePickerField
              label="Hero Background Image"
              value={draft.heroImage}
              onChange={(url) => setDraft({ ...draft, heroImage: url })}
            />
          </div>

          <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">Hero Facts Strip</h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    heroStats: [...draft.heroStats, { value: 'New', label: 'Fact description' }],
                  })
                }
                disabled={draft.heroStats.length >= 6}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#E5C98A] border border-[#C9A45C]/35 rounded-sm cursor-pointer disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Fact
              </button>
            </div>
            <div className="space-y-2.5">
              {draft.heroStats.map((stat, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                  <input
                    type="text"
                    value={stat.value}
                    onChange={(e) => {
                      const next = [...draft.heroStats];
                      next[idx] = { ...stat, value: e.target.value };
                      setDraft({ ...draft, heroStats: next });
                    }}
                    placeholder="Value (e.g. ₹25)"
                    className="sm:col-span-4 h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                  />
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => {
                      const next = [...draft.heroStats];
                      next[idx] = { ...stat, label: e.target.value };
                      setDraft({ ...draft, heroStats: next });
                    }}
                    placeholder="Short caption"
                    className="sm:col-span-7 h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        heroStats: draft.heroStats.filter((_, i) => i !== idx),
                      })
                    }
                    className="sm:col-span-1 p-2 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer justify-self-end"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'sections' && (
        <div className="space-y-6">
          {/* Live Offer Bar */}
          <div className="p-6 bg-[#181715] border border-[#C9A45C]/25 rounded-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">
                Top Live Offer Bar
              </h3>
              <label className="inline-flex items-center gap-2 text-xs text-[#E5C98A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.liveOfferBarEnabled}
                  onChange={(e) =>
                    setDraft({ ...draft, liveOfferBarEnabled: e.target.checked })
                  }
                  className="accent-[#C9A45C] w-4 h-4"
                />
                Show top bar when offers are live
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Badge Label</label>
                <input
                  type="text"
                  value={draft.liveOfferBarLabel}
                  onChange={(e) => setDraft({ ...draft, liveOfferBarLabel: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Which Offers Trigger Bar</label>
                <select
                  value={draft.liveOfferBarMode}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      liveOfferBarMode: e.target.value as SiteConfig['liveOfferBarMode'],
                    })
                  }
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                >
                  <option value="all_active">All Active Offers &amp; Spotlights</option>
                  <option value="discounts_only">Discounts, BOGO &amp; Weekly Offers Only</option>
                </select>
              </div>
            </div>
          </div>

          {/* Menu Section */}
          <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">Menu Section</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={draft.menuEyebrow}
                  onChange={(e) => setDraft({ ...draft, menuEyebrow: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Heading</label>
                <input
                  type="text"
                  value={draft.menuHeading}
                  onChange={(e) => setDraft({ ...draft, menuHeading: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Default Category on Load</label>
                <select
                  value={draft.defaultMenuCategorySlug}
                  onChange={(e) =>
                    setDraft({ ...draft, defaultMenuCategorySlug: e.target.value })
                  }
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                  <option value="all">All Categories</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs text-[#A5A19A] mb-1">Menu Pricing Note</label>
                <input
                  type="text"
                  value={draft.menuNote}
                  onChange={(e) => setDraft({ ...draft, menuNote: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Bestseller Button Label</label>
                <input
                  type="text"
                  value={draft.menuBestsellerLabel}
                  onChange={(e) => setDraft({ ...draft, menuBestsellerLabel: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
            </div>
          </div>

          {/* Featured & Offers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">
                Featured Creations
              </h3>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={draft.featuredEyebrow}
                  onChange={(e) => setDraft({ ...draft, featuredEyebrow: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Heading</label>
                <input
                  type="text"
                  value={draft.featuredHeading}
                  onChange={(e) => setDraft({ ...draft, featuredHeading: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Max Cards Shown</label>
                <input
                  type="number"
                  min={1}
                  max={18}
                  value={draft.featuredLimit}
                  onChange={(e) =>
                    setDraft({ ...draft, featuredLimit: Math.max(1, Number(e.target.value) || 6) })
                  }
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] tabular-nums"
                />
              </div>
            </div>

            <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">
                Signature Specials
              </h3>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={draft.offersEyebrow}
                  onChange={(e) => setDraft({ ...draft, offersEyebrow: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Heading</label>
                <input
                  type="text"
                  value={draft.offersHeading}
                  onChange={(e) => setDraft({ ...draft, offersHeading: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Right-side Note</label>
                <input
                  type="text"
                  value={draft.offersNote}
                  onChange={(e) => setDraft({ ...draft, offersNote: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
            </div>
          </div>

          {/* Gallery & Join */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">Gallery Header</h3>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={draft.galleryEyebrow}
                  onChange={(e) => setDraft({ ...draft, galleryEyebrow: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Heading</label>
                <input
                  type="text"
                  value={draft.galleryHeading}
                  onChange={(e) => setDraft({ ...draft, galleryHeading: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
            </div>

            <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">
                Updates Subscription Form
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#A5A19A] mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={draft.joinEyebrow}
                    onChange={(e) => setDraft({ ...draft, joinEyebrow: e.target.value })}
                    className="w-full h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A5A19A] mb-1">Button Label</label>
                  <input
                    type="text"
                    value={draft.joinButtonLabel}
                    onChange={(e) => setDraft({ ...draft, joinButtonLabel: e.target.value })}
                    className="w-full h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Heading</label>
                <input
                  type="text"
                  value={draft.joinHeading}
                  onChange={(e) => setDraft({ ...draft, joinHeading: e.target.value })}
                  className="w-full h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={draft.joinDescription}
                  onChange={(e) => setDraft({ ...draft, joinDescription: e.target.value })}
                  className="w-full p-2.5 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Privacy Footnote</label>
                <input
                  type="text"
                  value={draft.joinFootnote}
                  onChange={(e) => setDraft({ ...draft, joinFootnote: e.target.value })}
                  className="w-full h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'contact' && (
        <div className="space-y-6">
          <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">About Section</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">About Eyebrow</label>
                <input
                  type="text"
                  value={draft.aboutEyebrow}
                  onChange={(e) => setDraft({ ...draft, aboutEyebrow: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">About Heading</label>
                <input
                  type="text"
                  value={draft.aboutHeading}
                  onChange={(e) => setDraft({ ...draft, aboutHeading: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">About Description</label>
              <textarea
                rows={3}
                value={draft.aboutDescription}
                onChange={(e) => setDraft({ ...draft, aboutDescription: e.target.value })}
                className="w-full p-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-[#A5A19A]">About Highlights</label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      aboutHighlights: [...draft.aboutHighlights, 'New highlight'],
                    })
                  }
                  disabled={draft.aboutHighlights.length >= 8}
                  className="inline-flex items-center gap-1 text-xs text-[#E5C98A] cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {draft.aboutHighlights.map((hl, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={hl}
                    onChange={(e) => {
                      const next = [...draft.aboutHighlights];
                      next[idx] = e.target.value;
                      setDraft({ ...draft, aboutHighlights: next });
                    }}
                    className="flex-1 h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        aboutHighlights: draft.aboutHighlights.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <ImagePickerField
              label="About Photo"
              value={draft.aboutImage}
              onChange={(url) => setDraft({ ...draft, aboutImage: url })}
            />
          </div>

          <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">
              Visit Section &amp; Contact Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Visit Eyebrow</label>
                <input
                  type="text"
                  value={draft.visitEyebrow}
                  onChange={(e) => setDraft({ ...draft, visitEyebrow: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Visit Heading</label>
                <input
                  type="text"
                  value={draft.visitHeading}
                  onChange={(e) => setDraft({ ...draft, visitHeading: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Visit Description</label>
              <textarea
                rows={2}
                value={draft.visitDescription}
                onChange={(e) => setDraft({ ...draft, visitDescription: e.target.value })}
                className="w-full p-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">WhatsApp Button Label</label>
                <input
                  type="text"
                  value={draft.visitWhatsappLabel}
                  onChange={(e) => setDraft({ ...draft, visitWhatsappLabel: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Directions Button Label</label>
                <input
                  type="text"
                  value={draft.visitDirectionsLabel}
                  onChange={(e) => setDraft({ ...draft, visitDirectionsLabel: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Shop Address</label>
                <input
                  type="text"
                  value={draft.businessAddress}
                  onChange={(e) => setDraft({ ...draft, businessAddress: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">
                  Opening Hours (blank hides on site)
                </label>
                <input
                  type="text"
                  value={draft.openingHours}
                  onChange={(e) => setDraft({ ...draft, openingHours: e.target.value })}
                  placeholder="e.g. Daily, 1:00 PM – 11:30 PM"
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Phone Number</label>
                <input
                  type="text"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">
                  WhatsApp Number (digits with country code)
                </label>
                <input
                  type="text"
                  value={draft.whatsappNumber}
                  onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Google Maps Link</label>
                <input
                  type="url"
                  value={draft.mapsUrl}
                  onChange={(e) => setDraft({ ...draft, mapsUrl: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A19A] mb-1">Instagram Handle</label>
                <input
                  type="text"
                  value={draft.instagramHandle}
                  onChange={(e) => setDraft({ ...draft, instagramHandle: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs text-[#A5A19A] mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={draft.instagramUrl}
                  onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
                  className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#F6F0E5]/8">
              <ImagePickerField
                label="Visit Photo 1"
                value={draft.visitImages[0] ?? ''}
                onChange={(url) =>
                  setDraft({
                    ...draft,
                    visitImages: [url, draft.visitImages[1] ?? ''],
                  })
                }
              />
              <ImagePickerField
                label="Visit Photo 2"
                value={draft.visitImages[1] ?? ''}
                onChange={(url) =>
                  setDraft({
                    ...draft,
                    visitImages: [draft.visitImages[0] ?? '', url],
                  })
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
