import crypto from 'crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Category,
  ContactMessage,
  OrderRecord,
  OrderStatus,
  Product,
  ProductVisualVariant,
  StockStatus,
  StoreSettings,
} from '../src/types';
import {
  SEED_CATEGORIES,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
} from './seed';

function normalizeSupabaseUrl(raw: string): string {
  return raw
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');
}

const rawSupabaseUrl =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  '';
const supabaseUrl = rawSupabaseUrl ? normalizeSupabaseUrl(rawSupabaseUrl) : '';

const supabaseAnonKey = (
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ''
).trim();

const supabaseServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

const supabaseAdmin: SupabaseClient | null =
  supabaseUrl && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const supabasePublic: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const readClient: SupabaseClient | null = supabaseAdmin || supabasePublic;

let lastPermissionError = false;

export function isSupabaseConfigured(): boolean {
  return Boolean(readClient);
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(supabaseAdmin);
}

export function getSupabaseStatus(): {
  connected: boolean;
  adminWriteReady: boolean;
  needsGrants: boolean;
} {
  return {
    connected: Boolean(readClient),
    adminWriteReady: Boolean(supabaseAdmin),
    needsGrants: lastPermissionError,
  };
}

function isPermissionDeniedError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === '42501' ||
    Boolean(error.message?.toLowerCase().includes('permission denied'))
  );
}

// In-memory store used cleanly when Supabase keys or grants are not yet completed
const memory = {
  categories: structuredClone(SEED_CATEGORIES) as Category[],
  products: structuredClone(SEED_PRODUCTS) as Product[],
  orders: structuredClone(SEED_ORDERS) as OrderRecord[],
  messages: [] as ContactMessage[],
  settings: structuredClone(SEED_SETTINGS) as StoreSettings,
  adminPasswordHash: null as string | null,
};

function computeStockStatus(stock: number, requested?: StockStatus): StockStatus {
  if (stock <= 0) return 'Out of Stock';
  if (requested === 'Out of Stock') return 'Out of Stock';
  if (requested === 'Low Stock' || stock <= 7) return 'Low Stock';
  return 'In Stock';
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `cat-${Date.now()}`
  );
}

export async function getAdminPasswordHash(): Promise<string | null> {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('admin_credentials')
      .select('password_hash')
      .eq('id', 'primary')
      .maybeSingle();
    if (error) {
      console.error('Supabase admin_credentials read error:', error.message);
      return null;
    }
    return data?.password_hash ?? null;
  }
  return memory.adminPasswordHash;
}

export async function saveAdminPasswordHash(hash: string): Promise<void> {
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin.from('admin_credentials').upsert(
      {
        id: 'primary',
        password_hash: hash,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    );
    if (error) throw new Error('Unable to save admin credentials.');
    return;
  }
  memory.adminPasswordHash = hash;
}

export async function listCategories(): Promise<Category[]> {
  if (readClient) {
    const { data, error } = await readClient
      .from('categories')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && data) {
      lastPermissionError = false;
      return data as Category[];
    }
    if (isPermissionDeniedError(error)) {
      lastPermissionError = true;
      console.warn('Supabase categories grant required (42501); using starter categories.');
      return [...memory.categories];
    }
    if (error) {
      console.error('Supabase categories read error:', error.message);
      return [...memory.categories];
    }
  }
  return [...memory.categories];
}

