import { z } from 'zod';

/** Validates a URL so only relative paths or http/https links are permitted (blocks javascript:/data:/vbscript:). */
export function isSafeUrl(val: string, allowEmpty = true): boolean {
  const trimmed = val.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  if (trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const safeUrlSchema = z
  .string()
  .max(500)
  .refine((v) => isSafeUrl(v, true), { message: 'URL must start with /, #, http://, or https://' });

export const productVariantSchema = z.object({
  label: z.string().trim().min(1, 'Each size needs a name').max(40),
  price: z.number().finite().positive('Each size needs a price above ₹0').max(100000),
});

export const productTagSchema = z.enum([
  'Bestseller',
  'New',
  'Seasonal',
  'Eggless',
  'Featured',
  "Chef's Pick",
]);

export const productInputSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(100),
  description: z.string().trim().max(400).default(''),
  categoryId: z.string().trim().min(1).max(80),
  images: z.array(safeUrlSchema).max(6).default([]),
  variants: z
    .array(productVariantSchema)
    .min(1, 'Add at least one size and price')
    .max(6)
    .refine((v) => new Set(v.map((x) => x.label.toLowerCase())).size === v.length, 'Size names must be different'),
  tags: z.array(productTagSchema).max(6).default([]),
  isFeatured: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(80),
  description: z.string().trim().max(300).default(''),
  image: safeUrlSchema.optional().default(''),
  isVisible: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

const endsAfterStart = (v: { startAt: string; endAt: string }) => v.endAt > v.startAt;
const endsAfterStartMessage = { message: 'End date must be after the start date' };

export const offerInputSchema = z.object({
  title: z.string().trim().min(1, 'Offer title is required').max(120),
  description: z.string().trim().max(600).default(''),
  desktopBanner: safeUrlSchema.default(''),
  mobileBanner: safeUrlSchema.default(''),
  discountType: z.enum(['percentage', 'fixed', 'special_price', 'bogo', 'message']),
  discountValue: z.string().trim().max(80).default(''),
  applicableProducts: z.array(z.string().trim().max(80)).default([]),
  applicableCategories: z.array(z.string().trim().max(80)).default([]),
  terms: z.string().trim().max(600).default(''),
  ctaText: z.string().trim().max(60).default('Explore Offer'),
  ctaLink: safeUrlSchema.default('#menu'),
  startAt: z.string().trim().min(10).max(40),
  endAt: z.string().trim().min(10).max(40),
  recurrence: z
    .object({
      enabled: z.boolean().default(false),
      weekdays: z.array(z.number().int().min(0).max(6)).default([]),
      windowStartTime: z.string().regex(/^(\d{2}:\d{2})?$/).optional().default('00:00'),
      windowEndTime: z.string().regex(/^(\d{2}:\d{2})?$/).optional().default('23:59'),
      untilDate: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/).optional().default(''),
    })
    .default({ enabled: false, weekdays: [], windowStartTime: '00:00', windowEndTime: '23:59', untilDate: '' }),
  priority: z.number().int().min(0).max(100).default(5),
  status: z.enum(['draft', 'published', 'paused']).default('draft'),
}).refine(endsAfterStart, endsAfterStartMessage);

export const bannerInputSchema = z.object({
  title: z.string().trim().min(1, 'Heading is required').max(120),
  description: z.string().trim().max(400).default(''),
  desktopImage: safeUrlSchema.default(''),
  mobileImage: safeUrlSchema.default(''),
  ctaText: z.string().trim().max(60).default('Learn More'),
  ctaLink: safeUrlSchema.default('#offers'),
  startAt: z.string().trim().min(10).max(40),
  endAt: z.string().trim().min(10).max(40),
  priority: z.number().int().min(0).max(100).default(5),
  status: z.enum(['draft', 'published', 'paused']).default('draft'),
}).refine(endsAfterStart, endsAfterStartMessage);

export const galleryInputSchema = z.object({
  image: safeUrlSchema.refine((v) => v.length > 0, 'Image URL is required'),
  caption: z.string().trim().max(240).default(''),
  category: z.enum(['Desserts', 'Posters', 'In-Store', 'Brand']).default('Desserts'),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean().default(true),
});

/** "+91 98765 43210", "919876543210" and "09876543210" are all the same number. */
const stripPrefix = (v: string) =>
  v.replace(/[\s\-()]/g, '').replace(/^(\+91|91(?=\d{10}$)|0(?=\d{10}$))/, '');

export const customerRegisterSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(100),
  mobile: z
    .string()
    .trim()
    .transform(stripPrefix)
    .refine(
      (v) => /^[6-9]\d{9}$/.test(v),
      'Please enter a valid 10-digit Indian mobile number'
    ),
  email: z
    .string()
    .trim()
    .max(150)
    .optional()
    .default('')
    .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email address'),
  birthday: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine(
      (v) => v === '' || /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])$/.test(v),
      'Use DD/MM format (for example, 14/08)'
    )
    .refine((v) => {
      const [day, month] = v.split('/').map(Number);
      return v === '' || day <= new Date(2024, month, 0).getDate();
    }, 'That date does not exist'),
  whatsappMarketingConsent: z.boolean().default(false),
  emailMarketingConsent: z.boolean().default(false),
  registrationSource: z
    .enum(['website', 'counter', 'packaging', 'poster', 'other'])
    .optional()
    .default('website'),
});

