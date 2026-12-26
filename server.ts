import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import QRCode from 'qrcode';
import {
  createRateLimiter,
  extractBearerToken,
  getAdminSetupStatus,
  getEnvAdminEmail,
  hashPassword,
  isEnvAdminConfigured,
  issueSessionToken,
  requireAdmin,
  revokeSessionToken,
  verifyEnvAdminPassword,
  verifyPassword,
  verifySessionToken,
} from './server/auth.ts';
import { evaluateBannerStatus, evaluateOfferStatus, formatIstTimestamp } from './server/scheduler.ts';
import {
  beginWrite,
  canSave,
  loadStore,
  readUpload,
  saveStore,
  saveUpload,
  slugify,
  syncStore,
  UPLOADS_DIR,
  usesMongo,
} from './server/store.ts';
import {
  adminLoginSchema,
  adminSetupSchema,
  bannerInputSchema,
  categoryInputSchema,
  consentUpdateSchema,
  customerRegisterSchema,
  escapeCsvCell,
  galleryInputSchema,
  offerInputSchema,
  productInputSchema,
  siteConfigUpdateSchema,
} from './server/validation.ts';
import type { AdminStats, Banner, Category, Customer, GalleryItem, Offer, Product } from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
// The built server (dist/server.mjs) must never fall back to the Vite dev server,
// even when the host does not set NODE_ENV.
const isVercel = Boolean(process.env.VERCEL);
const isProduction =
  isVercel || process.env.NODE_ENV === 'production' || import.meta.url.endsWith('/dist/server.mjs');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));

// Security response headers (keep frame-ancestors open for AI Studio preview iframe)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Load the latest data for each API request, and save before answering.
app.use('/api', async (req, res, next) => {
  if (req.path.startsWith('/uploads/')) return next();
  const writes = req.method !== 'GET' && req.method !== 'HEAD' && req.path !== '/admin/logout';
  if (writes && !canSave() && req.path !== '/admin/login') {
    res.status(503).json({ error: 'The database is not connected yet, so changes cannot be saved.' });
    return;
  }
  if (!usesMongo()) return next();

  try {
    if (!writes) {
      await syncStore();
      return next();
    }
    const write = await beginWrite();
    res.on('close', write.release);
    const send = res.json.bind(res);
    res.json = (body: unknown) => {
      res.json = send;
      write
        .commit()
        .then(
          () => send(body),
          (err: Error) => {
            console.error(err);
            res.status(409);
            send({ error: err.message });
          }
        )
        .finally(write.release);
      return res;
    };
    next();
  } catch (err) {
    console.error('Database unavailable:', err);
    // Visitors can still browse the menu; nothing is written while the database is down.
    if (req.method === 'GET' && req.path === '/public/site') return next();
    res.status(503).json({ error: 'Cannot reach the database. Please try again shortly.' });
  }
});

// Serve safely uploaded images from data/uploads/
app.get('/api/uploads/:filename', async (req: Request, res: Response) => {
  const filename = path.basename(req.params.filename);
  if (!/^[a-f0-9-]+\.(png|jpg|jpeg|webp)$/i.test(filename)) {
    res.status(400).json({ error: 'Invalid filename' });
    return;
  }
  if (usesMongo()) {
    const image = await readUpload(filename).catch(() => null);
    if (!image) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.type(path.extname(filename)).send(image);
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found' });
    return;
  }
  res.sendFile(resolved);
});

// --- PUBLIC ENDPOINTS ---

app.get('/api/public/site', (_req: Request, res: Response) => {
  const store = loadStore();
  const now = new Date();

  const categories = store.categories
    .filter((c) => c.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const visibleCategoryIds = new Set(categories.map((c) => c.id));
  const products = store.products
    .filter((p) => visibleCategoryIds.has(p.categoryId))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const activeOffers = store.offers
    .map((o) => ({ ...o, computedStatus: evaluateOfferStatus(o, now) }))
    .filter((o) => o.computedStatus === 'active')
    .sort((a, b) => b.priority - a.priority);

  const activeBanners = store.banners
    .map((b) => ({ ...b, computedStatus: evaluateBannerStatus(b, now) }))
    .filter((b) => b.computedStatus === 'active')
    .sort((a, b) => b.priority - a.priority);

  const gallery = store.gallery
    .filter((g) => g.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  res.json({
    config: store.siteConfig,
    categories,
    products,
    activeOffers,
    activeBanners,
    gallery,
    serverTimeIst: formatIstTimestamp(now),
  });
});

const registerLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 25,
  keyPrefix: 'customer-reg',
});

