import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { SiteConfig } from '../types';
import { navigateTo } from '../lib/format';
import { RichieRichCrest } from './RichieRichCrest';

interface NavbarProps {
  config: SiteConfig;
  hasTopBar?: boolean;
  hasOffers: boolean;
}

export function Navbar({ config, hasTopBar = false, hasOffers }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    config.sectionVisibility.menu && { label: config.navigationLabels.menu, href: '#menu' },
    hasOffers && { label: config.navigationLabels.offers, href: '#offers' },
    config.sectionVisibility.explore && { label: config.navigationLabels.explore || 'Explore', href: '#explore' },
    config.sectionVisibility.gallery && { label: config.navigationLabels.gallery, href: '#gallery' },
  ].filter(Boolean) as { label: string; href: string }[];

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (window.location.pathname !== '/') {
      navigateTo('/');
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed inset-x-0 z-50 transition-all duration-300 ${
        hasTopBar ? 'top-9' : 'top-0'
      } ${
        scrolled
          ? 'bg-[#0B0907]/95 backdrop-blur-md border-b border-[#D4AA48]/22'
          : 'bg-gradient-to-b from-[#0B0907]/92 via-[#0B0907]/55 to-transparent border-b border-transparent'
      }`}
    >
      {/* Clean 3-zone Top Bar Contract — no "Join Offers" pressure button */}
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Crest + Script Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/');
          }}
          className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AA48] rounded-sm"
        >
          <RichieRichCrest size={42} className="shrink-0" />
          <span className="font-script text-[24px] sm:text-[26px] leading-none gold-gradient-text pr-1">
            {config.brandName}
          </span>
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#B6A893]"
        >
          {links.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => handleNavClick(link.href)}
              className="group relative py-1 hover:text-[#FAF3E3] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AA48]"
            >
              {link.label}
              <span className="absolute left-0 right-0 -bottom-0.5 h-px bg-[#D4AA48] scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left" />
            </button>
          ))}
        </nav>

        {/* Zone 3: Calm Store Location Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('#visit')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs font-semibold tracking-wide text-[#0B0907] gold-ribbon-bg hover:brightness-110 rounded-sm transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CF6E]"
          >
            {config.navigationLabels.visit}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#FAF3E3] hover:text-[#F2CF6E] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#110E0B] border-t border-[#D4AA48]/20 px-5 py-5 space-y-1">
          {links.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => handleNavClick(link.href)}
              className="block w-full text-left py-3 text-base font-medium text-[#FAF3E3] border-b border-[#FAF3E3]/8 hover:text-[#F2CF6E] transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNavClick('#visit')}
            className="mt-4 w-full py-3 text-sm font-semibold text-[#0B0907] gold-ribbon-bg rounded-sm transition-all cursor-pointer"
          >
            {config.navigationLabels.visit}
          </button>
        </div>
      )}
    </header>
  );
}
