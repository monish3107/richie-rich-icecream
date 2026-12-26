import fs from 'node:fs';
import path from 'node:path';
import { MongoClient, type Binary, type Db } from 'mongodb';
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

// Vercel's filesystem is read-only, so there the database must be MongoDB.
const onVercel = Boolean(process.env.VERCEL);

function ensureDirectories(): void {
  if (onVercel) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

let cachedStore: StoreSchema | null = null;

export function loadStore(): StoreSchema {
  if (cachedStore) return cachedStore;
  // With MongoDB (or on Vercel) syncStore() fills the cache; this is only the
  // fallback so the menu still shows if the database cannot be reached.
  if (usesMongo() || onVercel) return readLocalStore() ?? createInitialStore();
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
  cachedStore = next;
  if (usesMongo()) {
    pendingWrite = true; // written by commitStore() before the response is sent
    return;
  }
  ensureDirectories();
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

// --- MongoDB persistence (used whenever MONGODB_URI is set) ---
// The whole shop is one document. A version number stops two server instances
// from silently overwriting each other's changes.

interface StateDoc {
  _id: string;
  version: number;
  data: StoreSchema;
}

export function usesMongo(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

/** False on Vercel without MONGODB_URI: the site can be read but nothing can be saved. */
export function canSave(): boolean {
  return usesMongo() || !onVercel;
}

let dbPromise: Promise<Db> | null = null;
let version = 0;
let pendingWrite = false;
let writers = 0;

function getDb(): Promise<Db> {
  dbPromise ??= new MongoClient(process.env.MONGODB_URI!.trim(), { serverSelectionTimeoutMS: 6000 })
    .connect()
    .then((client) => client.db(process.env.MONGODB_DB_NAME?.trim() || 'richie_rich'))
    .catch((err) => {
      dbPromise = null; // try again on the next request
      throw err;
    });
  return dbPromise;
}

function readLocalStore(): StoreSchema | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as StoreSchema;
    parsed.siteConfig = mergeSiteConfig(parsed.siteConfig);
    return parsed;
  } catch {
    return null;
  }
}

async function readState(): Promise<StateDoc> {
  const state = (await getDb()).collection<StateDoc>('state');
  const found = await state.findOne({ _id: 'store' });
  if (found) return found;
  // First run: copy the local database if there is one, otherwise the starter menu.
  const first: StateDoc = { _id: 'store', version: 1, data: readLocalStore() ?? createInitialStore() };
  try {
    await state.insertOne(first);
    return first;
  } catch (err) {
    const raced = await state.findOne({ _id: 'store' });
    if (raced) return raced;
    throw err;
  }
}

function useState(doc: StateDoc): void {
  version = doc.version;
  cachedStore = { ...doc.data, siteConfig: mergeSiteConfig(doc.data.siteConfig) };
}

/** Refresh before reading. Never replaces data that a request is busy changing. */
export async function syncStore(): Promise<void> {
  const doc = await readState();
  if (writers === 0 && doc.version >= version) useState(doc);
}

let queue: Promise<void> = Promise.resolve();

/** One change at a time: lock, load the latest data, and return commit/release. */
export async function beginWrite() {
  let release!: () => void;
  const previous = queue;
  queue = new Promise<void>((resolve) => (release = resolve));
  await previous;
  writers += 1;
  let released = false;
  const done = () => {
    if (released) return;
    released = true;
    writers -= 1;
    release();
  };
  try {
    useState(await readState());
  } catch (err) {
    done();
    throw err;
  }
  pendingWrite = false;
  return {
    async commit(): Promise<void> {
      if (!pendingWrite) return;
      pendingWrite = false;
      const state = (await getDb()).collection<StateDoc>('state');
      const result = await state.replaceOne(
        { _id: 'store', version },
        { version: version + 1, data: cachedStore! }
      );
      if (result.matchedCount === 0) {
        cachedStore = null;
        version = 0;
        throw new Error('Someone else saved at the same time. Please try again.');
      }
      version += 1;
    },
    release: done,
  };
}

export async function saveUpload(filename: string, data: Buffer): Promise<void> {
  const uploads = (await getDb()).collection<{ _id: string; data: Buffer | Binary }>('uploads');
  await uploads.insertOne({ _id: filename, data });
}

export async function readUpload(filename: string): Promise<Buffer | null> {
  const uploads = (await getDb()).collection<{ _id: string; data: Buffer | Binary }>('uploads');
  const found = await uploads.findOne({ _id: filename });
  if (!found) return null;
  return Buffer.isBuffer(found.data) ? found.data : Buffer.from(found.data.buffer);
}
