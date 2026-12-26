import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import type { Offer, SiteConfig } from '../types';

interface LiveOfferBarProps {
  offers: Offer[];
  config: SiteConfig;
  onSelectOffer: (offer: Offer) => void;
  onDismiss: () => void;
}

export function LiveOfferBar({
  offers,
  config,
  onSelectOffer,
  onDismiss,
}: LiveOfferBarProps) {
  const qualifying = useMemo(() => {
    if (!config.liveOfferBarEnabled) return [];
    if (config.liveOfferBarMode === 'discounts_only') {
      return offers.filter(
        (o) =>
          o.discountType === 'percentage' ||
          o.discountType === 'fixed' ||
          o.discountType === 'bogo' ||
          o.recurrence.enabled
      );
    }
    return offers;
  }, [offers, config.liveOfferBarEnabled, config.liveOfferBarMode]);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (qualifying.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % qualifying.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [qualifying.length]);

  if (qualifying.length === 0) return null;

  const active = qualifying[index % qualifying.length];

  return (
    <div
      role="region"
      aria-label="Live offer announcement"
      className="fixed top-0 inset-x-0 z-[55] h-9 bg-gradient-to-r from-[#1A1309] via-[#261C0C] to-[#1A1309] border-b border-[#D4AA48]/40 text-[#FAF3E3]"
    >
      <div className="mx-auto max-w-[1280px] h-full px-4 sm:px-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectOffer(active)}
          className="flex-1 min-w-0 flex items-center justify-center sm:justify-start gap-2.5 text-left cursor-pointer group"
        >
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#0B0907] gold-ribbon-bg rounded-sm shrink-0">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0B0907] opacity-60" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#0B0907]" />
            </span>
            {config.liveOfferBarLabel || 'LIVE NOW'}
          </span>

          <span className="text-xs font-medium text-[#FAF3E3] truncate group-hover:text-[#F2CF6E] transition-colors">
            <span className="font-semibold text-[#F2CF6E]">{active.title}</span>
            {active.discountValue ? ` — ${active.discountValue}` : ''}
            {active.recurrence.enabled ? ' · Weekly Offer Today' : ''}
          </span>

          <span className="hidden md:inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#D4AA48] group-hover:text-[#FAF3E3] shrink-0">
            View
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {qualifying.length > 1 && (
            <div className="hidden sm:flex items-center gap-1">
              {qualifying.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show live offer ${idx + 1}`}
                  onClick={() => setIndex(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === index % qualifying.length
                      ? 'w-4 bg-[#F2CF6E]'
                      : 'w-1.5 bg-[#D4AA48]/35 hover:bg-[#D4AA48]/70'
                  }`}
                />
              ))}
            </div>
          )}
          <button
            type="button"
            aria-label="Dismiss live offer bar"
            onClick={onDismiss}
            className="p-1 text-[#B6A893] hover:text-[#FAF3E3] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
