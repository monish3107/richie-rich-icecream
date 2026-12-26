import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import type { SiteConfig } from '../types';
import { STUDIO_IMAGES } from '../lib/format';
import { SafeImage } from './SafeImage';
import { RichieRichCrest } from './RichieRichCrest';

interface HeroProps {
  config: SiteConfig;
  hasOffers: boolean;
}

export function Hero({ config, hasOffers }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  const scrollTo = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-[88svh] lg:min-h-[92svh] flex flex-col justify-end overflow-hidden bg-[#0B0907] pt-24"
    >
      {/* Full-bleed studio dessert spread matching the exact Richie Rich flyer */}
      <motion.div
        style={{ y: bgY }}
        className="pointer-events-none absolute inset-0"
      >
        <SafeImage
          src={config.heroImage || STUDIO_IMAGES.heroSpread}
          alt="Richie Rich ice creams, Cold Coco, Falooda, Tiramisu, Sitafal Cream, and brownies"
          loading="eager"
          fallbackTitle={config.brandName}
          className="w-full h-full object-cover object-[center_60%] scale-[1.03]"
        />
      </motion.div>

      {/* Rich obsidian-chocolate scrim matching the store's dark wood & gold lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0907] via-[#0B0907]/58 to-[#0B0907]/72"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0907]/90 via-[#0B0907]/45 to-transparent"
      />

      {/* Centered-left Hero Lockup matching the flyer identity */}
      <div className="relative z-10 mx-auto max-w-[1280px] w-full px-5 sm:px-8 pt-10 pb-12 sm:pb-16">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-4 mb-5"
          >
            <RichieRichCrest size={56} className="shrink-0 drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]" />
            <div>
              <p className="text-xs sm:text-[13px] tracking-[0.16em] uppercase font-bold text-[#F2CF6E]">
                {config.heroEyebrow || 'Ice Cream & Desserts'}
              </p>
              <p className="mt-0.5 text-xs text-[#E5D7BF]">
                {config.devanagariName ? `${config.devanagariName} · ` : ''}
                {config.heroSubEyebrow || 'Premium Dessert House · Tagore Nagar'}
              </p>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-script text-[clamp(2.9rem,6vw,5.4rem)] leading-[1.08] gold-gradient-text drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)] pr-2"
            style={{ textWrap: 'balance' }}
          >
            {config.heroHeading}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 text-[15px] sm:text-[17px] leading-[1.68] text-[#EAE0CE] max-w-[52ch]"
          >
            {config.heroDescription}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4 sm:gap-5"
          >
            <button
              type="button"
              onClick={() => scrollTo('#menu')}
              className="inline-flex items-center justify-center px-7 py-3.5 text-sm font-bold text-[#0B0907] gold-ribbon-bg hover:brightness-110 rounded-sm transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CF6E]"
            >
              {config.heroPrimaryCta}
            </button>

            {hasOffers && (
            <button
              type="button"
              onClick={() => scrollTo('#offers')}
              className="group inline-flex items-center gap-2 py-2.5 text-sm font-semibold text-[#FAF3E3] border-b border-[#D4AA48]/70 hover:text-[#F2CF6E] hover:border-[#F2CF6E] transition-colors cursor-pointer whitespace-nowrap"
            >
              {config.heroSecondaryCta}
              <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
            </button>
            )}
          </motion.div>
        </div>

        {/* Full-width verified facts strip configurable from Admin */}
        {config.heroStats.length > 0 && (
          <div className="mt-12 sm:mt-14 pt-6 border-t border-[#D4AA48]/28 grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
            {config.heroStats.map((stat, idx) => {
              const isPrice = /^[₹$0-9]/.test(stat.value.trim());
              return (
                <div key={`${stat.value}-${idx}`}>
                  <p
                    className={
                      isPrice
                        ? 'font-mono tabular-nums text-lg sm:text-xl font-medium text-[#F2CF6E]'
                        : 'text-base sm:text-lg font-bold text-[#FAF3E3] leading-7'
                    }
                  >
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs text-[#D5C7B1]">{stat.label}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
