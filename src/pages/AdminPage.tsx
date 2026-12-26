import {
  Check,
  ExternalLink,
  FolderKanban,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ProductVisual } from '../components/ProductVisual';
import { buildWhatsAppDirectUrl, formatGHS, formatShortDate } from '../lib/format';
import type {
  Category,
  ContactMessage,
  OrderRecord,
  OrderStatus,
  Product,
  ProductVisualVariant,
  StockStatus,
  StoreSettings,
} from '../types';

type AdminTab = 'products' | 'categories' | 'orders' | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Completed',
  'Cancelled',
];

const VISUAL_VARIANTS: { label: string; value: ProductVisualVariant }[] = [
  { label: 'Uploaded Photo', value: 'photo' },
  { label: 'Jersey — Navy', value: 'jersey-navy' },
  { label: 'Jersey — Red', value: 'jersey-red' },
  { label: 'Jersey — White', value: 'jersey-white' },
  { label: 'Jersey — Striped', value: 'jersey-blue-stripe' },
  { label: 'Jersey — Goalkeeper', value: 'jersey-gk' },
  { label: 'Boots — Black', value: 'boots-black' },
  { label: 'Boots — Yellow', value: 'boots-yellow' },
  { label: 'Ball — Match/Academy', value: 'ball-academy' },
  { label: 'Ball — Training', value: 'ball-training' },
  { label: 'Goalkeeper Gloves', value: 'gloves' },
  { label: 'Football Socks', value: 'socks' },
  { label: 'Shin Guards', value: 'shin-guards' },
  { label: 'Training Cones', value: 'cones' },
  { label: 'Training Bib', value: 'bibs' },
  { label: 'Sports Bag', value: 'bag' },
  { label: 'Football Pump', value: 'pump' },
  { label: 'Team Kit Set', value: 'team-kit' },
  { label: 'Goal Net', value: 'net' },
];

interface AdminPageProps {
  onStorefrontUpdated: () => void;
}

