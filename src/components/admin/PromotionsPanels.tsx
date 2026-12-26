import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Banner, Category, Offer } from '../../types';
import { WEEKDAY_LABELS } from '../../lib/format';
import { adminFetch, revealEditor, todayIst } from './adminApi';
import { ImagePickerField } from './ImagePickerField';

const STATUS_STYLE: Record<string, string> = {
  active: 'text-[#86EFAC]',
  scheduled: 'text-[#E5C98A]',
  draft: 'text-[#A5A19A]',
  paused: 'text-[#F2C94C]',
  expired: 'text-[#F2A6A6]',
};

interface OffersPanelProps {
  offers: Offer[];
  categories: Category[];
  serverTimeIst: string;
  onRefresh: () => Promise<void>;
}

export function OffersPanel({ offers, categories, serverTimeIst, onRefresh }: OffersPanelProps) {
  const [editing, setEditing] = useState<Partial<Offer> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openNew = () => {
    setError(null);
    setEditing({
      title: '',
      description: '',
      desktopBanner: '/src/assets/images/hero_dessert_spread_1798300623135.jpg',
      mobileBanner: '',
      discountType: 'percentage',
      discountValue: '',
      applicableProducts: [],
      applicableCategories: [],
      terms: '',
      ctaText: 'Explore Menu',
      ctaLink: '#menu',
      startAt: `${todayIst()}T00:00`,
      endAt: `${todayIst(1)}T23:59`,
      recurrence: { enabled: false, weekdays: [3], windowStartTime: '00:00', windowEndTime: '23:59', untilDate: '' },
      priority: 10,
      status: 'draft',
    });
  };

  const saveOffer = async () => {
    if (!editing) return;
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title: editing.title ?? '',
        description: editing.description ?? '',
        desktopBanner: editing.desktopBanner ?? '',
        mobileBanner: editing.mobileBanner ?? '',
        discountType: editing.discountType ?? 'message',
        discountValue: editing.discountValue ?? '',
        applicableProducts: editing.applicableProducts ?? [],
        applicableCategories: editing.applicableCategories ?? [],
        terms: editing.terms ?? '',
        ctaText: editing.ctaText ?? 'Explore Offer',
        ctaLink: editing.ctaLink ?? '#menu',
        startAt: editing.startAt ?? `${todayIst()}T00:00`,
        endAt: editing.endAt ?? `${todayIst(1)}T23:59`,
        recurrence: editing.recurrence ?? {
          enabled: false,
          weekdays: [],
          windowStartTime: '00:00',
          windowEndTime: '23:59',
          untilDate: '',
        },
        priority: Number(editing.priority ?? 5) || 0,
        status: editing.status ?? 'draft',
      };
      if (editing.id) {
        await adminFetch(`/api/admin/offers/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch('/api/admin/offers', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save offer');
    } finally {
      setSaving(false);
    }
  };

  const toggleWeekday = (day: number) => {
    if (!editing) return;
    const rec = editing.recurrence ?? { enabled: true, weekdays: [], windowStartTime: '00:00', windowEndTime: '23:59' };
    const nextDays = rec.weekdays.includes(day)
      ? rec.weekdays.filter((d) => d !== day)
      : [...rec.weekdays, day].sort();
    setEditing({ ...editing, recurrence: { ...rec, weekdays: nextDays } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F6F0E5]">Offers &amp; Scheduler</h2>
          <p className="text-xs text-[#A5A19A] mt-1 font-mono tabular-nums">
            Server clock: {serverTimeIst}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Offer
        </button>
      </div>

      {editing && (
        <div key={editing.id ?? 'new'} ref={revealEditor} className="scroll-mt-4 p-6 bg-[#181715] border border-[#C9A45C]/30 rounded-sm space-y-4">
          <h3 className="font-display text-2xl font-semibold text-[#F6F0E5]">
            {editing.id ? 'Edit Offer' : 'Create Offer'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Offer Title</label>
              <input
                type="text"
                value={editing.title ?? ''}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. WOW Wednesday"
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Status</label>
              <select
                value={editing.status ?? 'draft'}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as Offer['status'] })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              >
                <option value="draft">Draft (hidden)</option>
                <option value="published">Published (auto-scheduled in IST)</option>
                <option value="paused">Paused (hidden)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Discount Type</label>
              <select
                value={editing.discountType ?? 'message'}
                onChange={(e) =>
                  setEditing({ ...editing, discountType: e.target.value as Offer['discountType'] })
                }
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
                <option value="special_price">Special Price</option>
                <option value="bogo">Buy One Get One</option>
                <option value="message">Custom Message</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Display Value</label>
              <input
                type="text"
                value={editing.discountValue ?? ''}
                onChange={(e) => setEditing({ ...editing, discountValue: e.target.value })}
                placeholder="e.g. 20% Off or From ₹70"
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Priority (higher shows first)</label>
              <input
                type="number"
                value={editing.priority ?? 5}
                onChange={(e) => setEditing({ ...editing, priority: Number(e.target.value) })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Description</label>
            <textarea
              rows={2}
              value={editing.description ?? ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full p-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Start Date &amp; Time (IST)</label>
              <input
                type="datetime-local"
                value={(editing.startAt ?? '').slice(0, 16)}
                onChange={(e) => setEditing({ ...editing, startAt: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">End Date &amp; Time (IST)</label>
              <input
                type="datetime-local"
                value={(editing.endAt ?? '').slice(0, 16)}
                onChange={(e) => setEditing({ ...editing, endAt: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] tabular-nums"
              />
            </div>
          </div>

          {/* Weekly Recurrence */}
          <div className="p-4 bg-[#101010] border border-[#F6F0E5]/10 rounded-sm space-y-3">
            <label className="flex items-center gap-2.5 text-xs font-medium text-[#F6F0E5] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.recurrence?.enabled)}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    recurrence: {
                      enabled: e.target.checked,
                      weekdays: editing.recurrence?.weekdays?.length ? editing.recurrence.weekdays : [3],
                      windowStartTime: editing.recurrence?.windowStartTime || '00:00',
                      windowEndTime: editing.recurrence?.windowEndTime || '23:59',
                      untilDate: editing.recurrence?.untilDate || '',
                    },
                  })
                }
                className="accent-[#C9A45C]"
              />
              Repeat weekly on selected days (IST)
            </label>

            {editing.recurrence?.enabled && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap gap-2">
                  {WEEKDAY_LABELS.map((label, dayIdx) => {
                    const active = editing.recurrence?.weekdays.includes(dayIdx);
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => toggleWeekday(dayIdx)}
                        className={`px-3 py-1.5 text-xs rounded-sm border cursor-pointer ${
                          active
                            ? 'bg-[#C9A45C] text-[#101010] border-[#C9A45C] font-semibold'
                            : 'bg-transparent text-[#A5A19A] border-[#F6F0E5]/15'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#A5A19A] mb-1">Daily Start (IST)</label>
                    <input
                      type="time"
                      value={editing.recurrence.windowStartTime || '00:00'}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          recurrence: { ...editing.recurrence!, windowStartTime: e.target.value },
                        })
                      }
                      className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#A5A19A] mb-1">Daily End (IST)</label>
                    <input
                      type="time"
                      value={editing.recurrence.windowEndTime || '23:59'}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          recurrence: { ...editing.recurrence!, windowEndTime: e.target.value },
                        })
                      }
                      className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#A5A19A] mb-1">Until Date (optional)</label>
                    <input
                      type="date"
                      value={editing.recurrence.untilDate || ''}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          recurrence: { ...editing.recurrence!, untilDate: e.target.value },
                        })
                      }
                      className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs text-[#A5A19A]">Applicable Categories</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = (editing.applicableCategories ?? []).includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      const prev = editing.applicableCategories ?? [];
                      setEditing({
                        ...editing,
                        applicableCategories: active
                          ? prev.filter((id) => id !== cat.id)
                          : [...prev, cat.id],
                      });
                    }}
                    className={`px-2.5 py-1 text-xs rounded-sm border cursor-pointer ${
                      active
                        ? 'bg-[#C9A45C] text-[#101010] border-[#C9A45C]'
                        : 'bg-[#101010] text-[#A5A19A] border-[#F6F0E5]/15'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <ImagePickerField
            label="Promotional Banner Image"
            value={editing.desktopBanner ?? ''}
            onChange={(url) => setEditing({ ...editing, desktopBanner: url })}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">CTA Text</label>
              <input
                type="text"
                value={editing.ctaText ?? ''}
                onChange={(e) => setEditing({ ...editing, ctaText: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">CTA Link</label>
              <input
                type="text"
                value={editing.ctaLink ?? ''}
                onChange={(e) => setEditing({ ...editing, ctaLink: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Terms &amp; Conditions</label>
            <input
              type="text"
              value={editing.terms ?? ''}
              onChange={(e) => setEditing({ ...editing, terms: e.target.value })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>

          {error && <p className="text-xs text-[#F2A6A6]">{error}</p>}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={saveOffer}
              disabled={saving}
              className="px-5 py-2.5 text-xs font-semibold text-[#101010] bg-[#C9A45C] rounded-sm cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Offer'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 text-xs text-[#A5A19A] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="divide-y divide-[#F6F0E5]/8 border border-[#F6F0E5]/10 rounded-sm bg-[#181715]">
        {offers.map((offer) => (
          <div key={offer.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                <span className={`font-semibold capitalize ${STATUS_STYLE[offer.computedStatus ?? 'draft']}`}>
                  {offer.computedStatus ?? offer.status}
                </span>
                <span className="text-[#A5A19A]">· Priority {offer.priority}</span>
                {offer.recurrence.enabled && (
                  <span className="text-[#C9A45C]">
                    · Weekly ({offer.recurrence.weekdays.map((d) => WEEKDAY_LABELS[d]).join(', ')})
                  </span>
                )}
              </div>
              <p className="mt-1 font-display text-2xl text-[#F6F0E5]">{offer.title}</p>
              <p className="mt-0.5 text-xs text-[#A5A19A]">
                {offer.discountValue || offer.discountType} · {offer.startAt.slice(0, 10)} to {offer.endAt.slice(0, 10)} (IST)
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing({ ...offer, recurrence: { ...offer.recurrence } })}
                className="p-2 text-[#A5A19A] hover:text-[#E5C98A] cursor-pointer"
                aria-label={`Edit ${offer.title}`}
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm(`Delete offer "${offer.title}"?`)) return;
                  await adminFetch(`/api/admin/offers/${offer.id}`, { method: 'DELETE' });
                  await onRefresh();
                }}
                className="p-2 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer"
                aria-label={`Delete ${offer.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface BannersPanelProps {
  banners: Banner[];
  onRefresh: () => Promise<void>;
}

export function BannersPanel({ banners, onRefresh }: BannersPanelProps) {
  const [editing, setEditing] = useState<Partial<Banner> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveBanner = async () => {
    if (!editing) return;
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title: editing.title ?? '',
        description: editing.description ?? '',
        desktopImage: editing.desktopImage ?? '',
        mobileImage: editing.mobileImage ?? '',
        ctaText: editing.ctaText ?? 'Learn More',
        ctaLink: editing.ctaLink ?? '#offers',
        startAt: editing.startAt ?? `${todayIst()}T00:00`,
        endAt: editing.endAt ?? `${todayIst(1)}T23:59`,
        priority: Number(editing.priority ?? 5) || 0,
        status: editing.status ?? 'draft',
      };
      if (editing.id) {
        await adminFetch(`/api/admin/banners/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch('/api/admin/banners', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save banner');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F6F0E5]">Announcements &amp; Banners</h2>
          <p className="text-xs text-[#A5A19A] mt-1">Independent scheduled spotlights (non-discount allowed)</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              description: '',
              desktopImage: '',
              mobileImage: '',
              ctaText: 'Contact Us',
              ctaLink: '#visit',
              startAt: `${todayIst()}T00:00`,
              endAt: `${todayIst(1)}T23:59`,
              priority: 5,
              status: 'draft',
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Banner
        </button>
      </div>

      {editing && (
        <div key={editing.id ?? 'new'} ref={revealEditor} className="scroll-mt-4 p-6 bg-[#181715] border border-[#C9A45C]/30 rounded-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Heading</label>
              <input
                type="text"
                value={editing.title ?? ''}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Status</label>
              <select
                value={editing.status ?? 'draft'}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as Banner['status'] })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              >
                <option value="draft">Draft</option>
                <option value="published">Published (IST scheduled)</option>
                <option value="paused">Paused</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Supporting Text</label>
            <textarea
              rows={2}
              value={editing.description ?? ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full p-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">CTA Text</label>
              <input
                type="text"
                value={editing.ctaText ?? ''}
                onChange={(e) => setEditing({ ...editing, ctaText: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">CTA Link</label>
              <input
                type="text"
                value={editing.ctaLink ?? ''}
                onChange={(e) => setEditing({ ...editing, ctaLink: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Start (IST)</label>
              <input
                type="datetime-local"
                value={(editing.startAt ?? '').slice(0, 16)}
                onChange={(e) => setEditing({ ...editing, startAt: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">End (IST)</label>
              <input
                type="datetime-local"
                value={(editing.endAt ?? '').slice(0, 16)}
                onChange={(e) => setEditing({ ...editing, endAt: e.target.value })}
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
          </div>
          {error && <p className="text-xs text-[#F2A6A6]">{error}</p>}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={saveBanner}
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-[#101010] bg-[#C9A45C] rounded-sm cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Banner'}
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

      <div className="divide-y divide-[#F6F0E5]/8 border border-[#F6F0E5]/10 rounded-sm bg-[#181715]">
        {banners.map((b) => (
          <div key={b.id} className="p-5 flex items-center justify-between gap-4">
            <div>
              <span className={`text-xs font-semibold capitalize ${STATUS_STYLE[b.computedStatus ?? 'draft']}`}>
                {b.computedStatus ?? b.status}
              </span>
              <p className="mt-1 font-display text-2xl text-[#F6F0E5]">{b.title}</p>
              <p className="text-xs text-[#A5A19A] mt-0.5">{b.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing({ ...b })}
                className="p-2 text-[#A5A19A] hover:text-[#E5C98A] cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm(`Delete banner "${b.title}"?`)) return;
                  await adminFetch(`/api/admin/banners/${b.id}`, { method: 'DELETE' });
                  await onRefresh();
                }}
                className="p-2 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
