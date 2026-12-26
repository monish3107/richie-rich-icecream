import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem, SiteConfig } from '../types';
import { SafeImage } from './SafeImage';

interface GallerySectionProps {
  items: GalleryItem[];
  config: SiteConfig;
}

export function GallerySection({ items, config }: GallerySectionProps) {
  const [filter, setFilter] = useState<string>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  // Show a filter for every category that actually has photos.
  const filterOptions = ['All', ...Array.from(new Set(items.map((item) => item.category)))];

  const visibleItems = useMemo(() => {
    if (filter === 'All') return items;
    return items.filter((item) => item.category === filter);
  }, [items, filter]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeIndex, visibleItems.length]);

  if (items.length === 0) return null;

  const activeItem = activeIndex !== null ? visibleItems[activeIndex] : null;

  return (
    <section id="gallery" className="py-16 sm:py-24 bg-[#14100C] border-t border-[#D4AA48]/18">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#F2CF6E] font-bold">
              {config.galleryEyebrow || 'Scoop of Happiness'}
            </p>
            <h2
              className="mt-2 font-script text-3xl sm:text-4xl lg:text-[44px] leading-tight gold-gradient-text pr-2"
              style={{ textWrap: 'balance' }}
            >
              {config.galleryHeading || 'Gallery'}
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {filterOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setFilter(opt);
                  setActiveIndex(null);
                }}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === opt
                    ? 'bg-[#C9A45C] text-[#101010] border-[#C9A45C]'
                    : 'bg-transparent text-[#A5A19A] border-[#F6F0E5]/10 hover:text-[#F6F0E5] hover:border-[#C9A45C]/40'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#101010] border border-[#F6F0E5]/8 hover:border-[#C9A45C]/45 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
            >
              <SafeImage
                src={item.image}
                alt={item.caption || `${item.category} photo from Richie Rich`}
                fallbackTitle={item.category}
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101010]/85 via-[#101010]/15 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"
              />
              <div className="absolute bottom-0 inset-x-0 p-4">
                <p className="text-[11px] text-[#C9A45C]">{item.category}</p>
                {item.caption && (
                  <p className="mt-0.5 text-sm text-[#F6F0E5] line-clamp-1">{item.caption}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Full-screen lightbox with keyboard & touch swipe */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[70] bg-black/95 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image viewer"
          onClick={() => setActiveIndex(null)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(diff) > 48) {
              if (diff < 0) setActiveIndex((activeIndex + 1) % visibleItems.length);
              else setActiveIndex((activeIndex - 1 + visibleItems.length) % visibleItems.length);
            }
          }}
        >
          <button
            type="button"
            aria-label="Close lightbox"
            onClick={() => setActiveIndex(null)}
            className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center text-[#F6F0E5] hover:text-[#E5C98A] border border-[#F6F0E5]/20 rounded-sm cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {visibleItems.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex - 1 + visibleItems.length) % visibleItems.length);
                }}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-[#101010]/80 text-[#F6F0E5] hover:text-[#E5C98A] border border-[#F6F0E5]/15 rounded-sm cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % visibleItems.length);
                }}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-[#101010]/80 text-[#F6F0E5] hover:text-[#E5C98A] border border-[#F6F0E5]/15 rounded-sm cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeItem.image}
              alt={activeItem.caption || activeItem.category}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-auto object-contain rounded-sm border border-[#C9A45C]/20"
            />
            <div className="text-center max-w-xl">
              <p className="text-xs text-[#C9A45C] tabular-nums">
                {activeItem.category} · {activeIndex + 1} / {visibleItems.length}
              </p>
              {activeItem.caption && (
                <p className="mt-1 text-sm text-[#F6F0E5]">{activeItem.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
