import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Banner, Offer, Product, SiteConfig } from '../types';
import { formatPrice, safeHref } from '../lib/format';
import { SafeImage } from './SafeImage';

interface OffersSectionProps {
  offers: Offer[];
  banners: Banner[];
  config: SiteConfig;
  products: Product[];
  onSelectCategoryFromLink: (href: string) => void;
}

export function OffersSection({
  offers,
  banners,
  config,
  products,
  onSelectCategoryFromLink,
}: OffersSectionProps) {
  if (offers.length === 0 && banners.length === 0) return null;

  const handleCta = (href: string) => {
    const safe = safeHref(href);
    if (safe.startsWith('#menu-')) {
      onSelectCategoryFromLink(safe);
      return;
    }
    if (safe.startsWith('#')) {
      document.querySelector(safe)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    window.open(safe, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="offers" className="py-16 sm:py-24 bg-[#0B0907]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 pb-6 border-b border-[#D4AA48]/18">
          <div>
            <p className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase font-bold text-[#F2CF6E]">
              {config.offersEyebrow || 'Featured Campaigns'}
              {offers.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase text-[#0B0907] gold-ribbon-bg rounded-sm">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0B0907] opacity-60" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#0B0907]" />
                  </span>
                  {offers.length} Live
                </span>
              )}
            </p>
            <h2
              className="mt-2 font-script text-3xl sm:text-4xl lg:text-[46px] gold-gradient-text leading-tight pr-2"
              style={{ textWrap: 'balance' }}
            >
              {config.offersHeading || 'Signature Specials'}
            </h2>
          </div>
          {config.offersNote && (
            <p className="text-xs text-[#B6A893]">{config.offersNote}</p>
          )}
        </div>

        {/* Rich editorial spotlight cards rendering actual poster CONTENT over processed studio photos */}
        <div className="space-y-8">
          {offers.map((offer, idx) => {
            const reversed = idx % 2 === 1;
            const isStrawberry = offer.slug === 'strawberry-classics';
            const isColdCoco = offer.slug === 'cold-coco-starting-70';
            const isTiramisu = offer.slug === 'tiramisu-feature';

            // Prices on the cards come from the live menu so they never go stale.
            const linked = products.filter(
              (p) => p.isAvailable && offer.applicableProducts.includes(p.id)
            );
            const tubs = products.filter(
              (p) => p.isAvailable && offer.applicableCategories.includes(p.categoryId)
            );
            const lowest = (i: number) =>
              Math.min(...tubs.map((p) => (p.variants[i] ?? p.variants[0]).price));

            return (
              <motion.article
                key={offer.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 bg-[#14100C] border border-[#D4AA48]/22 rounded-sm overflow-hidden items-stretch"
              >
                <div
                  className={`lg:col-span-6 relative aspect-[4/3] lg:aspect-auto lg:min-h-[380px] bg-[#0B0907] overflow-hidden ${
                    reversed ? 'lg:order-2' : ''
                  }`}
                >
                  <SafeImage
                    src={offer.desktopBanner || offer.mobileBanner}
                    alt={offer.title}
                    fallbackTitle={offer.title}
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 ${
                      reversed
                        ? 'bg-gradient-to-l from-[#14100C]/65 via-transparent to-transparent'
                        : 'bg-gradient-to-r from-transparent via-transparent to-[#14100C]/65'
                    }`}
                  />
                </div>

                <div
                  className={`lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center ${
                    reversed ? 'lg:order-1' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase text-[#0B0907] gold-ribbon-bg rounded-sm">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0B0907] opacity-60" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#0B0907]" />
                      </span>
                      {offer.recurrence.enabled ? 'Live Today' : 'Live'}
                    </span>
                    <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#F4C94C]">
                      {offer.discountValue || 'In-Store Feature'}
                      {offer.recurrence.enabled && (
                        <span className="text-[#B6A893]"> · Weekly Offer</span>
                      )}
                    </p>
                  </div>

                  <h3 className="mt-2 font-script text-3xl sm:text-4xl lg:text-[42px] gold-gradient-text leading-tight pr-2">
                    {offer.title}
                  </h3>

                  <p className="mt-4 text-sm sm:text-[15px] text-[#E5D7BF] leading-relaxed max-w-[50ch]">
                    {offer.description}
                  </p>

                  {/* Actual Cold Coco Standee Content */}
                  {isColdCoco && (
                    <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 pt-5 border-t border-[#FAF3E3]/10 text-xs">
                      <div>
                        <p className="font-bold text-[#F2CF6E]">Premium Cocoa</p>
                        <p className="text-[#B6A893] mt-0.5">Rich, smooth, indulgent</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#F2CF6E]">Finest Ingredients</p>
                        <p className="text-[#B6A893] mt-0.5">Pure real chocolate</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#F2CF6E]">Chilled to Perfection</p>
                        <p className="text-[#B6A893] mt-0.5">Shake, sip, enjoy</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#F2CF6E]">No Artificial Colours</p>
                        <p className="text-[#B6A893] mt-0.5">Zero added preservatives</p>
                      </div>
                    </div>
                  )}

                  {/* Actual Strawberry Classics Poster Content */}
                  {isStrawberry && (
                    <div className="mt-6 pt-5 border-t border-[#FAF3E3]/10 divide-y divide-[#FAF3E3]/8 text-sm">
                      {linked.map((item) => (
                        <div key={item.id} className="py-2 flex items-center justify-between gap-4">
                          <span className="text-[#FAF3E3]">{item.name}</span>
                          <span className="font-mono tabular-nums text-[#F2CF6E]">
                            {formatPrice(item.basePrice)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Actual Tiramisu Poster Content */}
                  {isTiramisu && tubs.length > 0 && (
                    <div className="mt-6 pt-5 border-t border-[#FAF3E3]/10 grid grid-cols-3 gap-4 text-xs">
                      <div>
                        <p className="font-bold text-[#F2CF6E]">100% Veg</p>
                        <p className="text-[#B6A893] mt-0.5">Eggless layered tubs</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#F2CF6E]">{tubs.length} Flavours</p>
                        <p className="text-[#B6A893] mt-0.5">Classic to Biscoff</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#F2CF6E]">Regular / Large</p>
                        <p className="text-[#B6A893] mt-0.5">From {formatPrice(lowest(0))} / {formatPrice(lowest(1))}</p>
                      </div>
                    </div>
                  )}

                  {offer.terms && (
                    <p className="mt-5 text-xs text-[#B6A893]">{offer.terms}</p>
                  )}

                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => handleCta(offer.ctaLink)}
                      className="group inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-[#0B0907] gold-ribbon-bg hover:brightness-110 rounded-sm transition-all cursor-pointer"
                    >
                      {offer.ctaText || 'Explore Menu'}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Party & Bulk Orders Banner */}
        {banners.length > 0 && (
          <div className="mt-8 space-y-5">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-7 sm:px-9 py-7 bg-gradient-to-r from-[#21170E] via-[#18120C] to-[#14100C] border border-[#D4AA48]/30 rounded-sm"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase text-[#0B0907] gold-ribbon-bg rounded-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0B0907]" />
                      Active
                    </span>
                    <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#F4C94C]">
                      Celebrations &amp; Events
                    </p>
                  </div>
                  <h3 className="mt-2 font-script text-2xl sm:text-3xl gold-gradient-text pr-2">
                    {banner.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#D5C7B1] leading-relaxed">
                    {banner.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCta(banner.ctaLink)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-bold text-[#0B0907] gold-ribbon-bg hover:brightness-110 rounded-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {banner.ctaText}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