export const consentUpdateSchema = z.object({
  mobile: z
    .string()
    .trim()
    .transform(stripPrefix)
    .refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit mobile number'),
  whatsappMarketingConsent: z.boolean().optional(),
  emailMarketingConsent: z.boolean().optional(),
});

const heroStatSchema = z.object({
  value: z.string().trim().min(1).max(32),
  label: z.string().trim().min(1).max(60),
});

const bulkDiscountTierSchema = z.object({
  id: z.string().trim().min(1).max(60),
  minGuests: z.number().int().min(1).max(5000),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().finite().min(0).max(100000),
  label: z.string().trim().min(1).max(50),
});

const partyPlannerOptionSchema = z.object({
  id: z.string().trim().min(1).max(60),
  slug: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  unitPrice: z.number().finite().min(0).max(100000),
  useLiveMenuPrice: z.boolean().default(true),
});

const plannerConfigSchema = z.object({
  eyebrow: z.string().trim().max(60).default('Interactive Dessert Studio'),
  heading: z.string().trim().min(1).max(100),
  builderTabLabel: z.string().trim().min(1).max(32),
  moodTabLabel: z.string().trim().min(1).max(32),
  partyTabLabel: z.string().trim().min(1).max(32),
  scoopAddonLabel: z.string().trim().min(1).max(60),
  scoopAddonPrice: z.number().finite().min(0).max(5000),
  builderDiscountEnabled: z.boolean().default(false),
  builderDiscountType: z.enum(['percentage', 'fixed']).default('percentage'),
  builderDiscountValue: z.number().finite().min(0).max(100000).default(0),
  builderDiscountLabel: z.string().trim().max(60).default('Special Offer'),
  partyHeading: z.string().trim().min(1).max(100),
  partyDescription: z.string().trim().max(400).default(''),
  partyMinGuests: z.number().int().min(1).max(500).default(10),
  partyMaxGuests: z.number().int().min(5).max(2000).default(200),
  bulkDiscountEnabled: z.boolean().default(false),
  bulkDiscountNote: z.string().trim().max(240).default(''),
  bulkDiscountTiers: z.array(bulkDiscountTierSchema).max(10).default([]),
  partyOptions: z.array(partyPlannerOptionSchema).min(1).max(16),
});

