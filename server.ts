import 'dotenv/config';

import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  extractBearerToken,
  hashPassword,
  recordFailedLogin,
  revokeSessionToken,
  verifyConstantTimeString,
  verifyPasswordHash,
  verifySessionToken,
} from './server/auth';
import {
  createCategory,
  createContactMessage,
  createOrder,
  createProduct,
  deleteCategory,
  deleteOrder,
  deleteProduct,
  getAdminPasswordHash,
  getStoreSettings,
  getSupabaseStatus,
  isSupabaseConfigured,
  listCategories,
  listContactMessages,
  listOrders,
  listProducts,
  saveAdminPasswordHash,
  storeProductImage,
  updateCategory,
  updateOrderStatus,
  updateProduct,
  updateStoreSettings,
} from './server/dataLayer';
import type { OrderStatus, ProductVisualVariant, StockStatus } from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const safeUrlSchema = z
  .string()
  .max(3000000)
  .refine((val) => {
    if (!val) return true;
    if (val.startsWith('/')) return true;
    if (val.startsWith('https://') || val.startsWith('http://')) return true;
    if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(val)) return true;
    return false;
  }, 'Image URL must be a valid https, http, relative path, or uploaded image.');

const safeSocialUrlSchema = z
  .string()
  .max(500)
  .refine((val) => {
    if (!val) return true;
    return val.startsWith('https://') || val.startsWith('http://');
  }, 'Social URL must start with https:// or http://');

const productSchema = z.object({
  name: z.string().trim().min(2).max(140),
  description: z.string().trim().min(4).max(1200),
  price: z.coerce.number().min(0).max(1000000),
  category: z.string().trim().min(2).max(80),
  image_url: safeUrlSchema.default(''),
  visual_variant: z
    .enum([
      'photo',
      'jersey-red',
      'jersey-navy',
      'jersey-blue-stripe',
      'jersey-white',
      'jersey-gk',
      'boots-black',
      'boots-yellow',
      'ball-training',
      'ball-academy',
      'gloves',
      'socks',
      'shin-guards',
      'cones',
      'bibs',
      'pump',
      'bag',
      'armband',
      'bottle',
      'ladder',
      'bands',
      'whistle',
      'tape',
      'team-kit',
      'net',
    ])
    .optional(),
  stock: z.coerce.number().int().min(0).max(100000),
  stock_status: z.enum(['In Stock', 'Low Stock', 'Out of Stock']).optional(),
  sizes: z.array(z.string().trim().min(1).max(40)).max(24).default([]),
  colors: z.array(z.string().trim().min(1).max(40)).max(16).default([]),
  featured: z.boolean().default(false),
});

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).default(''),
});

const orderSchema = z.object({
  customer_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  location: z.string().trim().min(2).max(120),
  town_city: z.string().trim().max(100).default(''),
  region: z.string().trim().min(2).max(80),
  delivery_address: z.string().trim().min(3).max(300),
  delivery_method: z.string().trim().min(2).max(80).default('Dispatch Rider'),
  product_id: z.string().trim().max(120).default(''),
  product_name: z.string().trim().min(2).max(200),
  unit_price: z.coerce.number().min(0).max(1000000),
  quantity: z.coerce.number().int().min(1).max(500),
  size: z.string().trim().max(80).default(''),
  color: z.string().trim().max(80).default(''),
  jersey_player_name: z.string().trim().max(60).default(''),
  jersey_number: z.string().trim().max(10).default(''),
  team_name: z.string().trim().max(120).default(''),
  team_player_count: z.coerce.number().int().min(1).max(500).nullable().optional(),
  additional_notes: z.string().trim().max(1000).default(''),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().or(z.literal('')).default(''),
  message: z.string().trim().min(5).max(1500),
});

const settingsSchema = z.object({
  business_name: z.string().trim().min(2).max(100).optional(),
  whatsapp_number: z.string().trim().min(7).max(30).optional(),
  location: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().min(5).max(500).optional(),
  email: z.string().trim().email().or(z.literal('')).optional(),
  instagram_url: safeSocialUrlSchema.optional(),
  facebook_url: safeSocialUrlSchema.optional(),
  tiktok_url: safeSocialUrlSchema.optional(),
});

const orderStatusSchema = z.object({
  status: z.enum(['Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled']),
});

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req.headers.authorization);
  const check = verifySessionToken(token);
  if (!check.valid) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the Admin Dashboard.' });
    return;
  }
  next();
}

function getEnvAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || '';
}

function getClientKey(req: Request): string {
  return (req.ip || req.socket.remoteAddress || 'unknown').toString();
}

// Public storefront endpoints
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    supabaseConnected: isSupabaseConfigured(),
    supabaseStatus: getSupabaseStatus(),
  });
});