export async function createCategory(input: {
  name: string;
  description: string;
}): Promise<Category> {
  const newCat: Category = {
    id: `cat-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    slug: slugify(input.name),
    description: input.description.trim(),
    created_at: new Date().toISOString(),
  };

  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .insert({
        name: newCat.name,
        slug: newCat.slug,
        description: newCat.description,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as Category;
  }

  if (
    memory.categories.some(
      (c) => c.name.toLowerCase() === newCat.name.toLowerCase(),
    )
  ) {
    throw new Error('A category with this name already exists.');
  }
  memory.categories.push(newCat);
  return newCat;
}

export async function updateCategory(
  id: string,
  input: { name: string; description: string },
): Promise<Category | null> {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .update({
        name: input.name.trim(),
        slug: slugify(input.name),
        description: input.description.trim(),
      })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Category) ?? null;
  }

  const idx = memory.categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const prevName = memory.categories[idx].name;
  const updated: Category = {
    ...memory.categories[idx],
    name: input.name.trim(),
    slug: slugify(input.name),
    description: input.description.trim(),
  };
  memory.categories[idx] = updated;
  if (prevName !== updated.name) {
    memory.products = memory.products.map((p) =>
      p.category === prevName ? { ...p, category: updated.name } : p,
    );
  }
  return updated;
}

export async function deleteCategory(id: string): Promise<boolean> {
  if (supabaseAdmin) {
    const { error, count } = await supabaseAdmin
      .from('categories')
      .delete({ count: 'exact' })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  }

  const idx = memory.categories.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  memory.categories.splice(idx, 1);
  return true;
}

export async function listProducts(filters?: {
  category?: string;
  search?: string;
  featured?: boolean;
}): Promise<Product[]> {
  let rows: Product[] | null = null;

  if (readClient) {
    let query = readClient
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (filters?.category && filters.category !== 'All') {
      query = query.eq('category', filters.category);
    }
    if (filters?.featured) {
      query = query.eq('featured', true);
    }
    const { data, error } = await query;
    if (!error && data) {
      lastPermissionError = false;
      rows = data as Product[];
    } else if (isPermissionDeniedError(error)) {
      lastPermissionError = true;
      console.warn('Supabase products grant required (42501); using starter catalog.');
    } else if (error) {
      console.error('Supabase products read error:', error.message);
    }
  }

  if (rows === null) {
    rows = [...memory.products];
    if (filters?.category && filters.category !== 'All') {
      rows = rows.filter(
        (p) => p.category.toLowerCase() === filters.category!.toLowerCase(),
      );
    }
    if (filters?.featured) {
      rows = rows.filter((p) => p.featured);
    }
  }

  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    rows = rows.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }
  return rows;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  visual_variant?: ProductVisualVariant;
  stock: number;
  stock_status?: StockStatus;
  sizes: string[];
  colors: string[];
  featured: boolean;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const ts = new Date().toISOString();
  const status = computeStockStatus(input.stock, input.stock_status);
  const visual: ProductVisualVariant = input.image_url
    ? 'photo'
    : input.visual_variant || 'jersey-navy';

  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('products')
      .insert({
        name: input.name.trim(),
        description: input.description.trim(),
        price: input.price,
        category: input.category.trim(),
        image_url: input.image_url.trim(),
        visual_variant: visual,
        stock: input.stock,
        stock_status: status,
        sizes: input.sizes,
        colors: input.colors,
        featured: input.featured,
        created_at: ts,
        updated_at: ts,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as Product;
  }

  const created: Product = {
    id: `prod-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    description: input.description.trim(),
    price: input.price,
    category: input.category.trim(),
    image_url: input.image_url.trim(),
    visual_variant: visual,
    stock: input.stock,
    stock_status: status,
    sizes: input.sizes,
    colors: input.colors,
    featured: input.featured,
    created_at: ts,
    updated_at: ts,
  };
  memory.products.unshift(created);
  return created;
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>,
): Promise<Product | null> {
  const ts = new Date().toISOString();
  if (supabaseAdmin) {
    const { data: existing } = await supabaseAdmin
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (!existing) return null;
    const stock = input.stock ?? (existing as Product).stock;
    const status = computeStockStatus(
      stock,
      input.stock_status ?? (existing as Product).stock_status,
    );
    const nextImage = input.image_url ?? (existing as Product).image_url;
    const { data, error } = await supabaseAdmin
      .from('products')
      .update({
        name: input.name !== undefined ? input.name.trim() : existing.name,
        description:
          input.description !== undefined
            ? input.description.trim()
            : existing.description,
        price: input.price ?? existing.price,
        category:
          input.category !== undefined ? input.category.trim() : existing.category,
        image_url: nextImage,
        visual_variant:
          input.visual_variant ?? (nextImage ? 'photo' : existing.visual_variant),
        stock,
        stock_status: status,
        sizes: input.sizes ?? existing.sizes,
        colors: input.colors ?? existing.colors,
        featured: input.featured ?? existing.featured,
        updated_at: ts,
      })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Product) ?? null;
  }

  const idx = memory.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const existing = memory.products[idx];
  const stock = input.stock ?? existing.stock;
  const nextImage =
    input.image_url !== undefined ? input.image_url.trim() : existing.image_url;
  const updated: Product = {
    ...existing,
    ...input,
    name: input.name !== undefined ? input.name.trim() : existing.name,
    description:
      input.description !== undefined
        ? input.description.trim()
        : existing.description,
    category:
      input.category !== undefined ? input.category.trim() : existing.category,
    image_url: nextImage,
    visual_variant:
      input.visual_variant ?? (nextImage ? 'photo' : existing.visual_variant),
    stock,
    stock_status: computeStockStatus(
      stock,
      input.stock_status ?? existing.stock_status,
    ),
    updated_at: ts,
  };
  memory.products[idx] = updated;
  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (supabaseAdmin) {
    const { error, count } = await supabaseAdmin
      .from('products')
      .delete({ count: 'exact' })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  }

  const idx = memory.products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  memory.products.splice(idx, 1);
  return true;
}

