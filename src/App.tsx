import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { Offer, Product, PublicSiteData } from './types';
import { Navbar } from './components/Navbar';
import { LiveOfferBar } from './components/LiveOfferBar';
import { Hero } from './components/Hero';
import { FeaturedSection } from './components/FeaturedSection';
import { OffersSection } from './components/OffersSection';
import { InteractivePlayground } from './components/InteractivePlayground';
import { ScrollProgress } from './components/ScrollProgress';
import { MenuSection } from './components/MenuSection';
import { AboutSection } from './components/AboutSection';
import { GallerySection } from './components/GallerySection';
import { JoinSection } from './components/JoinSection';
import { VisitSection } from './components/VisitSection';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { RichieRichCrest } from './components/RichieRichCrest';
import { JoinPage } from './pages/JoinPage';

// Customers never need the owner dashboard, so load it only on /admin.
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

/** "/join/" and "/join" are the same page. */
const currentPath = () => window.location.pathname.replace(/(.)\/+$/, '$1');

export default function App() {
  const [pathname, setPathname] = useState(currentPath);
  const [siteData, setSiteData] = useState<PublicSiteData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const initializedDefaultCat = useRef(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [liveBarDismissed, setLiveBarDismissed] = useState(false);

  const loadSite = useCallback(async () => {
    try {
      const res = await fetch('/api/public/site');
      if (!res.ok) throw new Error('Unable to load store catalogue');
      const data = (await res.json()) as PublicSiteData;
      setSiteData(data);
      setError(null);

      // Default menu view to configured category (Tiramisu by default) instead of All
      if (!initializedDefaultCat.current) {
        initializedDefaultCat.current = true;
        const desiredSlug = data.config.defaultMenuCategorySlug || 'tiramisu';
        if (desiredSlug === 'all') {
          setSelectedCategoryId('all');
        } else {
          const match =
            data.categories.find((c) => c.slug === desiredSlug) ??
            data.categories.find((c) => c.slug === 'tiramisu');
          setSelectedCategoryId(match ? match.id : 'all');
        }
      }
    } catch {
      setError('Unable to load the menu right now. Please refresh in a moment.');
    }
  }, []);

  useEffect(() => {
    loadSite();
  }, [loadSite]);

  useEffect(() => {
    const onPop = () => setPathname(currentPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Shared links like /#gallery: the section only exists once the data has loaded.
  const hasData = siteData !== null;
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (hasData && id) document.getElementById(id)?.scrollIntoView();
  }, [hasData]);

  const handleOfferCategoryLink = (href: string) => {
    if (!siteData) return;
    const slug = href.replace('#menu-', '');
    const cat = siteData.categories.find((c) => c.slug === slug);
    if (cat) {
      setSelectedCategoryId(cat.id);
    }
    setTimeout(() => {
      document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleSelectLiveOffer = (offer: Offer) => {
    if (offer.ctaLink?.startsWith('#menu-')) {
      handleOfferCategoryLink(offer.ctaLink);
      return;
    }
    document.querySelector('#offers')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (pathname === '/join') {
    return (
      <MotionConfig reducedMotion="user">
        <JoinPage />
      </MotionConfig>
    );
  }

  if (pathname === '/admin') {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<div className="min-h-screen bg-[#101010]" />}>
          <AdminPage onSiteUpdated={loadSite} />
        </Suspense>
      </MotionConfig>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0B0907] text-[#FAF3E3] flex flex-col items-center justify-center p-6 text-center">
        <RichieRichCrest size={64} />
        <h1 className="mt-4 font-script text-4xl gold-gradient-text pr-1">Richie Rich</h1>
        <p className="mt-3 text-sm text-[#B6A893]">{error}</p>
        <button
          type="button"
          onClick={loadSite}
          className="mt-6 px-6 py-2.5 text-xs font-bold text-[#0B0907] gold-ribbon-bg rounded-sm cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!siteData) {
    return (
      <div className="min-h-screen bg-[#0B0907] text-[#FAF3E3] flex flex-col items-center justify-center">
        <RichieRichCrest size={72} />
        <p className="mt-4 font-script text-4xl sm:text-5xl gold-gradient-text pr-2">
          Richie Rich
        </p>
        <p className="mt-2 text-xs tracking-[0.2em] uppercase text-[#B6A893]">
          Artisanal Desserts
        </p>
      </div>
    );
  }

  const { config, categories, products, activeOffers, activeBanners, gallery } = siteData;

  const hasOffers =
    config.sectionVisibility.offers && activeOffers.length + activeBanners.length > 0;

  const hasQualifyingLiveBar =
    !liveBarDismissed &&
    config.liveOfferBarEnabled &&
    (config.liveOfferBarMode === 'discounts_only'
      ? activeOffers.some(
          (o) =>
            o.discountType === 'percentage' ||
            o.discountType === 'fixed' ||
            o.discountType === 'bogo' ||
            o.recurrence.enabled
        )
      : activeOffers.length > 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#101010] text-[#F6F0E5]">
        <ScrollProgress />
        {hasQualifyingLiveBar && (
          <LiveOfferBar
            offers={activeOffers}
            config={config}
            onSelectOffer={handleSelectLiveOffer}
            onDismiss={() => setLiveBarDismissed(true)}
          />
        )}
        <Navbar config={config} hasTopBar={hasQualifyingLiveBar} hasOffers={hasOffers} />

        <main className={hasQualifyingLiveBar ? 'pt-9' : ''}>
          <Hero config={config} hasOffers={hasOffers} />

          {config.sectionVisibility.featured && (
            <FeaturedSection
              products={products}
              categories={categories}
              activeOffers={activeOffers}
              config={config}
              onSelectProduct={setSelectedProduct}
            />
          )}

          {config.sectionVisibility.offers && (
            <OffersSection
              offers={activeOffers}
              banners={activeBanners}
              config={config}
              products={products}
              onSelectCategoryFromLink={handleOfferCategoryLink}
            />
          )}

          {config.sectionVisibility.explore && (
            <InteractivePlayground
              categories={categories}
              products={products}
              config={config}
              onSelectProduct={setSelectedProduct}
            />
          )}

          {config.sectionVisibility.menu && (
            <MenuSection
              categories={categories}
              products={products}
              activeOffers={activeOffers}
              config={config}
              selectedCategoryId={selectedCategoryId}
              onChangeCategory={setSelectedCategoryId}
              onSelectProduct={setSelectedProduct}
            />
          )}

          {config.sectionVisibility.about && <AboutSection config={config} />}

          {config.sectionVisibility.gallery && (
            <GallerySection items={gallery} config={config} />
          )}

          {config.sectionVisibility.join && (
            <JoinSection source="website" config={config} />
          )}

          {config.sectionVisibility.visit && <VisitSection config={config} />}
        </main>

        <Footer config={config} />

        <ProductModal
          product={selectedProduct}
          categories={categories}
          allProducts={products}
          activeOffers={activeOffers}
          onClose={() => setSelectedProduct(null)}
          onSelectProduct={setSelectedProduct}
          planner={config.planner}
        />
      </div>
    </MotionConfig>
  );
}
