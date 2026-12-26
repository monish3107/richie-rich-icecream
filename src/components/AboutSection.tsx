import { motion } from 'framer-motion';
import type { SiteConfig } from '../types';
import { STUDIO_IMAGES } from '../lib/format';
import { SafeImage } from './SafeImage';

interface AboutSectionProps {
  config: SiteConfig;
}

export function AboutSection({ config }: AboutSectionProps) {
  return (
    <section id="about" className="py-16 sm:py-24 bg-[#0B0907]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[420px] w-full overflow-hidden rounded-sm bg-[#14100C] border border-[#D4AA48]/22">
              <SafeImage
                src={config.aboutImage || STUDIO_IMAGES.oreoTiramisu}
                alt="Handcrafted desserts prepared fresh at Richie Rich"
                fallbackTitle={config.brandName}
                className="w-full h-full object-cover object-center"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <p className="text-xs tracking-[0.16em] uppercase text-[#F2CF6E] font-bold">
              {config.aboutEyebrow || `About ${config.brandName}`}
            </p>
            <h2
              className="mt-3 font-script text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] gold-gradient-text pr-2"
              style={{ textWrap: 'balance' }}
            >
              {config.aboutHeading}
            </h2>
            <p className="mt-5 text-[15px] sm:text-base text-[#D5C7B1] leading-[1.72] max-w-[60ch]">
              {config.aboutDescription}
            </p>

            {config.aboutHighlights.length > 0 && (
              <div className="mt-8 pt-7 border-t border-[#FAF3E3]/10 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                {config.aboutHighlights.map((item, idx) => (
                  <div key={idx} className="pb-4 border-b border-[#FAF3E3]/8">
                    <span className="font-mono text-xs text-[#F2CF6E]">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <p className="mt-1 text-sm sm:text-[15px] font-medium text-[#FAF3E3] leading-snug">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
