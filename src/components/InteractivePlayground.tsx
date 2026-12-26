import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, RefreshCw, Shuffle, Tag, Users } from 'lucide-react';
import type { Category, Product, SiteConfig } from '../types';
import { formatPrice, formatProductPrice } from '../lib/format';
import { SafeImage } from './SafeImage';

interface InteractivePlaygroundProps {
  categories: Category[];
  products: Product[];
  config: SiteConfig;
  onSelectProduct: (product: Product) => void;
}

type StudioTab = 'builder' | 'mood' | 'party';

interface MoodDef {
  id: string;
  title: string;
  subtitle: string;
  match: (p: Product, catSlug: string) => boolean;
}

const MOODS: MoodDef[] = [
  {
    id: 'chocolaty',
    title: 'Rich & Chocolaty',
    subtitle: 'Cold Coco, brownies & dark ganache',
    match: (p, slug) =>
      slug === 'cold-coco' ||
      slug === 'signature-brownies' ||
      p.name.toLowerCase().includes('chocolate') ||
      p.name.toLowerCase().includes('nutella'),
  },
  {
    id: 'royal',
    title: 'Royal & Saffron',
    subtitle: 'Kesar, pista, rabdi & dry fruits',
    match: (p, slug) =>
      slug === 'rabdi-items' ||
      /kesar|rajbhog|badam|kaju|royal|dry ?fruit|mewad|king/i.test(p.name),
  },
  {
    id: 'fruity',
    title: 'Fruity & Fresh',
    subtitle: 'Strawberry classics, sitafal & mango',
    match: (p, slug) =>
      slug === 'strawberry-chocolate' ||
      slug === 'sitafal-cream' ||
      /strawberry|sitafal|mango|pineapple|orange|blueberry|currant|rose/i.test(p.name),
  },
  {
    id: 'creamy',
    title: 'Creamy & Layered',
    subtitle: 'Tiramisu tubs, Biscoff & Oreo',
    match: (p, slug) =>
      slug === 'tiramisu' || /biscoff|oreo|cookies|malai|tiramisu/i.test(p.name),
  },
  {
    id: 'light',
    title: 'Quick Cool Scoop',
    subtitle: 'Budget-friendly chilled treats under ₹100',
    match: (p) => p.basePrice <= 100,
  },
];

const BUILDER_CATEGORY_SLUGS = [
  'tiramisu',
  'cold-coco',
  'ice-creams',
  'strawberry-chocolate',
  'signature-brownies',
  'special-falooda',
  'sitafal-cream',
  'rabdi-items',
];

function computeDiscount(
  subtotal: number,
  discountType: 'percentage' | 'fixed',
  discountValue: number
): number {
  if (subtotal <= 0 || discountValue <= 0) return 0;
  if (discountType === 'percentage') {
    const pct = Math.min(100, discountValue);
    return Math.round((subtotal * pct) / 100);
  }
  return Math.min(subtotal, Math.round(discountValue));
}

