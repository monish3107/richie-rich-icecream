export type ProductTag = 'Bestseller' | 'New' | 'Seasonal' | 'Eggless' | 'Featured' | "Chef's Pick";

export interface ProductVariant {
  label: string;
  price: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  isVisible: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  images: string[];
  basePrice: number;
  variants: ProductVariant[];
  tags: ProductTag[];
  isFeatured: boolean;
  isAvailable: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type DiscountType =
  | 'percentage'
  | 'fixed'
  | 'special_price'
  | 'bogo'
  | 'message';

export type OfferStatus = 'draft' | 'scheduled' | 'active' | 'expired' | 'paused';

export interface OfferRecurrence {
  enabled: boolean;
  /** 0 = Sunday, 1 = Monday, ..., 3 = Wednesday, ..., 6 = Saturday (IST) */
  weekdays: number[];
  /** HH:mm in IST, e.g., "00:00" */
  windowStartTime?: string;
  /** HH:mm in IST, e.g., "23:59" */
  windowEndTime?: string;
  /** Optional YYYY-MM-DD end boundary */
  untilDate?: string;
}

export interface Offer {
  id: string;
  title: string;
  slug: string;
  description: string;
  desktopBanner: string;
  mobileBanner: string;
  discountType: DiscountType;
  discountValue: string;
  applicableProducts: string[];
  applicableCategories: string[];
  terms: string;
  ctaText: string;
  ctaLink: string;
  /** ISO datetime string interpreted in IST if offset omitted */
  startAt: string;
  /** ISO datetime string interpreted in IST if offset omitted */
  endAt: string;
  recurrence: OfferRecurrence;
  priority: number;
  /** Admin-controlled base status: draft, paused, or scheduled (auto-evaluated to active/expired) */
  status: 'draft' | 'published' | 'paused';
  /** Computed server-side using Asia/Kolkata clock */
  computedStatus?: OfferStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Banner {
  id: string;
  title: string;
  description: string;
  desktopImage: string;
  mobileImage: string;
  ctaText: string;
  ctaLink: string;
  startAt: string;
  endAt: string;
  priority: number;
  status: 'draft' | 'published' | 'paused';
  computedStatus?: OfferStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  birthday: string; // DD/MM format
  whatsappMarketingConsent: boolean;
  whatsappConsentAt: string | null;
  emailMarketingConsent: boolean;
  emailConsentAt: string | null;
  registrationSource: 'website' | 'counter' | 'packaging' | 'poster' | 'other';
  registeredAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  image: string;
  caption: string;
  category: 'Desserts' | 'Posters' | 'In-Store' | 'Brand';
  displayOrder: number;
  isVisible: boolean;
  createdAt: string;
}

export interface HeroStat {
  value: string;
  label: string;
}

export interface BulkDiscountTier {
  id: string;
  minGuests: number;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  label: string;
}

export interface PartyPlannerOption {
  id: string;
  slug: string;
  label: string;
  unitPrice: number;
  useLiveMenuPrice: boolean;
}

export interface PlannerConfig {
  eyebrow: string;
  heading: string;
  builderTabLabel: string;
  moodTabLabel: string;
  partyTabLabel: string;
  scoopAddonLabel: string;
  scoopAddonPrice: number;
  builderDiscountEnabled: boolean;
  builderDiscountType: 'percentage' | 'fixed';
  builderDiscountValue: number;
  builderDiscountLabel: string;
  partyHeading: string;
  partyDescription: string;
  partyMinGuests: number;
  partyMaxGuests: number;
  bulkDiscountEnabled: boolean;
  bulkDiscountNote: string;
  bulkDiscountTiers: BulkDiscountTier[];
  partyOptions: PartyPlannerOption[];
}

export interface SiteConfig {
  brandName: string;
  brandSubtitle: string;
  devanagariName: string;
  logo: string;
  heroEyebrow: string;
  heroSubEyebrow: string;
  heroHeading: string;
  heroDescription: string;
  heroImage: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroStats: HeroStat[];
  featuredEyebrow: string;
  featuredHeading: string;
  featuredLimit: number;
  offersEyebrow: string;
  offersHeading: string;
  offersNote: string;
  liveOfferBarEnabled: boolean;
  liveOfferBarMode: 'all_active' | 'discounts_only';
  liveOfferBarLabel: string;
  menuEyebrow: string;
  menuHeading: string;
  menuNote: string;
  defaultMenuCategorySlug: string;
  menuBestsellerLabel: string;
  aboutEyebrow: string;
  aboutHeading: string;
  aboutDescription: string;
  aboutHighlights: string[];
  aboutImage: string;
  galleryEyebrow: string;
  galleryHeading: string;
  joinEyebrow: string;
  joinHeading: string;
  joinDescription: string;
  joinButtonLabel: string;
  joinFootnote: string;
  visitEyebrow: string;
  visitHeading: string;
  visitDescription: string;
  visitWhatsappLabel: string;
  visitDirectionsLabel: string;
  visitImages: string[];
  footerNote: string;
  businessAddress: string;
  phone: string;
  whatsappNumber: string;
  openingHours: string;
  mapsUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  sectionVisibility: {
    featured: boolean;
    offers: boolean;
    explore: boolean;
    menu: boolean;
    about: boolean;
    gallery: boolean;
    join: boolean;
    visit: boolean;
  };
  navigationLabels: {
    menu: string;
    offers: string;
    explore: string;
    gallery: string;
    visit: string;
    joinCta: string;
  };
  planner: PlannerConfig;
  updatedAt: string;
}

export interface PublicSiteData {
  config: SiteConfig;
  categories: Category[];
  products: Product[];
  activeOffers: Offer[];
  activeBanners: Banner[];
  gallery: GalleryItem[];
  serverTimeIst: string;
}

export interface AdminStats {
  totalCustomers: number;
  whatsappOptIns: number;
  emailOptIns: number;
  totalProducts: number;
  availableProducts: number;
  totalCategories: number;
  activeOffers: number;
  scheduledOffers: number;
  expiredOffers: number;
  draftOffers: number;
  recentRegistrations: Customer[];
}

export interface AdminSessionState {
  configured: boolean;
  requiresSetup: boolean;
  authenticated: boolean;
  email?: string;
  name?: string;
  envManaged: boolean;
}