app.get('/api/storefront', async (_req, res) => {
  try {
    const [products, categories, settings] = await Promise.all([
      listProducts(),
      listCategories(),
      getStoreSettings(),
    ]);
    res.json({
      products,
      categories,
      settings,
      supabaseConnected: isSupabaseConfigured(),
      supabaseStatus: getSupabaseStatus(),
    });
  } catch (err) {
    console.error('Storefront load error:', err);
    res.status(500).json({ error: 'Unable to load store catalog.' });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const featured = req.query.featured === 'true';
    const products = await listProducts({ category, search, featured });
    res.json({ products });
  } catch (err) {
    console.error('Products list error:', err);
    res.status(500).json({ error: 'Unable to load products.' });
  }
});

app.get('/api/categories', async (_req, res) => {
  try {
    const categories = await listCategories();
    res.json({ categories });
  } catch (err) {
    console.error('Categories list error:', err);
    res.status(500).json({ error: 'Unable to load categories.' });
  }
});

app.get('/api/settings', async (_req, res) => {
  try {
    const settings = await getStoreSettings();
    res.json({ settings });
  } catch (err) {
    console.error('Settings read error:', err);
    res.status(500).json({ error: 'Unable to load store settings.' });
  }
});

app.post('/api/orders', async (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please check the required order fields and try again.',
    });
    return;
  }
  try {
    // Re-verify unit price against stored catalog product when a single catalog product ID is supplied
    const payload = parsed.data;
    let verifiedUnitPrice = payload.unit_price;
    let verifiedProductName = payload.product_name;
    if (payload.product_id && payload.product_id !== 'cart-bundle') {
      const products = await listProducts();
      const matched = products.find((p) => p.id === payload.product_id);
      if (matched) {
        verifiedUnitPrice = matched.price;
        verifiedProductName = matched.name;
      }
    }

    const order = await createOrder({
      ...payload,
      product_name: verifiedProductName,
      unit_price: verifiedUnitPrice,
      team_player_count: payload.team_player_count ?? null,
    });
    res.status(201).json({ order });
  } catch (err) {
    console.error('Order submit error:', err);
    res.status(500).json({
      error: 'Something went wrong while saving your order. Please try again or contact us on WhatsApp.',
    });
  }
});

app.post('/api/contact', async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete your name, phone number, and message.' });
    return;
  }
  try {
    const message = await createContactMessage(parsed.data);
    res.status(201).json({ message });
  } catch (err) {
    console.error('Contact message error:', err);
    res.status(500).json({ error: 'Unable to send your message right now.' });
  }
});

// Admin authentication endpoints (password-only, never stored in frontend)
app.get('/api/admin/session', async (req, res) => {
  try {
    const token = extractBearerToken(req.headers.authorization);
    const verified = verifySessionToken(token);
    const envConfigured = Boolean(getEnvAdminPassword());
    const storedHash = envConfigured ? null : await getAdminPasswordHash();
    const setupRequired = !envConfigured && !storedHash;

    res.json({
      authenticated: verified.valid,
      setupRequired,
      authSource: envConfigured ? 'env' : storedHash ? 'claimed' : 'unclaimed',
      supabaseConnected: isSupabaseConfigured(),
    });
  } catch (err) {
    console.error('Session check error:', err);
    res.status(500).json({ error: 'Unable to verify admin session.' });
  }
});

// One-time secure admin claim when ADMIN_PASSWORD env var is not yet configured
app.post('/api/admin/setup', async (req, res) => {
  const parsed = z
    .object({ password: z.string().min(6, 'Password must be at least 6 characters.').max(128) })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password.' });
    return;
  }
  try {
    if (getEnvAdminPassword()) {
      res.status(403).json({
        error: 'Admin password is already managed by the server environment.',
      });
      return;
    }
    const existing = await getAdminPasswordHash();
    if (existing) {
      res.status(403).json({
        error: 'Admin password has already been claimed. Please sign in.',
      });
      return;
    }

    const hash = hashPassword(parsed.data.password);
    await saveAdminPasswordHash(hash);
    const session = createSessionToken();
    res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt,
      authenticated: true,
    });
  } catch (err) {
    console.error('Admin setup error:', err);
    res.status(500).json({ error: 'Unable to configure admin password right now.' });
  }
});

