import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Category, Offer, Product, SiteConfig } from '../types';
import { formatProductPrice, formatVariantSummary } from '../lib/format';
import { SafeImage } from './SafeImage';

interface MenuSectionProps {
  categories: Category[];
  products: Product[];
  activeOffers: Offer[];
  config: SiteConfig;
  selectedCategoryId: string;
  onChangeCategory: (categoryId: string) => void;
  onSelectProduct: (product: Product) => void;
}

export function MenuSection({
  categories,
  products,
  activeOffers,
  config,
  selectedCategoryId,
  onChangeCategory,
  onSelectProduct,
}: MenuSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBestsellers, setOnlyBestsellers] = useState(false);

  const hasOffer = (product: Product) =>
    activeOffers.some(
      (o) =>
        o.applicableProducts.includes(product.id) ||
        o.applicableCategories.includes(product.categoryId)
    );

  const isSearching = searchQuery.trim().length > 0;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (!isSearching && selectedCategoryId !== 'all' && p.categoryId !== selectedCategoryId) {
        return false;
      }
      if (
        onlyBestsellers &&
        !p.tags.includes('Bestseller') &&
        !p.isFeatured &&
        !p.tags.includes("Chef's Pick")
      ) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [products, selectedCategoryId, searchQuery, isSearching, onlyBestsellers]);

  const groupedByCategory = useMemo(() => {
    const groups: { category: Category; items: Product[] }[] = [];
    for (const cat of categories) {
      if (!isSearching && selectedCategoryId !== 'all' && cat.id !== selectedCategoryId) continue;
      const items = filteredProducts.filter((p) => p.categoryId === cat.id);
      if (items.length > 0) {
        groups.push({ category: cat, items });
      }
    }
    return groups;
  }, [categories, filteredProducts, selectedCategoryId, isSearching]);

  return (
    <section id="menu" className="py-16 sm:py-24 bg-[#14100C] border-t border-[#D4AA48]/18">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#FAF3E3]/10">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#F2CF6E] font-bold">
              {config.menuEyebrow || 'Ice Cream & Desserts'}
            </p>
            <h2
              className="mt-2 font-script text-3xl sm:text-4xl lg:text-[46px] leading-tight gold-gradient-text pr-2"
              style={{ textWrap: 'balance' }}
            >
              {config.menuHeading || 'Our Menu'}
            </h2>
            {config.menuNote && (
              <p className="mt-2 text-sm text-[#F2CF6E]/90">{config.menuNote}</p>
            )}
          </div>

          {/* Search & Bestseller Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-[#A5A19A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search flavours, brownies, falooda..."
                aria-label="Search menu items"
                className="w-full h-11 pl-10 pr-9 bg-[#101010] border border-[#F6F0E5]/12 focus:border-[#C9A45C] rounded-sm text-sm text-[#F6F0E5] placeholder:text-[#A5A19A]/70 focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#A5A19A] hover:text-[#F6F0E5] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOnlyBestsellers((prev) => !prev)}
              aria-pressed={onlyBestsellers}
              className={`h-11 px-4 text-xs font-semibold tracking-wide rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyBestsellers
                  ? 'bg-[#C9A45C] text-[#101010] border-[#C9A45C]'
                  : 'bg-[#101010] text-[#F6F0E5] border-[#F6F0E5]/12 hover:border-[#C9A45C]/50'
              }`}
            >
              {config.menuBestsellerLabel || 'Bestsellers Only'}
            </button>
          </div>
        </div>

        {/* Category Filter Bar (Interactive Buttons) */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isSearching && selectedCategoryId === 'all'}
            onClick={() => {
              setSearchQuery('');
              onChangeCategory('all');
            }}
            className={`px-4 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              !isSearching && selectedCategoryId === 'all'
                ? 'bg-[#C9A45C] text-[#101010] border-[#C9A45C]'
                : 'bg-transparent text-[#A5A19A] border-[#F6F0E5]/10 hover:text-[#F6F0E5] hover:border-[#C9A45C]/40'
            }`}
          >
            All ({products.length})
          </button>

          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            if (count === 0) return null;
            const active = !isSearching && selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSearchQuery('');
                  onChangeCategory(cat.id);
                }}
                className={`px-4 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C9A45C] text-[#101010] border-[#C9A45C]'
                    : 'bg-transparent text-[#A5A19A] border-[#F6F0E5]/10 hover:text-[#F6F0E5] hover:border-[#C9A45C]/40'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {isSearching && (
          <p className="mt-3 text-xs text-[#D4AA48]">
            Showing matches across all categories ({filteredProducts.length})
          </p>
        )}

        {/* Grouped Menu Ledger */}
        {groupedByCategory.length === 0 ? (
          <div className="py-20 text-center border border-[#F6F0E5]/8 rounded-sm mt-8 bg-[#141311]">
            <p className="font-display text-2xl text-[#F6F0E5]">No matching items found</p>
            <p className="mt-2 text-sm text-[#A5A19A]">
              Try a different flavour keyword or reset your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setOnlyBestsellers(false);
                onChangeCategory('all');
              }}
              className="mt-5 px-5 py-2.5 text-xs font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-14">
            {groupedByCategory.map(({ category, items }) => (
              <div key={category.id} id={`menu-${category.slug}`} className="scroll-mt-24">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-[#D4AA48]/30">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-wide uppercase text-[#F2CF6E]">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="mt-1 text-sm text-[#B6A893] max-w-[65ch]">
                        {category.description}
                      </p>
                    )}
                  </div>
                  {items.some((i) => i.variants.length > 1) && (
                    <span className="text-xs text-[#D4AA48] whitespace-nowrap">
                      Regular / Large pricing shown
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
                  {items.map((product) => {
                    const offerLinked = hasOffer(product);
                    const variantSummary = formatVariantSummary(product);
                    const thumb = product.images[0];

                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="group w-full text-left py-4 border-b border-[#F6F0E5]/8 hover:border-[#C9A45C]/35 flex items-start justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          {thumb && (
                            <div className="w-16 h-16 rounded-sm overflow-hidden bg-[#101010] border border-[#F6F0E5]/10 shrink-0">
                              <SafeImage
                                src={thumb}
                                alt={product.name}
                                fallbackTitle={product.name}
                                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span
                                className={`text-[15px] sm:text-base font-medium transition-colors ${
                                  product.isAvailable
                                    ? 'text-[#F6F0E5] group-hover:text-[#E5C98A]'
                                    : 'text-[#A5A19A] line-through'
                                }`}
                              >
                                {product.name}
                              </span>
                              {!product.isAvailable && (
                                <span className="text-[11px] text-[#A5A19A]">Unavailable</span>
                              )}
                              {product.isAvailable && offerLinked && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F4C94C]">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#F4C94C] inline-block" />
                                  Live Offer
                                </span>
                              )}
                              {product.isAvailable && !offerLinked && product.tags.includes('Bestseller') && (
                                <span className="text-[11px] text-[#C9A45C]">Bestseller</span>
                              )}
                            </div>
                            {product.description && (
                              <p className="mt-1 text-xs sm:text-[13px] text-[#A5A19A] leading-relaxed line-clamp-2">
                                {product.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-mono tabular-nums text-[15px] text-[#E5C98A] whitespace-nowrap">
                            {formatProductPrice(product)}
                          </p>
                          {variantSummary && (
                            <p className="mt-0.5 text-[11px] text-[#A5A19A] whitespace-nowrap">
                              {variantSummary}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
