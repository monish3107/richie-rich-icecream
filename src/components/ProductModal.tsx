import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Category, Offer, PlannerConfig, Product } from '../types';
import { formatPrice } from '../lib/format';
import { SafeImage } from './SafeImage';

interface ProductModalProps {
  product: Product | null;
  categories: Category[];
  allProducts: Product[];
  activeOffers: Offer[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  planner: PlannerConfig;
}

export function ProductModal({
  product,
  categories,
  allProducts,
  activeOffers,
  onClose,
  onSelectProduct,
  planner,
}: ProductModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const isOpen = product !== null;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  // Picking a related item should show it from the top.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [product?.id]);

  if (!product) return null;

  const category = categories.find((c) => c.id === product.categoryId);
  const matchingOffers = activeOffers.filter(
    (o) =>
      o.applicableProducts.includes(product.id) ||
      o.applicableCategories.includes(product.categoryId)
  );
  const related = allProducts
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id && p.isAvailable)
    .slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#181715] border border-[#C9A45C]/30 rounded-sm shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-9 h-9 rounded-sm bg-[#101010]/85 text-[#F6F0E5] hover:text-[#E5C98A] border border-[#F6F0E5]/15 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {product.images[0] && (
          <div className="relative aspect-[16/10] w-full bg-[#101010] overflow-hidden">
            <SafeImage
              src={product.images[0]}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181715] via-transparent to-transparent"
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <p className="text-xs text-[#C9A45C] tracking-wide">
            {category?.name ?? 'Richie Rich'}
            {product.tags.length > 0 && ` · ${product.tags.join(' · ')}`}
          </p>

          <h2
            id="product-modal-title"
            className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F6F0E5]"
          >
            {product.name}
          </h2>

          <p className="mt-3 text-sm sm:text-[15px] text-[#A5A19A] leading-relaxed">
            {product.description || 'Prepared fresh to order at Richie Rich, Tagore Nagar.'}
          </p>

          {/* Pricing Variants */}
          <div className="mt-6 pt-5 border-t border-[#F6F0E5]/10">
            <p className="text-xs text-[#A5A19A] mb-3">Available Portions &amp; In-Store Pricing</p>
            <div className="divide-y divide-[#F6F0E5]/8 border border-[#F6F0E5]/10 rounded-sm bg-[#141311]">
              {product.variants.map((variant) => (
                <div
                  key={variant.label}
                  className="px-4 py-3 flex items-center justify-between text-sm"
                >
                  <span className="text-[#F6F0E5]">{variant.label}</span>
                  <span className="font-mono tabular-nums text-[#E5C98A]">
                    {formatPrice(variant.price)}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-[#A5A19A]">
              {product.isAvailable
                ? `Available for takeaway at G47, Tagore Nagar.${
                    category?.slug === 'ice-creams'
                      ? ''
                      : ` Adding ice cream costs ${formatPrice(planner.scoopAddonPrice)} extra.`
                  }`
                : 'Currently unavailable at the counter.'}
            </p>
          </div>

          {/* Active Offer Callout */}
          {matchingOffers.length > 0 && (
            <div className="mt-6 p-4 bg-[#1F1B14] border border-[#F2C94C]/30 rounded-sm">
              <p className="text-xs font-medium text-[#F2C94C]">Active Offer</p>
              <p className="mt-1 font-display text-xl text-[#F6F0E5]">
                {matchingOffers[0].title}
              </p>
              {matchingOffers[0].description && (
                <p className="mt-1 text-xs text-[#A5A19A]">{matchingOffers[0].description}</p>
              )}
            </div>
          )}

          {/* Related Items */}
          {related.length > 0 && (
            <div className="mt-7 pt-5 border-t border-[#F6F0E5]/10">
              <p className="text-xs text-[#A5A19A] mb-3">More from {category?.name}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {related.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="p-3 text-left bg-[#141311] border border-[#F6F0E5]/8 hover:border-[#C9A45C]/40 rounded-sm transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-medium text-[#F6F0E5] truncate">{item.name}</p>
                    <p className="mt-1 font-mono tabular-nums text-xs text-[#E5C98A]">
                      {formatPrice(item.basePrice)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