export async function createOrder(input: {
  customer_name: string;
  phone: string;
  location: string;
  town_city: string;
  region: string;
  delivery_address: string;
  delivery_method: string;
  product_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  size: string;
  color: string;
  jersey_player_name: string;
  jersey_number: string;
  team_name: string;
  team_player_count: number | null;
  additional_notes: string;
}): Promise<OrderRecord> {
  const code = `NQS-${Math.floor(1000 + crypto.randomInt(0, 9000))}`;
  const total_price = Number((input.unit_price * input.quantity).toFixed(2));
  const ts = new Date().toISOString();

  const payload = {
    order_code: code,
    ...input,
    total_price,
    status: 'Pending' as OrderStatus,
    created_at: ts,
  };

  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as OrderRecord;
  }

  if (supabasePublic) {
    // Public insert works with anon role once INSERT grant + RLS policy are enabled
    const { error } = await supabasePublic.from('orders').insert(payload);
    if (!error) {
      lastPermissionError = false;
      const saved: OrderRecord = {
        id: `ord-${crypto.randomUUID().slice(0, 8)}`,
        ...payload,
      };
      memory.orders.unshift(saved);
      return saved;
    }
    if (isPermissionDeniedError(error)) {
      lastPermissionError = true;
      console.warn('Supabase orders insert grant required (42501); saved in server session memory.');
    } else {
      console.error('Supabase orders insert error:', error.message);
    }
  }

  const order: OrderRecord = {
    id: `ord-${crypto.randomUUID().slice(0, 8)}`,
    ...payload,
  };
  memory.orders.unshift(order);
  return order;
}

export async function listOrders(): Promise<OrderRecord[]> {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as OrderRecord[];
  }
  return [...memory.orders];
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<OrderRecord | null> {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as OrderRecord) ?? null;
  }
  const idx = memory.orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  memory.orders[idx] = { ...memory.orders[idx], status };
  return memory.orders[idx];
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (supabaseAdmin) {
    const { error, count } = await supabaseAdmin
      .from('orders')
      .delete({ count: 'exact' })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  }
  const idx = memory.orders.findIndex((o) => o.id === id);
  if (idx === -1) return false;
  memory.orders.splice(idx, 1);
  return true;
}

export async function createContactMessage(input: {
  name: string;
  phone: string;
  email: string;
  message: string;
}): Promise<ContactMessage> {
  const ts = new Date().toISOString();
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('contact_messages')
      .insert({ ...input, created_at: ts })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as ContactMessage;
  }

  if (supabasePublic) {
    const { error } = await supabasePublic
      .from('contact_messages')
      .insert({ ...input, created_at: ts });
    if (isPermissionDeniedError(error)) {
      lastPermissionError = true;
    }
  }

  const record: ContactMessage = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    ...input,
    created_at: ts,
  };
  memory.messages.unshift(record);
  return record;
}

export async function listContactMessages(): Promise<ContactMessage[]> {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as ContactMessage[];
  }
  return [...memory.messages];
}

export async function getStoreSettings(): Promise<StoreSettings> {
  if (readClient) {
    const { data, error } = await readClient
      .from('store_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();
    if (!error && data) {
      lastPermissionError = false;
      return data as StoreSettings;
    }
    if (isPermissionDeniedError(error)) {
      lastPermissionError = true;
    } else if (error) {
      console.error('Supabase settings read error:', error.message);
    }
  }
  return { ...memory.settings };
}

export async function updateStoreSettings(
  input: Partial<Omit<StoreSettings, 'id' | 'updated_at'>>,
): Promise<StoreSettings> {
  const ts = new Date().toISOString();
  if (supabaseAdmin) {
    const current = await getStoreSettings();
    const merged: StoreSettings = {
      ...current,
      ...input,
      id: 'default',
      updated_at: ts,
    };
    const { data, error } = await supabaseAdmin
      .from('store_settings')
      .upsert(merged, { onConflict: 'id' })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as StoreSettings;
  }

  memory.settings = {
    ...memory.settings,
    ...input,
    id: 'default',
    updated_at: ts,
  };
  return { ...memory.settings };
}

export async function storeProductImage(
  buffer: Buffer,
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp',
): Promise<{ url: string; storage: 'supabase' | 'inline' }> {
  if (supabaseAdmin) {
    const ext =
      mimeType === 'image/png'
        ? 'png'
        : mimeType === 'image/webp'
          ? 'webp'
          : 'jpg';
    const fileName = `products/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const { error } = await supabaseAdmin.storage
      .from('product-images')
      .upload(fileName, buffer, { contentType: mimeType, upsert: false });
    if (!error) {
      const { data } = supabaseAdmin.storage
        .from('product-images')
        .getPublicUrl(fileName);
      return { url: data.publicUrl, storage: 'supabase' };
    }
    console.warn(
      'Supabase storage upload warning, using inline fallback:',
      error.message,
    );
  }
  const base64 = buffer.toString('base64');
  return { url: `data:${mimeType};base64,${base64}`, storage: 'inline' };
}
