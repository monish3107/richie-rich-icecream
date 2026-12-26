import type { SiteConfig } from '../types';
import { navigateTo, safeHref } from '../lib/format';
import { RichieRichCrest } from './RichieRichCrest';

interface FooterProps {
  config: SiteConfig;
}

export function Footer({ config }: FooterProps) {
  return (
    <footer className="bg-[#0B0907] border-t border-[#D4AA48]/20 py-12">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="flex items-start gap-4">
          <RichieRichCrest size={48} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-script text-2xl gold-gradient-text pr-1">
              {config.brandName}
            </p>
            <p className="mt-1 text-xs text-[#B6A893]">
              {config.businessAddress}
              {config.phone ? ` · ${config.phone}` : ''}
            </p>
            {config.footerNote && (
              <p className="mt-1 text-xs text-[#D5C7B1]/85">{config.footerNote}</p>
            )}
            <p className="mt-3 text-xs text-[#B6A893]/75">
              © {new Date().getFullYear()} {config.brandName}. All rights reserved.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#B6A893]">
          {config.sectionVisibility.menu && (
            <a href="#menu" className="hover:text-[#FAF3E3] transition-colors">
              {config.navigationLabels.menu}
            </a>
          )}
          {config.sectionVisibility.offers && (
            <a href="#offers" className="hover:text-[#FAF3E3] transition-colors">
              {config.navigationLabels.offers}
            </a>
          )}
          {config.sectionVisibility.explore && (
            <a href="#explore" className="hover:text-[#FAF3E3] transition-colors">
              {config.navigationLabels.explore || 'Explore'}
            </a>
          )}
          {config.instagramUrl && (
            <a
              href={safeHref(config.instagramUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAF3E3] transition-colors"
            >
              Instagram
            </a>
          )}
          <a
            href="/join"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/join');
            }}
            className="hover:text-[#FAF3E3] transition-colors"
          >
            Updates List
          </a>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/admin');
            }}
            className="text-[#D4AA48] hover:text-[#F2CF6E] transition-colors"
          >
            Owner Portal
          </a>
        </div>
      </div>
    </footer>
  );
}