app.post('/api/customers/register', registerLimiter, (req: Request, res: Response) => {
  const parsed = customerRegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid details provided' });
    return;
  }

  const data = parsed.data;
  const store = loadStore();
  const nowIso = new Date().toISOString();

  const existingIndex = store.customers.findIndex((c) => c.mobile === data.mobile);
  if (existingIndex >= 0) {
    const existing = store.customers[existingIndex];
    const updated: Customer = {
      ...existing,
      name: data.name,
      email: data.email || existing.email,
      birthday: data.birthday || existing.birthday,
      // Only update consent timestamp when explicitly granted or changed
      whatsappMarketingConsent: data.whatsappMarketingConsent
        ? true
        : existing.whatsappMarketingConsent,
      whatsappConsentAt:
        data.whatsappMarketingConsent && !existing.whatsappMarketingConsent
          ? nowIso
          : existing.whatsappConsentAt,
      emailMarketingConsent: data.emailMarketingConsent
        ? true
        : existing.emailMarketingConsent,
      emailConsentAt:
        data.emailMarketingConsent && !existing.emailMarketingConsent
          ? nowIso
          : existing.emailConsentAt,
      updatedAt: nowIso,
    };
    const nextCustomers = [...store.customers];
    nextCustomers[existingIndex] = updated;
    saveStore({ ...store, customers: nextCustomers });

    res.status(200).json({
      message: 'Your details are already registered — we have updated your profile.',
      duplicate: true,
      whatsappOptedIn: updated.whatsappMarketingConsent,
      emailOptedIn: updated.emailMarketingConsent,
    });
    return;
  }

  const newCustomer: Customer = {
    id: `cust-${crypto.randomUUID()}`,
    name: data.name,
    mobile: data.mobile,
    email: data.email,
    birthday: data.birthday,
    whatsappMarketingConsent: data.whatsappMarketingConsent,
    whatsappConsentAt: data.whatsappMarketingConsent ? nowIso : null,
    emailMarketingConsent: data.emailMarketingConsent,
    emailConsentAt: data.emailMarketingConsent ? nowIso : null,
    registrationSource: data.registrationSource,
    registeredAt: nowIso,
    updatedAt: nowIso,
  };

  saveStore({ ...store, customers: [newCustomer, ...store.customers] });
  res.status(201).json({
    message: 'Welcome to Richie Rich. You are registered for exclusive updates.',
    duplicate: false,
    whatsappOptedIn: newCustomer.whatsappMarketingConsent,
    emailOptedIn: newCustomer.emailMarketingConsent,
  });
});

app.post('/api/customers/consent', registerLimiter, (req: Request, res: Response) => {
  const parsed = consentUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid request' });
    return;
  }

  const store = loadStore();
  const idx = store.customers.findIndex((c) => c.mobile === parsed.data.mobile);
  if (idx < 0) {
    res.status(404).json({ error: 'No registration found for this mobile number.' });
    return;
  }

  const existing = store.customers[idx];
  const nowIso = new Date().toISOString();
  const nextWhatsapp =
    parsed.data.whatsappMarketingConsent !== undefined
      ? parsed.data.whatsappMarketingConsent
      : existing.whatsappMarketingConsent;
  const nextEmail =
    parsed.data.emailMarketingConsent !== undefined
      ? parsed.data.emailMarketingConsent
      : existing.emailMarketingConsent;

  const updated: Customer = {
    ...existing,
    whatsappMarketingConsent: nextWhatsapp,
    whatsappConsentAt: nextWhatsapp !== existing.whatsappMarketingConsent ? nowIso : existing.whatsappConsentAt,
    emailMarketingConsent: nextEmail,
    emailConsentAt: nextEmail !== existing.emailMarketingConsent ? nowIso : existing.emailConsentAt,
    updatedAt: nowIso,
  };

  const nextCustomers = [...store.customers];
  nextCustomers[idx] = updated;
  saveStore({ ...store, customers: nextCustomers });

  res.json({
    message: 'Your communication preferences have been updated.',
    whatsappOptedIn: updated.whatsappMarketingConsent,
    emailOptedIn: updated.emailMarketingConsent,
  });
});

