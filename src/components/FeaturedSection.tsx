import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Category, Offer, Product, SiteConfig } from '../types';
import { formatProductPrice, formatVariantSummary } from '../lib/format';
import { SafeImage } from './SafeImage';

interface FeaturedSectionProps {
  products: Product[];
  categories: Category[];
  activeOffers: Offer[];
  config: SiteConfig;
  onSelectProduct: (product: Product) => void;
}

export function FeaturedSection({
  products,
  categories,
  activeOffers,
  config,
  onSelectProduct,
}: FeaturedSectionProps) {
  const limit = Math.max(1, Math.min(config.featuredLimit || 6, 18));
  const featured = products.filter((p) => p.isFeatured && p.isAvailable).slice(0, limit);
  if (featured.length === 0) return null;

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const hasOffer = (product: Product) =>
    activeOffers.some(
      (o) =>
        o.applicableProducts.includes(product.id) ||
        o.applicableCategories.includes(product.categoryId)
    );

  return (
    <section className="py-16 sm:py-24 bg-[#14100C] border-y border-[#D4AA48]/16">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#FAF3E3]/10">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#F2CF6E]">
              {config.featuredEyebrow || 'Thanda · Meetha · Yaadgar'}
            </p>
            <h2
              className="mt-2 font-script text-3xl sm:text-4xl lg:text-[44px] leading-tight gold-gradient-text pr-2"
              style={{ textWrap: 'balance' }}
            >
              {config.featuredHeading || 'Signature Creations'}
            </h2>
          </div>
          <a
            href="#menu"
            className="text-sm font-semibold text-[#F2CF6E] hover:text-[#FAF3E3] transition-colors whitespace-nowrap"
          >
            Full menu ({products.length} items)
          </a>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
          {featured.map((product, idx) => {
            const categoryLabel = categoryNameById.get(product.categoryId) ?? 'Dessert';
            const variantSummary = formatVariantSummary(product);
            const offerLinked = hasOffer(product);
            const primaryImage = product.images[0];

            return (
              <motion.button
                key={product.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min(idx * 0.06, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => onSelectProduct(product)}
                className="group text-left flex flex-col bg-[#1C1611] border border-[#D4AA48]/14 hover:border-[#F2CF6E]/55 rounded-sm overflow-hidden transition-all duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AA48]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B0907]">
                  <SafeImage
                    src={primaryImage}
                    alt={product.name}
                    fallbackTitle={product.name}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1611]/75 via-transparent to-transparent"
                  />
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#B6A893] tracking-wide">
                      <span>{categoryLabel}</span>
                      {offerLinked && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="inline-flex items-center gap-1 text-[#F4C94C] font-semibold">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#F4C94C] inline-block" />
                            Live Offer
                          </span>
                        </>
                      )}
                      {!offerLinked && product.tags[0] && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-[#F2CF6E]">{product.tags[0]}</span>
                        </>
                      )}
                    </p>
                    <h3 className="mt-1.5 text-xl font-bold text-[#FAF3E3] group-hover:text-[#F2CF6E] transition-colors leading-snug">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#B6A893] leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#FAF3E3]/8 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-mono tabular-nums text-[15px] font-medium text-[#F2CF6E]">
                        {formatProductPrice(product)}
                      </span>
                      {variantSummary && (
                        <span className="ml-2 text-xs text-[#B6A893]">{variantSummary}</span>
                      )}
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#B6A893] group-hover:text-[#F2CF6E] transition-colors shrink-0" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