export function InteractivePlayground({
  categories,
  products,
  config,
  onSelectProduct,
}: InteractivePlaygroundProps) {
  const planner = config.planner;
  const [activeTab, setActiveTab] = useState<StudioTab>('builder');

  // --- Tab 1: Build Your Treat ---
  const builderCategories = useMemo(
    () =>
      BUILDER_CATEGORY_SLUGS.map((slug) => categories.find((c) => c.slug === slug)).filter(
        Boolean
      ) as Category[],
    [categories]
  );

  const [selectedCatId, setSelectedCatId] = useState<string>(
    () => builderCategories[0]?.id ?? categories[0]?.id ?? ''
  );
  const catProducts = useMemo(
    () => products.filter((p) => p.categoryId === selectedCatId && p.isAvailable),
    [products, selectedCatId]
  );
  const [selectedProdId, setSelectedProdId] = useState<string>('');
  const activeProduct = useMemo(
    () => catProducts.find((p) => p.id === selectedProdId) ?? catProducts[0] ?? null,
    [catProducts, selectedProdId]
  );
  const [variantIdx, setVariantIdx] = useState<number>(0);
  const [addIceCream, setAddIceCream] = useState<boolean>(false);

  const safeVariantIdx = activeProduct && activeProduct.variants[variantIdx] ? variantIdx : 0;
  const activeVariant = activeProduct?.variants[safeVariantIdx] ?? null;
  const baseIsIceCream = categories.find((c) => c.id === selectedCatId)?.slug === 'ice-creams';
  const scoopPrice = Math.max(0, planner.scoopAddonPrice ?? 20);
  const addonPrice = !baseIsIceCream && addIceCream ? scoopPrice : 0;
  const builderSubtotal = (activeVariant?.price ?? 0) + addonPrice;
  const builderDiscountAmount =
    planner.builderDiscountEnabled && planner.builderDiscountValue > 0
      ? computeDiscount(builderSubtotal, planner.builderDiscountType, planner.builderDiscountValue)
      : 0;
  const builderTotal = Math.max(0, builderSubtotal - builderDiscountAmount);

  const randomizeTreat = () => {
    if (builderCategories.length === 0) return;
    const randCat = builderCategories[Math.floor(Math.random() * builderCategories.length)];
    const items = products.filter((p) => p.categoryId === randCat.id && p.isAvailable);
    if (items.length === 0) return;
    const randProd = items[Math.floor(Math.random() * items.length)];
    setSelectedCatId(randCat.id);
    setSelectedProdId(randProd.id);
    setVariantIdx(Math.floor(Math.random() * randProd.variants.length));
    setAddIceCream(randCat.slug !== 'ice-creams' && Math.random() > 0.5);
  };

  // --- Tab 2: Flavour Finder ---
  const [selectedMoodId, setSelectedMoodId] = useState<string>('chocolaty');
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);

  const categorySlugById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.slug])),
    [categories]
  );
  const categoryNameById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const moodPicks = useMemo(() => {
    const mood = MOODS.find((m) => m.id === selectedMoodId) ?? MOODS[0];
    const pool = products.filter(
      (p) => p.isAvailable && mood.match(p, categorySlugById.get(p.categoryId) ?? '')
    );
    if (pool.length === 0) return products.slice(0, 3);
    const offset = (shuffleSeed * 3) % pool.length;
    const picks: Product[] = [];
    for (let i = 0; i < Math.min(3, pool.length); i++) {
      picks.push(pool[(offset + i) % pool.length]);
    }
    return picks;
  }, [products, selectedMoodId, shuffleSeed, categorySlugById]);

  // --- Tab 3: Party & Bulk Planner ---
  const minGuests = Math.max(1, planner.partyMinGuests || 10);
  const maxGuests = Math.max(minGuests + 5, planner.partyMaxGuests || 200);
  const [guests, setGuests] = useState<number>(() =>
    Math.min(maxGuests, Math.max(minGuests, 25))
  );
  const [partySelectedIds, setPartySelectedIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    planner.partyOptions.forEach((opt, i) => {
      init[opt.id] = i < 2;
    });
    return init;
  });

  const partyOptions = useMemo(() => {
    const findLivePrice = (catSlug: string, fallback: number) => {
      const catId = categories.find((c) => c.slug === catSlug)?.id;
      if (!catId) return fallback;
      const items = products.filter((p) => p.categoryId === catId && p.isAvailable);
      if (items.length === 0) return fallback;
      // Pick the first item's matching variant or base price cleanly
      if (catSlug === 'ice-creams') {
        const ic = items[0];
        const large = ic.variants.find((v) => v.label.toLowerCase() === 'large');
        return large ? large.price : ic.basePrice;
      }
      return items[0].basePrice;
    };

    return planner.partyOptions.map((opt) => ({
      ...opt,
      resolvedPrice: opt.useLiveMenuPrice ? findLivePrice(opt.slug, opt.unitPrice) : opt.unitPrice,
    }));
  }, [planner.partyOptions, categories, products]);

  const sortedTiers = useMemo(
    () =>
      [...(planner.bulkDiscountTiers ?? [])]
        .filter((t) => t.discountValue > 0)
        .sort((a, b) => a.minGuests - b.minGuests),
    [planner.bulkDiscountTiers]
  );

  const clampedGuests = Math.min(maxGuests, Math.max(minGuests, guests));
  const chosenParty = partyOptions.filter((opt) => partySelectedIds[opt.id]);
  const perGuestTotal = chosenParty.reduce((acc, opt) => acc + opt.resolvedPrice, 0);
  const partySubtotal = perGuestTotal * clampedGuests;

  const activeTier = useMemo(() => {
    if (!planner.bulkDiscountEnabled || sortedTiers.length === 0) return null;
    let matched = null;
    for (const tier of sortedTiers) {
      if (clampedGuests >= tier.minGuests) matched = tier;
    }
    return matched;
  }, [planner.bulkDiscountEnabled, sortedTiers, clampedGuests]);

  const nextTier = useMemo(() => {
    if (!planner.bulkDiscountEnabled || sortedTiers.length === 0) return null;
    return sortedTiers.find((t) => t.minGuests > clampedGuests) ?? null;
  }, [planner.bulkDiscountEnabled, sortedTiers, clampedGuests]);

  const partyDiscountAmount = activeTier
    ? computeDiscount(partySubtotal, activeTier.discountType, activeTier.discountValue)
    : 0;
  const partyEstimate = Math.max(0, partySubtotal - partyDiscountAmount);

  const cleanWa = config.whatsappNumber.replace(/\D/g, '');
  const buildTreatWaHref =
    cleanWa && activeProduct
      ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
          `Hi ${config.brandName}! I built a treat on your website:\n• ${activeProduct.name} (${
            activeVariant?.label ?? 'Standard'
          })${addonPrice > 0 ? `\n• + ${planner.scoopAddonLabel} (${formatPrice(addonPrice)})` : ''}${
            builderDiscountAmount > 0
              ? `\n• ${planner.builderDiscountLabel}: -${formatPrice(builderDiscountAmount)}`
              : ''
          }\nEstimated price: ${formatPrice(builderTotal)}`
        )}`
      : '#visit';

  const partyWaHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        `Hi ${config.brandName}! I am planning a party / bulk order for ~${clampedGuests} guests:\n${chosenParty
          .map((c) => `• ${c.label} (${formatPrice(c.resolvedPrice)} each)`)
          .join('\n')}${
          activeTier && partyDiscountAmount > 0
            ? `\nSubtotal: ${formatPrice(partySubtotal)}\nBulk discount (${activeTier.label} — ${
                activeTier.discountType === 'percentage'
                  ? `${activeTier.discountValue}% off`
                  : `${formatPrice(activeTier.discountValue)} off`
              }): -${formatPrice(partyDiscountAmount)}`
            : ''
        }\nEstimated total: ${formatPrice(partyEstimate)}\nPlease share bulk availability and details.`
      )}`
    : '#visit';

  const builderHasLiveDiscount = planner.builderDiscountEnabled && planner.builderDiscountValue > 0;
  const partyHasLiveDiscounts = planner.bulkDiscountEnabled && sortedTiers.length > 0;

  return (
    <section
      id="explore"
      className="py-16 sm:py-24 bg-[#0B0907] border-t border-[#D4AA48]/18"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#FAF3E3]/10">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#F2CF6E]">
              {planner.eyebrow || 'Interactive Dessert Studio'}
            </p>
            <h2
              className="mt-2 font-script text-3xl sm:text-4xl lg:text-[46px] gold-gradient-text leading-tight pr-2"
              style={{ textWrap: 'balance' }}
            >
              {planner.heading || 'Craft, Discover & Plan'}
            </h2>
          </div>

          {/* Interactive Mode Switcher */}
          <div
            role="tablist"
            aria-label="Interactive tools"
            className="flex w-full sm:w-auto p-1 bg-[#14100C] border border-[#D4AA48]/22 rounded-sm self-start lg:self-auto"
          >
            {(
              [
                {
                  id: 'builder',
                  label: planner.builderTabLabel || 'Build Your Treat',
                  hasOffer: builderHasLiveDiscount,
                },
                {
                  id: 'mood',
                  label: planner.moodTabLabel || 'Flavour Finder',
                  hasOffer: false,
                },
                {
                  id: 'party',
                  label: planner.partyTabLabel || 'Party Planner',
                  hasOffer: partyHasLiveDiscounts,
                },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-2 sm:px-5 py-2 text-xs font-semibold leading-tight rounded-sm transition-all sm:whitespace-nowrap cursor-pointer ${
                    active
                      ? 'gold-ribbon-bg text-[#0B0907]'
                      : 'text-[#B6A893] hover:text-[#FAF3E3]'
                  }`}
                >
                  {tab.label}
                  {tab.hasOffer && (
                    <span
                      title="Discount available"
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-[#0B0907]' : 'bg-[#F4C94C]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <AnimatePresence mode="wait">
            {/* TAB 1: Build Your Treat */}
            {activeTab === 'builder' && (
              <motion.div
                key="builder"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
              >
                <div className="lg:col-span-7 space-y-6 bg-[#14100C] border border-[#D4AA48]/20 rounded-sm p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#F2CF6E]">
                      01. Pick a Base
                    </p>
                    <button
                      type="button"
                      onClick={randomizeTreat}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AA48] hover:text-[#FAF3E3] cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      Surprise Me
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {builderCategories.map((cat) => {
                      const active = cat.id === selectedCatId;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCatId(cat.id);
                            setSelectedProdId('');
                            setVariantIdx(0);
                            if (cat.slug === 'ice-creams') setAddIceCream(false);
                          }}
                          className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#D4AA48] text-[#0B0907] border-[#D4AA48] font-semibold'
                              : 'bg-[#0B0907] text-[#E5D7BF] border-[#FAF3E3]/12 hover:border-[#D4AA48]/50'
                          }`}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#F2CF6E] mb-3">
                      02. Choose Flavour
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                      {catProducts.map((item) => {
                        const active = item.id === activeProduct?.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSelectedProdId(item.id);
                              setVariantIdx(0);
                            }}
                            className={`px-3.5 py-2.5 text-left rounded-sm border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#211910] border-[#F2CF6E] text-[#FAF3E3]'
                                : 'bg-[#0B0907] border-[#FAF3E3]/10 text-[#B6A893] hover:text-[#FAF3E3] hover:border-[#D4AA48]/35'
                            }`}
                          >
                            <span className="text-xs font-medium truncate">{item.name}</span>
                            <span className="font-mono tabular-nums text-[11px] text-[#F2CF6E] shrink-0">
                              {formatPrice(item.basePrice)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activeProduct && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#FAF3E3]/8">
                      <div>
                        <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#F2CF6E] mb-2.5">
                          03. Portion Size
                        </p>
                        <div className="flex gap-2">
                          {activeProduct.variants.map((v, idx) => (
                            <button
                              key={v.label}
                              type="button"
                              onClick={() => setVariantIdx(idx)}
                              className={`flex-1 py-2 px-3 text-xs rounded-sm border transition-colors cursor-pointer ${
                                idx === safeVariantIdx
                                  ? 'bg-[#D4AA48] text-[#0B0907] border-[#D4AA48] font-semibold'
                                  : 'bg-[#0B0907] text-[#E5D7BF] border-[#FAF3E3]/15'
                              }`}
                            >
                              {v.label} · {formatPrice(v.price)}
                            </button>
                          ))}
                        </div>
                      </div>

                      {!baseIsIceCream && (
                        <div>
                          <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#F2CF6E] mb-2.5">
                            04. Classic Upgrade
                          </p>
                          <label className="flex items-center gap-3 h-[38px] px-3.5 bg-[#0B0907] border border-[#FAF3E3]/15 rounded-sm cursor-pointer">
                            <input
                              type="checkbox"
                              checked={addIceCream}
                              onChange={(e) => setAddIceCream(e.target.checked)}
                              className="accent-[#D4AA48] w-4 h-4"
                            />
                            <span className="text-xs text-[#FAF3E3]">
                              {planner.scoopAddonLabel} (+{formatPrice(scoopPrice)})
                            </span>
                          </label>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Live Summary Card */}
                <div className="lg:col-span-5 bg-[#1C1611] border border-[#D4AA48]/30 rounded-sm overflow-hidden flex flex-col">
                  <div className="aspect-[16/10] bg-[#0B0907] relative overflow-hidden">
                    <SafeImage
                      src={
                        activeProduct?.images[0] ||
                        builderCategories.find((c) => c.id === selectedCatId)?.image
                      }
                      alt={activeProduct?.name ?? 'Your custom treat'}
                      fallbackTitle={activeProduct?.name}
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1611] via-transparent to-transparent"
                    />
                    {builderHasLiveDiscount && (
                      <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] uppercase text-[#0B0907] gold-ribbon-bg rounded-sm">
                        <Tag className="w-3 h-3" />
                        {planner.builderDiscountType === 'percentage'
                          ? `${planner.builderDiscountValue}% Off`
                          : `${formatPrice(planner.builderDiscountValue)} Off`}
                      </div>
                    )}
                  </div>

                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-[#F2CF6E]">Your Custom Selection</p>
                      <h3 className="mt-1 font-script text-3xl gold-gradient-text pr-1 leading-snug">
                        {activeProduct?.name ?? 'Choose a treat'}
                      </h3>
                      <p className="mt-2 text-xs text-[#B6A893] leading-relaxed">
                        {activeProduct?.description}
                      </p>

                      <div className="mt-5 pt-4 border-t border-[#FAF3E3]/10 space-y-2 text-xs">
                        <div className="flex justify-between text-[#E5D7BF]">
                          <span>{activeVariant?.label ?? 'Standard'} portion</span>
                          <span className="font-mono tabular-nums">
                            {formatPrice(activeVariant?.price ?? 0)}
                          </span>
                        </div>
                        {addonPrice > 0 && (
                          <div className="flex justify-between text-[#E5D7BF]">
                            <span>{planner.scoopAddonLabel}</span>
                            <span className="font-mono tabular-nums">
                              +{formatPrice(addonPrice)}
                            </span>
                          </div>
                        )}
                        {builderDiscountAmount > 0 && (
                          <div className="flex justify-between text-[#86EFAC] font-semibold">
                            <span>{planner.builderDiscountLabel || 'Offer Discount'}</span>
                            <span className="font-mono tabular-nums">
                              -{formatPrice(builderDiscountAmount)}
                            </span>
                          </div>
                        )}
                        <div className="pt-2 border-t border-[#D4AA48]/25 flex justify-between items-baseline">
                          <span className="font-bold text-[#FAF3E3]">In-Store Total</span>
                          <div className="text-right">
                            {builderDiscountAmount > 0 && (
                              <span className="mr-2 font-mono tabular-nums text-xs line-through text-[#B6A893]">
                                {formatPrice(builderSubtotal)}
                              </span>
                            )}
                            <span className="font-mono tabular-nums text-2xl font-medium text-[#F2CF6E]">
                              {formatPrice(builderTotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <a
                        href={buildTreatWaHref}
                        target={buildTreatWaHref.startsWith('http') ? '_blank' : undefined}
                        rel={buildTreatWaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold text-[#0B0907] gold-ribbon-bg hover:brightness-110 rounded-sm whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Ask on WhatsApp
                      </a>
                      {activeProduct && (
                        <button
                          type="button"
                          onClick={() => onSelectProduct(activeProduct)}
                          className="px-4 py-3 text-xs font-semibold text-[#FAF3E3] border border-[#D4AA48]/40 hover:border-[#F2CF6E] rounded-sm cursor-pointer whitespace-nowrap"
                        >
                          Details
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: Mood Flavour Finder */}
            {activeTab === 'mood' && (
              <motion.div
                key="mood"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {MOODS.map((mood) => {
                    const active = mood.id === selectedMoodId;
                    return (
                      <button
                        key={mood.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedMoodId(mood.id);
                          setShuffleSeed(0);
                        }}
                        className={`p-4 text-left rounded-sm border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#21180F] border-[#F2CF6E]'
                            : 'bg-[#14100C] border-[#FAF3E3]/10 hover:border-[#D4AA48]/45'
                        }`}
                      >
                        <p className={`text-sm font-bold ${active ? 'text-[#F2CF6E]' : 'text-[#FAF3E3]'}`}>
                          {mood.title}
                        </p>
                        <p className="mt-1 text-xs text-[#B6A893] leading-snug">{mood.subtitle}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs text-[#B6A893]">
                    Handpicked matches from our live menu
                  </p>
                  <button
                    type="button"
                    onClick={() => setShuffleSeed((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#F2CF6E] border border-[#D4AA48]/40 hover:border-[#F2CF6E] rounded-sm cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Show Another Trio
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {moodPicks.map((item) => (
                    <button
                      key={`${selectedMoodId}-${shuffleSeed}-${item.id}`}
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="group text-left bg-[#14100C] border border-[#D4AA48]/20 hover:border-[#F2CF6E]/60 rounded-sm overflow-hidden flex flex-col transition-all hover:-translate-y-0.5 cursor-pointer"
                    >
                      <div className="aspect-[4/3] bg-[#0B0907] overflow-hidden">
                        <SafeImage
                          src={
                            item.images[0] ||
                            categories.find((c) => c.id === item.categoryId)?.image
                          }
                          alt={item.name}
                          fallbackTitle={item.name}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <p className="text-xs text-[#D4AA48]">
                            {categoryNameById.get(item.categoryId) ?? 'Dessert'}
                          </p>
                          <h3 className="mt-1 text-lg font-bold text-[#FAF3E3] group-hover:text-[#F2CF6E] transition-colors">
                            {item.name}
                          </h3>
                          <p className="mt-1.5 text-xs text-[#B6A893] line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                        <p className="font-mono tabular-nums text-sm text-[#F2CF6E] pt-3 border-t border-[#FAF3E3]/8">
                          {formatProductPrice(item)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB 3: Party & Bulk Order Planner */}
            {activeTab === 'party' && (
              <motion.div
                key="party"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
              >
                <div className="lg:col-span-7 bg-[#14100C] border border-[#D4AA48]/20 rounded-sm p-6 sm:p-8 space-y-7">
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <label
                        htmlFor="guest-slider"
                        className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase text-[#F2CF6E]"
                      >
                        <Users className="w-4 h-4" />
                        Number of Guests
                      </label>
                      <span className="font-mono tabular-nums text-2xl text-[#FAF3E3]">
                        {clampedGuests}
                      </span>
                    </div>
                    <input
                      id="guest-slider"
                      type="range"
                      min={minGuests}
                      max={maxGuests}
                      step={5}
                      value={clampedGuests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full accent-[#D4AA48] cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-[#B6A893] font-mono tabular-nums">
                      <span>{minGuests} guests</span>
                      <span>{Math.round((minGuests + maxGuests) / 2)} guests</span>
                      <span>{maxGuests} guests</span>
                    </div>
                  </div>

                  {/* Live Bulk Discount Tiers */}
                  {partyHasLiveDiscounts && (
                    <div className="space-y-2.5">
                      <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#F2CF6E]">
                        Bulk Order Discounts
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {sortedTiers.map((tier) => {
                          const unlocked = clampedGuests >= tier.minGuests;
                          const isCurrent = activeTier?.id === tier.id;
                          return (
                            <button
                              key={tier.id}
                              type="button"
                              onClick={() => setGuests(Math.min(maxGuests, tier.minGuests))}
                              className={`p-3 text-left rounded-sm border transition-all cursor-pointer ${
                                isCurrent
                                  ? 'bg-[#211910] border-[#F2CF6E]'
                                  : unlocked
                                  ? 'bg-[#17130E] border-[#D4AA48]/45'
                                  : 'bg-[#0B0907] border-[#FAF3E3]/10 hover:border-[#D4AA48]/40'
                              }`}
                            >
                              <p className="text-[11px] text-[#B6A893] font-mono tabular-nums">
                                {tier.minGuests}+ guests
                              </p>
                              <p
                                className={`mt-0.5 text-sm font-bold ${
                                  unlocked ? 'text-[#F2CF6E]' : 'text-[#FAF3E3]'
                                }`}
                              >
                                {tier.discountType === 'percentage'
                                  ? `${tier.discountValue}% Off`
                                  : `${formatPrice(tier.discountValue)} Off`}
                              </p>
                              <p className="text-[11px] text-[#B6A893] mt-0.5">{tier.label}</p>
                            </button>
                          );
                        })}
                      </div>
                      {nextTier && (
                        <p className="text-xs text-[#D4AA48]">
                          Add {nextTier.minGuests - clampedGuests} more guest
                          {nextTier.minGuests - clampedGuests === 1 ? '' : 's'} to unlock{' '}
                          <span className="font-semibold text-[#F2CF6E]">
                            {nextTier.discountType === 'percentage'
                              ? `${nextTier.discountValue}% off`
                              : `${formatPrice(nextTier.discountValue)} off`}
                          </span>{' '}
                          ({nextTier.label}).
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#F2CF6E] mb-3">
                      Select Desserts Per Guest
                    </p>
                    <div className="divide-y divide-[#FAF3E3]/8 border border-[#FAF3E3]/10 rounded-sm bg-[#0B0907]">
                      {partyOptions.map((opt) => {
                        const checked = Boolean(partySelectedIds[opt.id]);
                        return (
                          <label
                            key={opt.id}
                            className="px-4 py-3.5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#14100C] transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setPartySelectedIds((prev) => ({
                                    ...prev,
                                    [opt.id]: e.target.checked,
                                  }))
                                }
                                className="w-4 h-4 accent-[#D4AA48]"
                              />
                              <span className="text-sm text-[#FAF3E3]">{opt.label}</span>
                            </div>
                            <span className="font-mono tabular-nums text-xs text-[#F2CF6E] shrink-0">
                              {formatPrice(opt.resolvedPrice)} / guest
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#1C1611] border border-[#D4AA48]/30 rounded-sm p-7 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#F4C94C]">
                        Party &amp; Bulk Estimate
                      </p>
                      {activeTier && (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0B0907] gold-ribbon-bg rounded-sm">
                          {activeTier.discountType === 'percentage'
                            ? `${activeTier.discountValue}% Off Applied`
                            : `${formatPrice(activeTier.discountValue)} Off`}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-script text-3xl gold-gradient-text pr-1">
                      {planner.partyHeading || 'Celebrations Made Sweet'}
                    </h3>
                    <p className="mt-2 text-xs text-[#B6A893] leading-relaxed">
                      {planner.partyDescription ||
                        'Ideal for birthdays, office gatherings, gifting, and events. Based on standard single-unit in-store prices — ask us on WhatsApp for bulk availability.'}
                    </p>

                    <div className="mt-6 pt-5 border-t border-[#FAF3E3]/10 space-y-2.5 text-sm">
                      {chosenParty.length === 0 ? (
                        <p className="text-xs text-[#B6A893]">
                          Select at least one dessert option.
                        </p>
                      ) : (
                        chosenParty.map((opt) => (
                          <div
                            key={opt.id}
                            className="flex justify-between gap-4 text-xs text-[#E5D7BF]"
                          >
                            <span>
                              {clampedGuests} × {opt.label}
                            </span>
                            <span className="font-mono tabular-nums shrink-0">
                              {formatPrice(opt.resolvedPrice * clampedGuests)}
                            </span>
                          </div>
                        ))
                      )}

                      {partyDiscountAmount > 0 && activeTier && (
                        <>
                          <div className="pt-2 border-t border-[#FAF3E3]/10 flex justify-between text-xs text-[#B6A893]">
                            <span>Subtotal</span>
                            <span className="font-mono tabular-nums">
                              {formatPrice(partySubtotal)}
                            </span>
                          </div>
                          <div className="flex justify-between text-xs font-semibold text-[#86EFAC]">
                            <span>
                              {activeTier.label} (
                              {activeTier.discountType === 'percentage'
                                ? `${activeTier.discountValue}% off`
                                : `${formatPrice(activeTier.discountValue)} off`}
                              )
                            </span>
                            <span className="font-mono tabular-nums">
                              -{formatPrice(partyDiscountAmount)}
                            </span>
                          </div>
                        </>
                      )}

                      <div className="pt-3 border-t border-[#D4AA48]/30 flex justify-between items-baseline">
                        <span className="text-xs font-bold uppercase tracking-wide text-[#FAF3E3]">
                          Estimated Total
                        </span>
                        <div className="text-right">
                          {partyDiscountAmount > 0 && (
                            <span className="mr-2 font-mono tabular-nums text-xs line-through text-[#B6A893]">
                              {formatPrice(partySubtotal)}
                            </span>
                          )}
                          <span className="font-mono tabular-nums text-3xl font-medium text-[#F2CF6E]">
                            {formatPrice(partyEstimate)}
                          </span>
                        </div>
                      </div>

                      {planner.bulkDiscountEnabled && planner.bulkDiscountNote && (
                        <p className="pt-1 text-[11px] text-[#B6A893]">
                          {planner.bulkDiscountNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <a
                    href={chosenParty.length > 0 ? partyWaHref : '#visit'}
                    target={
                      chosenParty.length > 0 && partyWaHref.startsWith('http') ? '_blank' : undefined
                    }
                    rel={
                      chosenParty.length > 0 && partyWaHref.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className={`mt-7 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-bold text-[#0B0907] gold-ribbon-bg rounded-sm transition-all ${
                      chosenParty.length === 0
                        ? 'opacity-50 pointer-events-none'
                        : 'hover:brightness-110'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send Estimate on WhatsApp
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