export const siteConfigUpdateSchema = z.object({
  brandName: z.string().trim().min(1).max(60),
  brandSubtitle: z.string().trim().max(60).default(''),
  devanagariName: z.string().trim().max(60).default(''),
  logo: safeUrlSchema.default(''),
  heroEyebrow: z.string().trim().max(60).default(''),
  heroSubEyebrow: z.string().trim().max(100).default(''),
  heroHeading: z.string().trim().min(1).max(120),
  heroDescription: z.string().trim().max(400).default(''),
  heroImage: safeUrlSchema.default(''),
  heroPrimaryCta: z.string().trim().min(1).max(40),
  heroSecondaryCta: z.string().trim().min(1).max(40),
  heroStats: z.array(heroStatSchema).max(6).default([]),
  featuredEyebrow: z.string().trim().max(60).default(''),
  featuredHeading: z.string().trim().min(1).max(100),
  featuredLimit: z.number().int().min(1).max(18).default(6),
  offersEyebrow: z.string().trim().max(60).default(''),
  offersHeading: z.string().trim().min(1).max(100),
  offersNote: z.string().trim().max(200).default(''),
  liveOfferBarEnabled: z.boolean().default(true),
  liveOfferBarMode: z.enum(['all_active', 'discounts_only']).default('all_active'),
  liveOfferBarLabel: z.string().trim().min(1).max(24).default('LIVE NOW'),
  menuEyebrow: z.string().trim().max(60).default(''),
  menuHeading: z.string().trim().min(1).max(100),
  menuNote: z.string().trim().max(240).default(''),
  defaultMenuCategorySlug: z.string().trim().min(1).max(80).default('tiramisu'),
  menuBestsellerLabel: z.string().trim().min(1).max(32).default('Bestsellers Only'),
  aboutEyebrow: z.string().trim().max(60).default(''),
  aboutHeading: z.string().trim().min(1).max(120),
  aboutDescription: z.string().trim().max(800).default(''),
  aboutHighlights: z.array(z.string().trim().min(1).max(120)).max(8).default([]),
  aboutImage: safeUrlSchema.default(''),
  galleryEyebrow: z.string().trim().max(60).default(''),
  galleryHeading: z.string().trim().min(1).max(100),
  joinEyebrow: z.string().trim().max(60).default(''),
  joinHeading: z.string().trim().min(1).max(120),
  joinDescription: z.string().trim().max(400).default(''),
  joinButtonLabel: z.string().trim().min(1).max(50),
  joinFootnote: z.string().trim().max(200).default(''),
  visitEyebrow: z.string().trim().max(60).default(''),
  visitHeading: z.string().trim().min(1).max(120),
  visitDescription: z.string().trim().max(400).default(''),
  visitWhatsappLabel: z.string().trim().min(1).max(40),
  visitDirectionsLabel: z.string().trim().min(1).max(40),
  visitImages: z.array(safeUrlSchema).max(2).default([]),
  footerNote: z.string().trim().max(200).default(''),
  businessAddress: z.string().trim().max(300).default(''),
  phone: z.string().trim().max(40).default(''),
  whatsappNumber: z.string().trim().max(30).default(''),
  openingHours: z.string().trim().max(160).default(''),
  mapsUrl: safeUrlSchema.default(''),
  instagramHandle: z.string().trim().max(60).default(''),
  instagramUrl: safeUrlSchema.default(''),
  sectionVisibility: z.object({
    featured: z.boolean(),
    offers: z.boolean(),
    explore: z.boolean(),
    menu: z.boolean(),
    about: z.boolean(),
    gallery: z.boolean(),
    join: z.boolean(),
    visit: z.boolean(),
  }),
  navigationLabels: z.object({
    menu: z.string().trim().min(1).max(20),
    offers: z.string().trim().min(1).max(20),
    explore: z.string().trim().min(1).max(20),
    gallery: z.string().trim().min(1).max(20),
    visit: z.string().trim().min(1).max(20),
    joinCta: z.string().trim().min(1).max(20),
  }),
  planner: plannerConfigSchema,
});

export const adminSetupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(128),
});

/** Neutralizes Excel/Sheets CSV formula injection and escapes quotes cleanly. */
export function escapeCsvCell(value: unknown): string {
  let str = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}
