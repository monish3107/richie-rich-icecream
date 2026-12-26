import fs from 'node:fs';
import path from 'node:path';
import { buildDefaultSiteConfig, createInitialStore, type StoreSchema } from './seedData.ts';
import type { SiteConfig } from '../src/types.ts';

function mergeSiteConfig(existing: Partial<SiteConfig> | undefined): SiteConfig {
  const defaults = buildDefaultSiteConfig();
  if (!existing) return defaults;
  return {
    ...defaults,
    ...existing,
    heroStats:
      Array.isArray(existing.heroStats) && existing.heroStats.length > 0
        ? existing.heroStats
        : defaults.heroStats,
    aboutHighlights: Array.isArray(existing.aboutHighlights)
      ? existing.aboutHighlights
      : defaults.aboutHighlights,
    visitImages:
      Array.isArray(existing.visitImages) && existing.visitImages.length > 0
        ? existing.visitImages
        : defaults.visitImages,
    sectionVisibility: {
      ...defaults.sectionVisibility,
      ...(existing.sectionVisibility ?? {}),
    },
    navigationLabels: {
      ...defaults.navigationLabels,
      ...(existing.navigationLabels ?? {}),
    },
    planner: {
      ...defaults.planner,
      ...(existing.planner ?? {}),
      bulkDiscountTiers: Array.isArray(existing.planner?.bulkDiscountTiers)
        ? existing.planner.bulkDiscountTiers
        : defaults.planner.bulkDiscountTiers,
      partyOptions:
        Array.isArray(existing.planner?.partyOptions) && existing.planner.partyOptions.length > 0
          ? existing.planner.partyOptions
          : defaults.planner.partyOptions,
    },
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'richie-rich-store.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

let cachedStore: StoreSchema | null = null;

export function loadStore(): StoreSchema {
  if (cachedStore) return cachedStore;
  ensureDirectories();

  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as StoreSchema;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.categories) && parsed.siteConfig) {
        parsed.siteConfig = mergeSiteConfig(parsed.siteConfig);
        cachedStore = parsed;
        return cachedStore;
      }
    } catch {
      // Unreadable JSON: handled below.
    }
    // Never replace an existing database with seed data without keeping a copy.
    const backupPath = `${STORE_PATH}.corrupt-${Date.now()}`;
    fs.copyFileSync(STORE_PATH, backupPath);
    console.error(`Could not read the database. A copy was saved to ${backupPath}`);
  }

  cachedStore = createInitialStore();
  saveStore(cachedStore);
  return cachedStore;
}

export function saveStore(next: StoreSchema): void {
  ensureDirectories();
  cachedStore = next;
  const tmpPath = `${STORE_PATH}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `item-${Date.now()}`;
}