app.post('/api/admin/login', async (req, res) => {
  const clientKey = getClientKey(req);
  const limit = checkLoginRateLimit(clientKey);
  if (!limit.allowed) {
    res.status(429).json({
      error: `Too many login attempts. Please wait ${limit.retryAfterSec ?? 60} seconds and try again.`,
    });
    return;
  }

  const parsed = z.object({ password: z.string().min(1).max(128) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter the admin password.' });
    return;
  }

  try {
    const envPassword = getEnvAdminPassword();
    let valid = false;

    if (envPassword) {
      valid = verifyConstantTimeString(parsed.data.password, envPassword);
    } else {
      const storedHash = await getAdminPasswordHash();
      if (!storedHash) {
        res.status(409).json({
          error: 'No admin password has been set yet. Please complete first-time setup.',
          setupRequired: true,
        });
        return;
      }
      valid = verifyPasswordHash(parsed.data.password, storedHash);
    }

    if (!valid) {
      recordFailedLogin(clientKey);
      res.status(401).json({ error: 'Incorrect password. Please try again.' });
      return;
    }

    clearFailedLogins(clientKey);
    const session = createSessionToken();
    res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      authenticated: true,
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

app.post('/api/admin/logout', (req, res) => {
  revokeSessionToken(extractBearerToken(req.headers.authorization));
  res.json({ ok: true });
});

// Protected admin overview & CRUD endpoints
app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  try {
    const [products, categories, orders, messages, settings] = await Promise.all([
      listProducts(),
      listCategories(),
      listOrders(),
      listContactMessages(),
      getStoreSettings(),
    ]);
    res.json({
      products,
      categories,
      orders,
      messages,
      settings,
      supabaseConnected: isSupabaseConfigured(),
      supabaseStatus: getSupabaseStatus(),
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'Unable to load dashboard data.' });
  }
});

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required product fields accurately.' });
    return;
  }
  try {
    const product = await createProduct({
      ...parsed.data,
      visual_variant: parsed.data.visual_variant as ProductVisualVariant | undefined,
      stock_status: parsed.data.stock_status as StockStatus | undefined,
    });
    res.status(201).json({ product });
  } catch (err) {
    console.error('Product create error:', err);
    res.status(500).json({ error: 'Unable to create product.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product update payload.' });
    return;
  }
  try {
    const product = await updateProduct(String(req.params.id), {
      ...parsed.data,
      visual_variant: parsed.data.visual_variant as ProductVisualVariant | undefined,
      stock_status: parsed.data.stock_status as StockStatus | undefined,
    });
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product });
  } catch (err) {
    console.error('Product update error:', err);
    res.status(500).json({ error: 'Unable to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await deleteProduct(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Product delete error:', err);
    res.status(500).json({ error: 'Unable to delete product.' });
  }
});

app.post('/api/admin/upload', requireAdmin, async (req, res) => {
  const parsed = z
    .object({
      dataUrl: z.string().min(30).max(3200000),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please select a valid image under 2 MB.' });
    return;
  }

  const match = parsed.data.dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
    return;
  }

  const mimeType = match[1] as 'image/jpeg' | 'image/png' | 'image/webp';
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 2 * 1024 * 1024) {
    res.status(400).json({ error: 'Image must be smaller than 2 MB.' });
    return;
  }

  try {
    const stored = await storeProductImage(buffer, mimeType);
    res.status(201).json(stored);
  } catch (err) {
    console.error('Image upload error:', err);
    res.status(500).json({ error: 'Unable to upload image.' });
  }
});

app.post('/api/admin/categories', requireAdmin, async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid category name.' });
    return;
  }
  try {
    const category = await createCategory(parsed.data);
    res.status(201).json({ category });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to create category.';
    res.status(400).json({ error: message });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid category name.' });
    return;
  }
  try {
    const category = await updateCategory(String(req.params.id), parsed.data);
    if (!category) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ category });
  } catch (err) {
    console.error('Category update error:', err);
    res.status(500).json({ error: 'Unable to update category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await deleteCategory(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Category delete error:', err);
    res.status(500).json({ error: 'Unable to delete category.' });
  }
});

app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  const parsed = orderStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }
  try {
    const order = await updateOrderStatus(
      String(req.params.id),
      parsed.data.status as OrderStatus,
    );
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order });
  } catch (err) {
    console.error('Order status update error:', err);
    res.status(500).json({ error: 'Unable to update order status.' });
  }
});

app.delete('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await deleteOrder(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Order delete error:', err);
    res.status(500).json({ error: 'Unable to delete order.' });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please check your store settings values.' });
    return;
  }
  try {
    const settings = await updateStoreSettings(parsed.data);
    res.json({ settings });
  } catch (err) {
    console.error('Settings update error:', err);
    res.status(500).json({ error: 'Unable to update store settings.' });
  }
});

// Unknown API routes return JSON 404
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Frontend hosting (Vite middleware in dev, dist/ in production)
const PORT = Number(process.env.PORT) || 3000;

async function start() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nana Quame Sports server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
