import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { BulkDiscountTier, Category, PartyPlannerOption, SiteConfig } from '../../types';
import { adminFetch } from './adminApi';

interface PlannerSettingsPanelProps {
  config: SiteConfig;
  categories: Category[];
  onRefresh: () => Promise<void>;
}

export function PlannerSettingsPanel({
  config,
  categories,
  onRefresh,
}: PlannerSettingsPanelProps) {
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const planner = draft.planner;
  const dirty = JSON.stringify(draft) !== JSON.stringify(config);

  const updatePlanner = (patch: Partial<SiteConfig['planner']>) => {
    setDraft((prev) => ({
      ...prev,
      planner: { ...prev.planner, ...patch },
    }));
  };

  const updateTier = (id: string, patch: Partial<BulkDiscountTier>) => {
    updatePlanner({
      bulkDiscountTiers: planner.bulkDiscountTiers.map((t) =>
        t.id === id ? { ...t, ...patch } : t
      ),
    });
  };

  const addTier = () => {
    const nextMin =
      planner.bulkDiscountTiers.length > 0
        ? Math.max(...planner.bulkDiscountTiers.map((t) => t.minGuests)) + 25
        : 25;
    updatePlanner({
      bulkDiscountTiers: [
        ...planner.bulkDiscountTiers,
        {
          id: `tier-${Date.now()}`,
          minGuests: nextMin,
          discountType: 'percentage',
          discountValue: 5,
          label: 'Bulk Offer',
        },
      ],
    });
  };

  const updateOption = (id: string, patch: Partial<PartyPlannerOption>) => {
    updatePlanner({
      partyOptions: planner.partyOptions.map((o) =>
        o.id === id ? { ...o, ...patch } : o
      ),
    });
  };

  const addOption = () => {
    const firstSlug = categories[0]?.slug ?? 'cold-coco';
    updatePlanner({
      partyOptions: [
        ...planner.partyOptions,
        {
          id: `po-${Date.now()}`,
          slug: firstSlug,
          label: 'New Party Treat',
          unitPrice: 100,
          useLiveMenuPrice: false,
        },
      ],
    });
  };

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
      setSavedMsg('Planner & discount settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save planner settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F6F0E5]">
            Planners &amp; Bulk Discounts
          </h2>
          <p className="text-xs text-[#A5A19A] mt-1">
            Configure Build Your Treat, Flavour Finder, Party Planner items, and live discount offers.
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

      {/* Studio Headings & Tab Labels */}
      <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-4">
        <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">
          Interactive Studio Labels
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Eyebrow</label>
            <input
              type="text"
              value={planner.eyebrow}
              onChange={(e) => updatePlanner({ eyebrow: e.target.value })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Section Heading</label>
            <input
              type="text"
              value={planner.heading}
              onChange={(e) => updatePlanner({ heading: e.target.value })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Builder Tab Label</label>
            <input
              type="text"
              value={planner.builderTabLabel}
              onChange={(e) => updatePlanner({ builderTabLabel: e.target.value })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Finder Tab Label</label>
            <input
              type="text"
              value={planner.moodTabLabel}
              onChange={(e) => updatePlanner({ moodTabLabel: e.target.value })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Party Planner Tab Label</label>
            <input
              type="text"
              value={planner.partyTabLabel}
              onChange={(e) => updatePlanner({ partyTabLabel: e.target.value })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
        </div>
      </div>

      {/* Build Your Treat Config & Discount */}
      <div className="p-6 bg-[#181715] border border-[#C9A45C]/25 rounded-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">
              Build Your Treat — Add-on &amp; Discount
            </h3>
            <p className="text-xs text-[#A5A19A]">
              Adjust the ice cream scoop upgrade price or run a promotional discount in the builder.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#E5C98A] font-medium cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={planner.builderDiscountEnabled}
              onChange={(e) => updatePlanner({ builderDiscountEnabled: e.target.checked })}
              className="accent-[#C9A45C] w-4 h-4"
            />
            Enable Builder Discount
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Upgrade Label</label>
            <input
              type="text"
              value={planner.scoopAddonLabel}
              onChange={(e) => updatePlanner({ scoopAddonLabel: e.target.value })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Upgrade Price (₹)</label>
            <input
              type="number"
              min={0}
              value={planner.scoopAddonPrice}
              onChange={(e) => updatePlanner({ scoopAddonPrice: Number(e.target.value) || 0 })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] tabular-nums"
            />
          </div>
        </div>

        {planner.builderDiscountEnabled && (
          <div className="pt-3 border-t border-[#F6F0E5]/8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Discount Type</label>
              <select
                value={planner.builderDiscountType}
                onChange={(e) =>
                  updatePlanner({
                    builderDiscountType: e.target.value as 'percentage' | 'fixed',
                  })
                }
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Flat Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">
                Discount Value ({planner.builderDiscountType === 'percentage' ? '%' : '₹'})
              </label>
              <input
                type="number"
                min={0}
                max={planner.builderDiscountType === 'percentage' ? 100 : 100000}
                value={planner.builderDiscountValue}
                onChange={(e) =>
                  updatePlanner({ builderDiscountValue: Number(e.target.value) || 0 })
                }
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Badge / Line Label</label>
              <input
                type="text"
                value={planner.builderDiscountLabel}
                onChange={(e) => updatePlanner({ builderDiscountLabel: e.target.value })}
                placeholder="e.g. Custom Treat Deal"
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Party & Bulk Order Planner Discounts */}
      <div className="p-6 bg-[#181715] border border-[#C9A45C]/25 rounded-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">
              Party &amp; Bulk Order Planner — Discount Tiers
            </h3>
            <p className="text-xs text-[#A5A19A]">
              Reward larger guest counts with automatic percentage or flat discounts in the estimator.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#E5C98A] font-medium cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={planner.bulkDiscountEnabled}
              onChange={(e) => updatePlanner({ bulkDiscountEnabled: e.target.checked })}
              className="accent-[#C9A45C] w-4 h-4"
            />
            Enable Bulk Discounts
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#A5A19A] mb-1">Planner Card Heading</label>
            <input
              type="text"
              value={planner.partyHeading}
              onChange={(e) => updatePlanner({ partyHeading: e.target.value })}
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Min Guests</label>
              <input
                type="number"
                min={1}
                value={planner.partyMinGuests}
                onChange={(e) =>
                  updatePlanner({ partyMinGuests: Math.max(1, Number(e.target.value) || 10) })
                }
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A19A] mb-1">Max Guests</label>
              <input
                type="number"
                min={10}
                value={planner.partyMaxGuests}
                onChange={(e) =>
                  updatePlanner({ partyMaxGuests: Math.max(10, Number(e.target.value) || 200) })
                }
                className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] tabular-nums"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#A5A19A] mb-1">Planner Description</label>
          <textarea
            rows={2}
            value={planner.partyDescription}
            onChange={(e) => updatePlanner({ partyDescription: e.target.value })}
            className="w-full p-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#A5A19A] mb-1">Discount Footnote (shown when bulk discounts are active)</label>
          <input
            type="text"
            value={planner.bulkDiscountNote}
            onChange={(e) => updatePlanner({ bulkDiscountNote: e.target.value })}
            placeholder="e.g. Discount applies automatically on confirmed bulk pre-orders."
            className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5]"
          />
        </div>

        <div className="space-y-3 pt-2 border-t border-[#F6F0E5]/8">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#F6F0E5]">Discount Tiers</p>
            <button
              type="button"
              onClick={addTier}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#E5C98A] border border-[#C9A45C]/35 rounded-sm cursor-pointer hover:border-[#C9A45C]"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Tier
            </button>
          </div>

          <div className="space-y-2.5">
            {planner.bulkDiscountTiers.map((tier) => (
              <div
                key={tier.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-3 bg-[#101010] border border-[#F6F0E5]/10 rounded-sm"
              >
                <div className="sm:col-span-3">
                  <label className="block text-[11px] text-[#A5A19A] mb-1">Tier Label</label>
                  <input
                    type="text"
                    value={tier.label}
                    onChange={(e) => updateTier(tier.id, { label: e.target.value })}
                    className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-[#A5A19A] mb-1">Min Guests</label>
                  <input
                    type="number"
                    min={1}
                    value={tier.minGuests}
                    onChange={(e) =>
                      updateTier(tier.id, { minGuests: Math.max(1, Number(e.target.value) || 1) })
                    }
                    className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5] tabular-nums"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] text-[#A5A19A] mb-1">Discount Type</label>
                  <select
                    value={tier.discountType}
                    onChange={(e) =>
                      updateTier(tier.id, {
                        discountType: e.target.value as 'percentage' | 'fixed',
                      })
                    }
                    className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Flat Amount (₹)</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] text-[#A5A19A] mb-1">
                    Value ({tier.discountType === 'percentage' ? '%' : '₹'})
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={tier.discountType === 'percentage' ? 100 : 100000}
                    value={tier.discountValue}
                    onChange={(e) =>
                      updateTier(tier.id, { discountValue: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5] tabular-nums"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    aria-label={`Remove ${tier.label}`}
                    onClick={() =>
                      updatePlanner({
                        bulkDiscountTiers: planner.bulkDiscountTiers.filter((t) => t.id !== tier.id),
                      })
                    }
                    className="p-2 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Party Planner Options */}
      <div className="p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#F6F0E5]">
              Party Planner Dessert Options
            </h3>
            <p className="text-xs text-[#A5A19A]">
              Choose which items appear in the Party Planner and whether to use live menu pricing or a custom bulk rate.
            </p>
          </div>
          <button
            type="button"
            onClick={addOption}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#E5C98A] border border-[#C9A45C]/35 rounded-sm cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Option
          </button>
        </div>

        <div className="space-y-2.5">
          {planner.partyOptions.map((opt) => (
            <div
              key={opt.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-3 bg-[#101010] border border-[#F6F0E5]/10 rounded-sm"
            >
              <div className="sm:col-span-4">
                <label className="block text-[11px] text-[#A5A19A] mb-1">Display Label</label>
                <input
                  type="text"
                  value={opt.label}
                  onChange={(e) => updateOption(opt.id, { label: e.target.value })}
                  className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] text-[#A5A19A] mb-1">Linked Category</label>
                <select
                  value={opt.slug}
                  onChange={(e) => updateOption(opt.id, { slug: e.target.value })}
                  className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5]"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#A5A19A] mb-1">Unit Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={opt.unitPrice}
                  onChange={(e) =>
                    updateOption(opt.id, { unitPrice: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-full h-9 px-2.5 bg-[#181715] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5] tabular-nums"
                />
              </div>
              <div className="sm:col-span-2 flex items-center h-9">
                <label className="inline-flex items-center gap-2 text-[11px] text-[#E5D7BF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opt.useLiveMenuPrice}
                    onChange={(e) =>
                      updateOption(opt.id, { useLiveMenuPrice: e.target.checked })
                    }
                    className="accent-[#C9A45C]"
                  />
                  Use live price
                </label>
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  disabled={planner.partyOptions.length <= 1}
                  aria-label={`Remove ${opt.label}`}
                  onClick={() =>
                    updatePlanner({
                      partyOptions: planner.partyOptions.filter((o) => o.id !== opt.id),
                    })
                  }
                  className="p-2 text-[#A5A19A] hover:text-[#F2A6A6] disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