// --- ADMIN AUTH ---

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyPrefix: 'admin-auth',
});

app.get('/api/admin/session', (req: Request, res: Response) => {
  const setup = getAdminSetupStatus();
  const token = extractBearerToken(req);
  const payload = token ? verifySessionToken(token) : null;
  res.json({
    ...setup,
    authenticated: Boolean(payload),
    email: payload?.email,
    name: payload?.name,
  });
});

app.post('/api/admin/setup', authLimiter, async (req: Request, res: Response) => {
  // On a public host the first visitor must not be able to claim the dashboard.
  if (isVercel) {
    res.status(403).json({
      error: 'Add ADMIN_EMAIL and ADMIN_PASSWORD in Vercel environment variables, redeploy, then sign in.',
    });
    return;
  }

  const setup = getAdminSetupStatus();
  if (!setup.requiresSetup) {
    res.status(403).json({ error: 'Admin account is already configured.' });
    return;
  }

  const parsed = adminSetupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid setup input' });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const nowIso = new Date().toISOString();
  const store = loadStore();

  // Double-check atomically right before writing
  if (store.admins.length > 0 || isEnvAdminConfigured()) {
    res.status(403).json({ error: 'Admin account is already configured.' });
    return;
  }

  const admin = {
    id: `admin-${crypto.randomUUID()}`,
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    passwordHash,
    role: 'owner' as const,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  saveStore({ ...store, admins: [admin] });
  const token = issueSessionToken({ id: admin.id, email: admin.email, name: admin.name });
  res.status(201).json({
    token,
    admin: { email: admin.email, name: admin.name },
  });
});

app.post('/api/admin/login', authLimiter, async (req: Request, res: Response) => {
  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid email and password.' });
    return;
  }

  const email = parsed.data.email.toLowerCase();

  // Environment-configured password always takes precedence
  if (isEnvAdminConfigured()) {
    const expectedEmail = getEnvAdminEmail();
    if (email !== expectedEmail || !verifyEnvAdminPassword(parsed.data.password)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = issueSessionToken({
      id: 'env-owner',
      email: expectedEmail,
      name: 'Store Owner',
    });
    res.json({ token, admin: { email: expectedEmail, name: 'Store Owner' } });
    return;
  }

  const store = loadStore();
  const admin = store.admins.find((a) => a.email === email);
  if (!admin) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const valid = await verifyPassword(parsed.data.password, admin.passwordHash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = issueSessionToken({ id: admin.id, email: admin.email, name: admin.name });
  res.json({ token, admin: { email: admin.email, name: admin.name } });
});

app.post('/api/admin/logout', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (token) revokeSessionToken(token);
  res.json({ ok: true });
});

// --- PROTECTED ADMIN ENDPOINTS ---

app.use('/api/admin', (req: Request, res: Response, next) => {
  if (
    req.path === '/session' ||
    req.path === '/login' ||
    req.path === '/setup' ||
    req.path === '/logout'
  ) {
    next();
    return;
  }
  requireAdmin(req, res, next);
});

app.get('/api/admin/overview', (_req: Request, res: Response) => {
  const store = loadStore();
  const now = new Date();
  const evaluatedOffers = store.offers.map((o) => ({
    ...o,
    computedStatus: evaluateOfferStatus(o, now),
  }));
  const evaluatedBanners = store.banners.map((b) => ({
    ...b,
    computedStatus: evaluateBannerStatus(b, now),
  }));

  const stats: AdminStats = {
    totalCustomers: store.customers.length,
    whatsappOptIns: store.customers.filter((c) => c.whatsappMarketingConsent).length,
    emailOptIns: store.customers.filter((c) => c.emailMarketingConsent).length,
    totalProducts: store.products.length,
    availableProducts: store.products.filter((p) => p.isAvailable).length,
    totalCategories: store.categories.length,
    activeOffers: evaluatedOffers.filter((o) => o.computedStatus === 'active').length,
    scheduledOffers: evaluatedOffers.filter((o) => o.computedStatus === 'scheduled').length,
    expiredOffers: evaluatedOffers.filter((o) => o.computedStatus === 'expired').length,
    draftOffers: evaluatedOffers.filter((o) => o.computedStatus === 'draft').length,
    recentRegistrations: store.customers.slice(0, 6),
  };

  res.json({
    stats,
    categories: store.categories.sort((a, b) => a.displayOrder - b.displayOrder),
    products: store.products.sort((a, b) => a.displayOrder - b.displayOrder),
    offers: evaluatedOffers.sort((a, b) => b.priority - a.priority),
    banners: evaluatedBanners.sort((a, b) => b.priority - a.priority),
    customers: store.customers,
    gallery: store.gallery.sort((a, b) => a.displayOrder - b.displayOrder),
    siteConfig: store.siteConfig,
    serverTimeIst: formatIstTimestamp(now),
  });
});

// Image upload (base64 JSON payload validated strictly by MIME + magic bytes + size)
app.post('/api/admin/uploads', async (req: Request, res: Response) => {
  const { dataUrl } = req.body as { dataUrl?: unknown };
  if (typeof dataUrl !== 'string') {
    res.status(400).json({ error: 'Image data is required' });
    return;
  }

  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    res.status(400).json({ error: 'Only PNG, JPG, and WebP images are accepted' });
    return;
  }

  const mime = match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
    res.status(400).json({ error: 'Image must be smaller than 3 MB' });
    return;
  }

  // Basic magic byte verification
  const isPng = buffer.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isWebp =
    buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP';

  if (
    (mime === 'image/png' && !isPng) ||
    ((mime === 'image/jpeg' || mime === 'image/jpg') && !isJpg) ||
    (mime === 'image/webp' && !isWebp)
  ) {
    res.status(400).json({ error: 'Uploaded file contents do not match its image type' });
    return;
  }

  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid storage path' });
    return;
  }

  if (usesMongo()) {
    try {
      await saveUpload(filename, buffer);
    } catch (err) {
      console.error(err);
      res.status(503).json({ error: 'Could not save the image. Please try again.' });
      return;
    }
  } else {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(targetPath, buffer);
  }
  res.status(201).json({ url: `/api/uploads/${filename}` });
});