export function AdminPage({ onStorefrontUpdated }: AdminPageProps) {
  // Keep admin token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string>('');
  const [checkingSession, setCheckingSession] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<{
    connected: boolean;
    adminWriteReady: boolean;
    needsGrants: boolean;
  } | null>(null);

  // Auth form states
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard states
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [loadingData, setLoadingData] = useState(false);
  const [dashboardError, setDashboardError] = useState('');
  const [notice, setNotice] = useState('');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);

  // Product modal / search / inline delete
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | 'new' | null>(null);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null);

  // Product form fields
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pCategory, setPCategory] = useState('Jerseys');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pVariant, setPVariant] = useState<ProductVisualVariant>('photo');
  const [pStock, setPStock] = useState('10');
  const [pStockStatus, setPStockStatus] = useState<StockStatus>('In Stock');
  const [pSizes, setPSizes] = useState('S, M, L, XL, XXL');
  const [pColors, setPColors] = useState('');
  const [pFeatured, setPFeatured] = useState(false);
  const [pUploading, setPUploading] = useState(false);
  const [pSaving, setPSaving] = useState(false);
  const [pError, setPError] = useState('');

  // Category form states
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catSaving, setCatSaving] = useState(false);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<Partial<StoreSettings>>({});
  const [savingSettings, setSavingSettings] = useState(false);

  const showNotice = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(''), 3000);
  };

  const authHeaders = useCallback(
    (bearer = token) => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearer}`,
    }),
    [token],
  );

  const checkSession = useCallback(async () => {
    setCheckingSession(true);
    try {
      const res = await fetch('/api/admin/session');
      const data = await res.json();
      setSetupRequired(Boolean(data.setupRequired));
      setSupabaseConnected(Boolean(data.supabaseConnected));
    } catch {
      setAuthError('Unable to reach the server. Please refresh and try again.');
    } finally {
      setCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const loadOverview = useCallback(
    async (bearer: string) => {
      setLoadingData(true);
      setDashboardError('');
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${bearer}` },
        });
        if (res.status === 401) {
          setToken('');
          setAuthError('Your session expired. Please sign in again.');
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load dashboard.');
        setProducts(data.products || []);
        setCategories(data.categories || []);
        setOrders(data.orders || []);
        setMessages(data.messages || []);
        setSettings(data.settings || null);
        setSettingsForm(data.settings || {});
        setSupabaseConnected(Boolean(data.supabaseConnected));
        if (data.supabaseStatus) setSupabaseStatus(data.supabaseStatus);
      } catch (err) {
        setDashboardError(
          err instanceof Error ? err.message : 'Unable to load dashboard data.',
        );
      } finally {
        setLoadingData(false);
      }
    },
    [],
  );

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 6) {
      setAuthError('Choose a password with at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Setup failed.');
      setSetupRequired(false);
      setPassword('');
      setConfirmPassword('');
      setToken(data.token);
      await loadOverview(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to complete setup.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!password) {
      setAuthError('Please enter your admin password.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.setupRequired) setSetupRequired(true);
        throw new Error(data.error || 'Incorrect password.');
      }
      setPassword('');
      setToken(data.token);
      await loadOverview(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: authHeaders(),
      });
    } finally {
      setToken('');
      setPassword('');
      setAuthError('');
    }
  };

  const openNewProduct = () => {
    setEditingProduct('new');
    setPName('');
    setPDesc('');
    setPPrice('');
    setPCategory(categories[0]?.name || 'Jerseys');
    setPImageUrl('');
    setPVariant('photo');
    setPStock('10');
    setPStockStatus('In Stock');
    setPSizes('S, M, L, XL, XXL');
    setPColors('');
    setPFeatured(false);
    setPError('');
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setPName(p.name);
    setPDesc(p.description);
    setPPrice(String(p.price));
    setPCategory(p.category);
    setPImageUrl(p.image_url);
    setPVariant(p.visual_variant || (p.image_url ? 'photo' : 'jersey-navy'));
    setPStock(String(p.stock));
    setPStockStatus(p.stock_status);
    setPSizes(p.sizes.join(', '));
    setPColors(p.colors.join(', '));
    setPFeatured(p.featured);
    setPError('');
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPError('Please choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPError('Image file must be smaller than 2 MB.');
      return;
    }

    setPError('');
    setPUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setPImageUrl(data.url);
      setPVariant('photo');
      showNotice(
        data.storage === 'supabase'
          ? 'Image uploaded to Supabase Storage.'
          : 'Image uploaded successfully.',
      );
    } catch (err) {
      setPError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setPUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pSaving) return;
    setPError('');

    const payload = {
      name: pName.trim(),
      description: pDesc.trim(),
      price: Number(pPrice),
      category: pCategory.trim(),
      image_url: pImageUrl.trim(),
      visual_variant: pImageUrl.trim() ? 'photo' : pVariant,
      stock: Number(pStock),
      stock_status: pStockStatus,
      sizes: pSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: pColors
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      featured: pFeatured,
    };

    if (!payload.name || !payload.description || Number.isNaN(payload.price) || payload.price < 0) {
      setPError('Please enter a valid product name, description, and price.');
      return;
    }

    setPSaving(true);
    try {
      const isNew = editingProduct === 'new';
      const url = isNew
        ? '/api/admin/products'
        : `/api/admin/products/${(editingProduct as Product).id}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save product.');
      setEditingProduct(null);
      await loadOverview(token);
      onStorefrontUpdated();
      showNotice(isNew ? 'Product added.' : 'Product updated.');
    } catch (err) {
      setPError(err instanceof Error ? err.message : 'Could not save product.');
    } finally {
      setPSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Unable to delete product.');
      setConfirmDeleteProdId(null);
      await loadOverview(token);
      onStorefrontUpdated();
      showNotice('Product deleted.');
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim() || catSaving) return;
    setCatSaving(true);
    setDashboardError('');
    try {
      const url = editingCatId
        ? `/api/admin/categories/${editingCatId}`
        : '/api/admin/categories';
      const res = await fetch(url, {
        method: editingCatId ? 'PUT' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ name: catName.trim(), description: catDesc.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save category.');
      setCatName('');
      setCatDesc('');
      setEditingCatId(null);
      await loadOverview(token);
      onStorefrontUpdated();
      showNotice(editingCatId ? 'Category updated.' : 'Category added.');
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Category save failed.');
    } finally {
      setCatSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Could not delete category.');
      await loadOverview(token);
      onStorefrontUpdated();
      showNotice('Category deleted.');
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Could not update status.');
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
      );
      showNotice(`Order marked as ${status}.`);
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Could not delete order.');
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showNotice('Order removed.');
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingSettings) return;
    setSavingSettings(true);
    setDashboardError('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          business_name: settingsForm.business_name,
          whatsapp_number: settingsForm.whatsapp_number,
          location: settingsForm.location,
          description: settingsForm.description,
          email: settingsForm.email || '',
          instagram_url: settingsForm.instagram_url || '',
          facebook_url: settingsForm.facebook_url || '',
          tiktok_url: settingsForm.tiktok_url || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save settings.');
      setSettings(data.settings);
      setSettingsForm(data.settings);
      onStorefrontUpdated();
      showNotice('Store settings saved.');
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSavingSettings(false);
    }
  };

  // Unauthenticated view: clean password-only login (or first-time secure setup)
  if (!token) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-sm p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-nq-navy text-nq-yellow flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Admin Dashboard
            </h1>
            <p className="text-sm text-slate-600">
              {checkingSession
                ? 'Checking security status...'
                : setupRequired
                  ? 'First-time setup: create the administrator password for Nana Quame Sports.'
                  : 'Enter your administrator password to manage products, orders, and settings.'}
            </p>
          </div>

          {authError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800" role="alert">
              {authError}
            </div>
          )}

          {checkingSession ? (
            <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
          ) : setupRequired ? (
            <form onSubmit={handleSetupSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Create Admin Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new admin password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-lg bg-nq-yellow text-nq-navy text-sm font-extrabold hover:bg-nq-yellow-hover transition-colors disabled:opacity-50 cursor-pointer"
              >
                {authLoading ? 'Saving Password...' : 'Set Password & Open Dashboard'}
              </button>
              <p className="text-xs text-slate-500 text-center">
                Stored securely as a salted hash on the server. Never exposed in browser code.
              </p>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-password-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-password-input"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-lg bg-nq-blue text-white text-sm font-extrabold hover:bg-nq-navy transition-colors disabled:opacity-50 cursor-pointer"
              >
                {authLoading ? 'Signing In...' : 'Login'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;

  const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof Package; count?: number }[] = [
    { id: 'products', label: 'Products', icon: Package, count: products.length },
    { id: 'categories', label: 'Categories', icon: FolderKanban, count: categories.length },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, count: orders.length },
    { id: 'settings', label: 'Store Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              {settings?.business_name || 'Nana Quame Sports'}
              {' · '}
              {supabaseStatus?.adminWriteReady
                ? 'Connected to Supabase (full read & write)'
                : supabaseStatus?.needsGrants
                  ? 'Supabase linked — run GRANT SQL in Supabase SQL Editor to enable live table access'
                  : supabaseConnected
                    ? 'Connected to Supabase (add SUPABASE_SERVICE_ROLE_KEY for admin writes)'
                    : 'Preview server mode (configure Supabase env vars for production)'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Total Products</p>
            <p className="text-2xl font-extrabold text-nq-blue font-mono tabular-nums mt-1">
              {products.length}
            </p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Categories</p>
            <p className="text-2xl font-extrabold text-nq-blue font-mono tabular-nums mt-1">
              {categories.length}
            </p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Total Orders</p>
            <p className="text-2xl font-extrabold text-nq-blue font-mono tabular-nums mt-1">
              {orders.length}
            </p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Pending Orders</p>
            <p className="text-2xl font-extrabold text-amber-700 font-mono tabular-nums mt-1">
              {pendingOrdersCount}
            </p>
          </div>
        </div>

        {notice && (
          <div className="mb-5 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 font-semibold flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{notice}</span>
          </div>
        )}
        {dashboardError && (
          <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 font-medium">
            {dashboardError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-nq-blue text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-nq-blue hover:text-nq-blue'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        active ? 'text-nq-yellow' : 'text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Main Workspace */}
          <main className="lg:col-span-9 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
            {loadingData ? (
              <div className="space-y-4 py-8">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-14 rounded-lg bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : activeTab === 'products' ? (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Filter products..."
                      className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={openNewProduct}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-nq-yellow text-nq-navy text-sm font-extrabold hover:bg-nq-yellow-hover transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Product</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                        <th className="py-3 pr-4">Product</th>
                        <th className="py-3 pr-4">Category</th>
                        <th className="py-3 pr-4">Price</th>
                        <th className="py-3 pr-4">Stock</th>
                        <th className="py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <div className="w-12 h-10 rounded-md overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                <ProductVisual
                                  imageUrl={p.image_url}
                                  variant={p.visual_variant}
                                  alt={p.name}
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 truncate max-w-[220px]">
                                  {p.name}
                                </p>
                                {p.featured && (
                                  <span className="inline-flex items-center gap-1 text-xs text-amber-700 font-semibold">
                                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                    Featured
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">
                            {p.category}
                          </td>
                          <td className="py-3 pr-4 font-bold text-nq-blue font-mono tabular-nums whitespace-nowrap">
                            {formatGHS(p.price)}
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <span className="font-mono tabular-nums text-slate-800 font-semibold">
                              {p.stock}
                            </span>
                            <span className="text-xs text-slate-500 ml-1.5">
                              ({p.stock_status})
                            </span>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            {confirmDeleteProdId === p.id ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(p.id)}
                                  className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProdId(null)}
                                  className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditProduct(p)}
                                  className="p-2 rounded-lg text-slate-600 hover:text-nq-blue hover:bg-blue-50 cursor-pointer"
                                  aria-label={`Edit ${p.name}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProdId(p.id)}
                                  className="p-2 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                  aria-label={`Delete ${p.name}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredProducts.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-500">
                      No products found.
                    </p>
                  )}
                </div>
              </div>
            ) : activeTab === 'categories' ? (
              <div className="space-y-6">
                <form
                  onSubmit={handleSaveCategory}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-3"
                >
                  <h2 className="text-sm font-extrabold text-slate-900">
                    {editingCatId ? 'Edit Category' : 'Add Category'}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="Category name (e.g. Futsal Gear)"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                    />
                    <input
                      type="text"
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      placeholder="Short description"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={catSaving}
                      className="px-4 py-2 rounded-lg bg-nq-blue text-white text-xs font-bold hover:bg-nq-navy cursor-pointer disabled:opacity-50"
                    >
                      {catSaving
                        ? 'Saving...'
                        : editingCatId
                          ? 'Update Category'
                          : 'Add Category'}
                    </button>
                    {editingCatId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(null);
                          setCatName('');
                          setCatDesc('');
                        }}
                        className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <ul className="divide-y divide-slate-200">
                  {categories.map((cat) => (
                    <li
                      key={cat.id}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900">{cat.name}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {cat.description || 'No description'}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setCatName(cat.name);
                            setCatDesc(cat.description);
                          }}
                          className="p-2 rounded-lg text-slate-600 hover:text-nq-blue hover:bg-blue-50 cursor-pointer"
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-2 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete ${cat.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : activeTab === 'orders' ? (
              <div className="space-y-6">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Customer Orders
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update fulfillment statuses and contact customers directly on WhatsApp.
                  </p>
                </div>

                {orders.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    No customer orders recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                          <th className="py-3 pr-4">Ref / Date</th>
                          <th className="py-3 pr-4">Customer</th>
                          <th className="py-3 pr-4">Product</th>
                          <th className="py-3 pr-4">Total</th>
                          <th className="py-3 pr-4">Status</th>
                          <th className="py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {orders.map((order) => (
                          <tr key={order.id} className="align-top">
                            <td className="py-3 pr-4 whitespace-nowrap">
                              <p className="font-mono font-bold text-slate-900 text-xs">
                                {order.order_code}
                              </p>
                              <p className="text-xs text-slate-500">
                                {formatShortDate(order.created_at)}
                              </p>
                            </td>
                            <td className="py-3 pr-4 min-w-[160px]">
                              <p className="font-bold text-slate-900">
                                {order.customer_name}
                              </p>
                              <p className="text-xs text-slate-600 font-mono">
                                {order.phone}
                              </p>
                              <p className="text-xs text-slate-500">
                                {[order.location, order.region].filter(Boolean).join(', ')}
                              </p>
                            </td>
                            <td className="py-3 pr-4 min-w-[180px]">
                              <p className="font-semibold text-slate-900">
                                {order.product_name}
                              </p>
                              <p className="text-xs text-slate-500">
                                Qty: {order.quantity}
                                {order.size ? ` · Size: ${order.size}` : ''}
                              </p>
                              {(order.jersey_player_name || order.jersey_number) && (
                                <p className="text-xs text-nq-royal font-medium">
                                  Print: {order.jersey_player_name} #{order.jersey_number}
                                </p>
                              )}
                            </td>
                            <td className="py-3 pr-4 font-bold text-nq-blue font-mono tabular-nums whitespace-nowrap">
                              {formatGHS(order.total_price)}
                            </td>
                            <td className="py-3 pr-4 whitespace-nowrap">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleOrderStatusChange(
                                    order.id,
                                    e.target.value as OrderStatus,
                                  )
                                }
                                aria-label={`Order status for ${order.order_code}`}
                                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-nq-royal focus:outline-none"
                              >
                                {ORDER_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <a
                                  href={buildWhatsAppDirectUrl(
                                    order.phone,
                                    `Hello ${order.customer_name}, regarding your Nana Quame Sports order ${order.order_code} (${order.product_name}), status is now: ${order.status}.`,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100"
                                  title="Chat with customer on WhatsApp"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>WA</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteOrder(order.id)}
                                  className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                  aria-label={`Delete order ${order.order_code}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {messages.length > 0 && (
                  <div className="pt-6 border-t border-slate-200 space-y-3">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Recent Contact Inquiries ({messages.length})
                    </h3>
                    <div className="space-y-2.5">
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-slate-900">
                              {m.name} · <span className="font-mono text-xs text-nq-blue">{m.phone}</span>
                            </p>
                            <span className="text-xs text-slate-500">
                              {formatShortDate(m.created_at)}
                            </span>
                          </div>
                          <p className="text-slate-600">{m.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSaveSettings} className="space-y-5 max-w-xl">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Store Settings
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Changes update the website navigation, footer, and WhatsApp links immediately.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Business Name
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.business_name || ''}
                      onChange={(e) =>
                        setSettingsForm((s) => ({ ...s, business_name: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-nq-royal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.whatsapp_number || ''}
                      onChange={(e) =>
                        setSettingsForm((s) => ({ ...s, whatsapp_number: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-mono focus:border-nq-royal focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Location / Service Area
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.location || ''}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, location: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-nq-royal focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Store Description
                  </label>
                  <textarea
                    rows={3}
                    value={settingsForm.description || ''}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, description: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-nq-royal focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Contact Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={settingsForm.email || ''}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, email: e.target.value }))
                    }
                    placeholder="info@nanaquamesports.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-nq-royal focus:outline-none"
                  />
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-3">
                  <p className="text-xs font-bold text-slate-800">Social Media Links (Optional)</p>
                  <input
                    type="url"
                    value={settingsForm.instagram_url || ''}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, instagram_url: e.target.value }))
                    }
                    placeholder="https://instagram.com/..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  />
                  <input
                    type="url"
                    value={settingsForm.facebook_url || ''}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, facebook_url: e.target.value }))
                    }
                    placeholder="https://facebook.com/..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  />
                  <input
                    type="url"
                    value={settingsForm.tiktok_url || ''}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, tiktok_url: e.target.value }))
                    }
                    placeholder="https://tiktok.com/@..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-3 rounded-lg bg-nq-yellow text-nq-navy text-sm font-extrabold hover:bg-nq-yellow-hover transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {savingSettings ? 'Saving Settings...' : 'Save Settings'}
                </button>
              </form>
            )}
          </main>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {editingProduct !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingProduct(null);
          }}
        >
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingProduct === 'new' ? 'Add Product' : 'Edit Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close product form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              {pError && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
                  {pError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Ghana Black Stars Jersey"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Category *
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Price (GH₵) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-nq-royal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Stock Qty *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-nq-royal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Status
                  </label>
                  <select
                    value={pStockStatus}
                    onChange={(e) => setPStockStatus(e.target.value as StockStatus)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              {/* Image Upload & Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-xl bg-slate-50 border border-slate-200 p-4">
                <div className="sm:col-span-4 aspect-[4/3] rounded-lg overflow-hidden bg-white border border-slate-200">
                  <ProductVisual
                    imageUrl={pImageUrl}
                    variant={pVariant}
                    alt={pName || 'Product preview'}
                  />
                </div>
                <div className="sm:col-span-8 space-y-2.5">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-nq-blue text-white text-xs font-bold hover:bg-nq-navy cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{pUploading ? 'Uploading...' : 'Upload Product Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageFileChange}
                      className="sr-only"
                      disabled={pUploading}
                    />
                  </label>
                  <input
                    type="text"
                    value={pImageUrl}
                    onChange={(e) => setPImageUrl(e.target.value)}
                    placeholder="Or paste image URL (https://...)"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-nq-royal focus:outline-none"
                  />
                  {!pImageUrl && (
                    <select
                      value={pVariant}
                      onChange={(e) => setPVariant(e.target.value as ProductVisualVariant)}
                      aria-label="Fallback product illustration"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-nq-royal focus:outline-none"
                    >
                      {VISUAL_VARIANTS.map((v) => (
                        <option key={v.value} value={v.value}>
                          Artwork: {v.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={pSizes}
                    onChange={(e) => setPSizes(e.target.value)}
                    placeholder="S, M, L, XL, XXL"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Colors (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={pColors}
                    onChange={(e) => setPColors(e.target.value)}
                    placeholder="Royal Blue, Yellow, White"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pFeatured}
                  onChange={(e) => setPFeatured(e.target.checked)}
                  className="w-4 h-4 accent-nq-blue rounded"
                />
                <span>Mark as featured product on Home page</span>
              </label>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pSaving || pUploading}
                  className="px-6 py-2.5 rounded-lg bg-nq-yellow text-nq-navy text-sm font-extrabold hover:bg-nq-yellow-hover transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {pSaving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
