import type { Product } from '../types';

export function formatPrice(price: number): string {
  return `₹${price.toLocaleString('en-IN')}`;
}

export function formatProductPrice(product: Product): string {
  if (!product.variants || product.variants.length === 0) {
    return formatPrice(product.basePrice);
  }
  const uniquePrices = Array.from(new Set(product.variants.map((v) => v.price)));
  if (uniquePrices.length === 1) {
    return formatPrice(uniquePrices[0]);
  }
  return product.variants.map((v) => formatPrice(v.price)).join(' / ');
}

export function formatVariantSummary(product: Product): string {
  if (!product.variants || product.variants.length <= 1) return '';
  return product.variants.map((v) => v.label).join(' / ');
}

export function navigateTo(path: string): void {
  if (window.location.pathname + window.location.search === path) return;
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function safeHref(url?: string): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}

export const STUDIO_IMAGES = {
  heroSpread: '/src/assets/images/hero_dessert_spread_1798300623135.jpg',
  biscoffTiramisu: '/src/assets/images/biscoff_tiramisu_studio_1798300624213.jpg',
  oreoTiramisu: '/src/assets/images/oreo_tiramisu_studio_1798300626753.jpg',
  coldCoco: '/src/assets/images/cold_coco_studio_1798300627746.jpg',
  strawberryClassics: '/src/assets/images/strawberry_classics_studio_1798300627240.jpg',
  faloodaSitafal: '/src/assets/images/falooda_sitafal_studio_1798300626011.jpg',
} as const;

export const STORE_ASSET_LIBRARY = [
  { label: 'Signature Dessert Spread (Hero)', url: STUDIO_IMAGES.heroSpread },
  { label: 'Lotus Biscoff Tiramisu (Studio)', url: STUDIO_IMAGES.biscoffTiramisu },
  { label: 'Oreo Tiramisu (Studio)', url: STUDIO_IMAGES.oreoTiramisu },
  { label: 'Cold Coco Pour (Studio)', url: STUDIO_IMAGES.coldCoco },
  { label: 'Strawberry Classics (Studio)', url: STUDIO_IMAGES.strawberryClassics },
  { label: 'Royal Falooda, Sitafal & Brownies', url: STUDIO_IMAGES.faloodaSitafal },
];

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