// QR Code generation
app.get('/api/admin/qr', async (req: Request, res: Response) => {
  const sourceParam = String(req.query.source || 'counter');
  const allowedSources = ['counter', 'packaging', 'poster', 'website'];
  const source = allowedSources.includes(sourceParam) ? sourceParam : 'counter';

  const baseUrlParam = typeof req.query.baseUrl === 'string' ? req.query.baseUrl.trim() : '';
  const fallbackBase =
    process.env.APP_URL ||
    `${req.protocol}://${req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`}`;

  let targetBase = fallbackBase;
  if (baseUrlParam) {
    try {
      const parsed = new URL(baseUrlParam);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        targetBase = parsed.origin;
      }
    } catch {
      targetBase = fallbackBase;
    }
  }

  const joinUrl = `${targetBase.replace(/\/$/, '')}/join?source=${encodeURIComponent(source)}`;
  const svg = await QRCode.toString(joinUrl, {
    type: 'svg',
    margin: 2,
    width: 320,
    color: { dark: '#101010', light: '#F6F0E5' },
  });
  const pngDataUrl = await QRCode.toDataURL(joinUrl, {
    margin: 2,
    width: 640,
    color: { dark: '#101010', light: '#F6F0E5' },
  });

  res.json({ joinUrl, source, svg, pngDataUrl });
});

// --- Categories CRUD ---
app.post('/api/admin/categories', (req: Request, res: Response) => {
  const parsed = categoryInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid category' });
    return;
  }
  const store = loadStore();
  const nowIso = new Date().toISOString();
  const category: Category = {
    id: `cat-${crypto.randomUUID().slice(0, 8)}`,
    name: parsed.data.name,
    slug: slugify(parsed.data.name),
    description: parsed.data.description,
    image: parsed.data.image || '',
    isVisible: parsed.data.isVisible,
    displayOrder: parsed.data.displayOrder || store.categories.length + 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  saveStore({ ...store, categories: [...store.categories, category] });
  res.status(201).json(category);
});

app.put('/api/admin/categories/:id', (req: Request, res: Response) => {
  const parsed = categoryInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid category' });
    return;
  }
  const store = loadStore();
  const idx = store.categories.findIndex((c) => c.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: 'Category not found' });
    return;
  }
  const updated: Category = {
    ...store.categories[idx], // slug stays: the menu builder and offer links depend on it
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  const next = [...store.categories];
  next[idx] = updated;
  saveStore({ ...store, categories: next });
  res.json(updated);
});

app.delete('/api/admin/categories/:id', (req: Request, res: Response) => {
  const store = loadStore();
  const targetId = req.params.id;
  const reassignToId =
    typeof req.query.reassignToId === 'string' ? req.query.reassignToId.trim() : '';

  const exists = store.categories.some((c) => c.id === targetId);
  if (!exists) {
    res.status(404).json({ error: 'Category not found' });
    return;
  }

  const linkedProducts = store.products.filter((p) => p.categoryId === targetId);
  if (linkedProducts.length > 0 && !reassignToId) {
    res.status(409).json({
      error: `This category contains ${linkedProducts.length} product(s). Select another category to reassign them before deleting.`,
      productCount: linkedProducts.length,
    });
    return;
  }

  if (reassignToId) {
    if (reassignToId === targetId || !store.categories.some((c) => c.id === reassignToId)) {
      res.status(400).json({ error: 'Please select a valid target category for reassignment.' });
      return;
    }
  }

  const nextProducts = reassignToId
    ? store.products.map((p) => (p.categoryId === targetId ? { ...p, categoryId: reassignToId } : p))
    : store.products;
  const nextCategories = store.categories.filter((c) => c.id !== targetId);

  saveStore({ ...store, categories: nextCategories, products: nextProducts });
  res.json({ ok: true, reassignedCount: linkedProducts.length });
});

// --- Products CRUD ---
app.post('/api/admin/products', (req: Request, res: Response) => {
  const parsed = productInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid product' });
    return;
  }
  const store = loadStore();
  if (!store.categories.some((c) => c.id === parsed.data.categoryId)) {
    res.status(400).json({ error: 'Selected category does not exist.' });
    return;
  }
  const nowIso = new Date().toISOString();
  const product: Product = {
    id: `prod-${crypto.randomUUID().slice(0, 8)}`,
    name: parsed.data.name,
    slug: slugify(parsed.data.name),
    description: parsed.data.description,
    categoryId: parsed.data.categoryId,
    images: parsed.data.images,
    basePrice: Math.min(...parsed.data.variants.map((v) => v.price)),
    variants: parsed.data.variants,
    tags: parsed.data.tags,
    isFeatured: parsed.data.isFeatured,
    isAvailable: parsed.data.isAvailable,
    displayOrder: parsed.data.displayOrder || store.products.length + 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  saveStore({ ...store, products: [...store.products, product] });
  res.status(201).json(product);
});

app.put('/api/admin/products/:id', (req: Request, res: Response) => {
  const parsed = productInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid product' });
    return;
  }
  const store = loadStore();
  const idx = store.products.findIndex((p) => p.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  if (!store.categories.some((c) => c.id === parsed.data.categoryId)) {
    res.status(400).json({ error: 'Selected category does not exist.' });
    return;
  }
  const updated: Product = {
    ...store.products[idx],
    ...parsed.data,
    slug: slugify(parsed.data.name),
    basePrice: Math.min(...parsed.data.variants.map((v) => v.price)),
    updatedAt: new Date().toISOString(),
  };
  const next = [...store.products];
  next[idx] = updated;
  saveStore({ ...store, products: next });
  res.json(updated);
});

app.delete('/api/admin/products/:id', (req: Request, res: Response) => {
  const store = loadStore();
  const next = store.products.filter((p) => p.id !== req.params.id);
  if (next.length === store.products.length) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  saveStore({ ...store, products: next });
  res.json({ ok: true });
});

// --- Offers CRUD ---
app.post('/api/admin/offers', (req: Request, res: Response) => {
  const parsed = offerInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid offer' });
    return;
  }
  const store = loadStore();
  const nowIso = new Date().toISOString();
  const offer: Offer = {
    id: `offer-${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
    slug: slugify(parsed.data.title),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  saveStore({ ...store, offers: [offer, ...store.offers] });
  res.status(201).json({ ...offer, computedStatus: evaluateOfferStatus(offer) });
});

