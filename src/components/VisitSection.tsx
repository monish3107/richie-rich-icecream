import { ArrowUpRight, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteConfig } from '../types';
import { safeHref, STUDIO_IMAGES } from '../lib/format';
import { SafeImage } from './SafeImage';
import { RichieRichCrest } from './RichieRichCrest';

interface VisitSectionProps {
  config: SiteConfig;
}

export function VisitSection({ config }: VisitSectionProps) {
  const cleanWa = config.whatsappNumber.replace(/\D/g, '');
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        'Hi Richie Rich, I have a question about your menu or party orders.'
      )}`
    : '';

  return (
    <section id="visit" className="py-16 sm:py-24 bg-[#0B0907] border-t border-[#D4AA48]/18">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-3.5 mb-3">
              <RichieRichCrest size={48} className="shrink-0" />
              <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#F2CF6E]">
                {config.visitEyebrow || 'Takeaway Outlet'}
              </p>
            </div>
            <h2
              className="mt-1 font-script text-3xl sm:text-4xl lg:text-[44px] leading-tight gold-gradient-text pr-2"
              style={{ textWrap: 'balance' }}
            >
              {config.visitHeading || `Visit ${config.brandName}`}
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] text-[#B6A893] leading-relaxed max-w-[48ch]">
              {config.visitDescription ||
                'Drop by for freshly scooped ice cream, chilled Cold Coco, layered Tiramisu, and takeaway dessert tubs. We welcome party, office, gifting, and bulk orders.'}
            </p>

            <div className="mt-8 divide-y divide-[#FAF3E3]/10 border-t border-b border-[#FAF3E3]/10">
              {config.businessAddress && (
                <div className="py-4 flex items-start gap-4">
                  <MapPin className="w-4 h-4 text-[#F2CF6E] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#B6A893]">Address</p>
                    <p className="mt-0.5 text-sm sm:text-[15px] text-[#FAF3E3]">
                      {config.businessAddress}
                    </p>
                  </div>
                </div>
              )}

              {config.phone && (
                <div className="py-4 flex items-start gap-4">
                  <Phone className="w-4 h-4 text-[#F2CF6E] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#B6A893]">Phone &amp; Bulk Orders</p>
                    <a
                      href={`tel:${config.phone.replace(/\s+/g, '')}`}
                      className="mt-0.5 block font-mono tabular-nums text-sm sm:text-[15px] text-[#FAF3E3] hover:text-[#F2CF6E] transition-colors"
                    >
                      {config.phone}
                    </a>
                  </div>
                </div>
              )}

              {config.openingHours && (
                <div className="py-4">
                  <p className="text-xs text-[#B6A893]">Opening Hours</p>
                  <p className="mt-0.5 text-sm sm:text-[15px] text-[#FAF3E3]">
                    {config.openingHours}
                  </p>
                </div>
              )}

              {config.instagramHandle && (
                <div className="py-4 flex items-start gap-4">
                  <Instagram className="w-4 h-4 text-[#F2CF6E] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#B6A893]">Instagram</p>
                    <a
                      href={safeHref(config.instagramUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-sm sm:text-[15px] text-[#FAF3E3] hover:text-[#F2CF6E] transition-colors"
                    >
                      {config.instagramHandle}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-3.5">
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-bold text-[#0B0907] gold-ribbon-bg hover:brightness-110 rounded-sm transition-all whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  {config.visitWhatsappLabel || 'WhatsApp Us'}
                </a>
              )}
              {config.mapsUrl && (
                <a
                  href={safeHref(config.mapsUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold text-[#FAF3E3] border border-[#D4AA48]/45 hover:border-[#F2CF6E] hover:text-[#F2CF6E] rounded-sm transition-colors whitespace-nowrap"
                >
                  {config.visitDirectionsLabel || 'Get Directions'}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
            <div className="aspect-[4/3] sm:aspect-auto sm:min-h-[380px] overflow-hidden rounded-sm bg-[#14100C] border border-[#D4AA48]/22">
              <SafeImage
                src={config.visitImages?.[0] || STUDIO_IMAGES.faloodaSitafal}
                alt={`Signature desserts at ${config.brandName}`}
                fallbackTitle="Signature Desserts"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="aspect-[4/3] sm:aspect-auto sm:min-h-[380px] overflow-hidden rounded-sm bg-[#14100C] border border-[#D4AA48]/22">
              <SafeImage
                src={config.visitImages?.[1] || STUDIO_IMAGES.oreoTiramisu}
                alt={`Handcrafted tubs at ${config.brandName}`}
                fallbackTitle="Layered Tiramisu"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