app.put('/api/admin/offers/:id', (req: Request, res: Response) => {
  const parsed = offerInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid offer' });
    return;
  }
  const store = loadStore();
  const idx = store.offers.findIndex((o) => o.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: 'Offer not found' });
    return;
  }
  const updated: Offer = {
    ...store.offers[idx], // slug stays: the offer card layout depends on it
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  const next = [...store.offers];
  next[idx] = updated;
  saveStore({ ...store, offers: next });
  res.json({ ...updated, computedStatus: evaluateOfferStatus(updated) });
});

app.delete('/api/admin/offers/:id', (req: Request, res: Response) => {
  const store = loadStore();
  const next = store.offers.filter((o) => o.id !== req.params.id);
  if (next.length === store.offers.length) {
    res.status(404).json({ error: 'Offer not found' });
    return;
  }
  saveStore({ ...store, offers: next });
  res.json({ ok: true });
});

// --- Banners CRUD ---
app.post('/api/admin/banners', (req: Request, res: Response) => {
  const parsed = bannerInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid banner' });
    return;
  }
  const store = loadStore();
  const nowIso = new Date().toISOString();
  const banner: Banner = {
    id: `banner-${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  saveStore({ ...store, banners: [banner, ...store.banners] });
  res.status(201).json({ ...banner, computedStatus: evaluateBannerStatus(banner) });
});

app.put('/api/admin/banners/:id', (req: Request, res: Response) => {
  const parsed = bannerInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid banner' });
    return;
  }
  const store = loadStore();
  const idx = store.banners.findIndex((b) => b.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: 'Banner not found' });
    return;
  }
  const updated: Banner = {
    ...store.banners[idx],
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  const next = [...store.banners];
  next[idx] = updated;
  saveStore({ ...store, banners: next });
  res.json({ ...updated, computedStatus: evaluateBannerStatus(updated) });
});

app.delete('/api/admin/banners/:id', (req: Request, res: Response) => {
  const store = loadStore();
  const next = store.banners.filter((b) => b.id !== req.params.id);
  if (next.length === store.banners.length) {
    res.status(404).json({ error: 'Banner not found' });
    return;
  }
  saveStore({ ...store, banners: next });
  res.json({ ok: true });
});

// --- Gallery CRUD ---
app.post('/api/admin/gallery', (req: Request, res: Response) => {
  const parsed = galleryInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid gallery item' });
    return;
  }
  const store = loadStore();
  const item: GalleryItem = {
    id: `gal-${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };
  saveStore({ ...store, gallery: [...store.gallery, item] });
  res.status(201).json(item);
});

app.put('/api/admin/gallery/:id', (req: Request, res: Response) => {
  const parsed = galleryInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid gallery item' });
    return;
  }
  const store = loadStore();
  const idx = store.gallery.findIndex((g) => g.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: 'Gallery item not found' });
    return;
  }
  const updated: GalleryItem = { ...store.gallery[idx], ...parsed.data };
  const next = [...store.gallery];
  next[idx] = updated;
  saveStore({ ...store, gallery: next });
  res.json(updated);
});

app.delete('/api/admin/gallery/:id', (req: Request, res: Response) => {
  const store = loadStore();
  const next = store.gallery.filter((g) => g.id !== req.params.id);
  if (next.length === store.gallery.length) {
    res.status(404).json({ error: 'Gallery item not found' });
    return;
  }
  saveStore({ ...store, gallery: next });
  res.json({ ok: true });
});

// --- Customers Management & Consent-Safe CSV Export ---
app.patch('/api/admin/customers/:id/consent', (req: Request, res: Response) => {
  const store = loadStore();
  const idx = store.customers.findIndex((c) => c.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: 'Customer not found' });
    return;
  }
  const existing = store.customers[idx];
  const nowIso = new Date().toISOString();
  const wa =
    typeof req.body?.whatsappMarketingConsent === 'boolean'
      ? req.body.whatsappMarketingConsent
      : existing.whatsappMarketingConsent;
  const em =
    typeof req.body?.emailMarketingConsent === 'boolean'
      ? req.body.emailMarketingConsent
      : existing.emailMarketingConsent;

  const updated: Customer = {
    ...existing,
    whatsappMarketingConsent: wa,
    whatsappConsentAt: wa !== existing.whatsappMarketingConsent ? nowIso : existing.whatsappConsentAt,
    emailMarketingConsent: em,
    emailConsentAt: em !== existing.emailMarketingConsent ? nowIso : existing.emailConsentAt,
    updatedAt: nowIso,
  };
  const next = [...store.customers];
  next[idx] = updated;
  saveStore({ ...store, customers: next });
  res.json(updated);
});

app.delete('/api/admin/customers/:id', (req: Request, res: Response) => {
  const store = loadStore();
  const next = store.customers.filter((c) => c.id !== req.params.id);
  if (next.length === store.customers.length) {
    res.status(404).json({ error: 'Customer not found' });
    return;
  }
  saveStore({ ...store, customers: next });
  res.json({ ok: true });
});

app.get('/api/admin/customers/export', (req: Request, res: Response) => {
  const store = loadStore();
  const channel = String(req.query.channel || 'whatsapp');
  let records = store.customers;
  if (channel === 'whatsapp') {
    records = records.filter((c) => c.whatsappMarketingConsent);
  } else if (channel === 'email') {
    records = records.filter((c) => c.emailMarketingConsent && c.email);
  }

  const headers = [
    'Name',
    'Mobile',
    'Email',
    'Birthday',
    'Source',
    'Registered At',
    'WhatsApp Consent',
    'WhatsApp Consent Date',
    'Email Consent',
    'Email Consent Date',
  ];

  const rows = records.map((c) =>
    [
      c.name,
      c.mobile,
      c.email,
      c.birthday,
      c.registrationSource,
      c.registeredAt,
      c.whatsappMarketingConsent ? 'Opted In' : 'No',
      c.whatsappConsentAt ?? '',
      c.emailMarketingConsent ? 'Opted In' : 'No',
      c.emailConsentAt ?? '',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="richie-rich-customers-${channel}.csv"`
  );
  res.send(csv);
});

// --- Site Config ---
app.put('/api/admin/config', (req: Request, res: Response) => {
  const parsed = siteConfigUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid site settings' });
    return;
  }
  const store = loadStore();
  const updated = {
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  saveStore({ ...store, siteConfig: updated });
  res.json(updated);
});

// Answer API errors (bad JSON, oversized upload) with JSON, not an HTML stack trace.
app.use('/api', (err: Error & { status?: number }, _req: Request, res: Response, _next: express.NextFunction) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: status === 413 ? 'That file is too large.' : status < 500 ? 'Invalid request.' : 'Something went wrong.',
  });
});

// --- Vite dev middleware or static production build ---
async function startServer() {
  // Ensure store is initialized on boot
  loadStore();

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
        // Never let the dev server hand out the database, server code or secrets.
        fs: {
          deny: [
            '.env', '.env.*', '*.{crt,pem}', '**/.git/**',
            // Anchored to the project folder so parent folder names cannot match.
            ...['data/**', 'server/**', 'server.ts', 'package*.json', 'bun.lock', '*.md'].map(
              (p) => `${process.cwd().replaceAll('\\', '/')}/${p}`
            ),
          ],
        },
      },
      appType: 'spa',
    });
    // Serve a WebSocket-free /@vite/client module that still injects CSS styles cleanly
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.send(`
const sheets = new Map();
export function updateStyle(id, content) {
  let style = sheets.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheets.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheets.get(id);
  if (style) {
    style.remove();
    sheets.delete(id);
  }
}
export function createHotContext() {
  return {
    accept() {},
    dispose() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
    prune() {},
    data: {},
  };
}
export function injectQuery(url) { return url; }
`);
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Richie Rich server listening on http://localhost:${PORT}`);
  });
}

export default app;

// On Vercel the app is called per request and the static files are served by Vercel.
if (!isVercel) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
