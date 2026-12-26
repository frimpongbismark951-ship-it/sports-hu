import { useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProductOrderModal } from './components/ProductOrderModal';
import { DEFAULT_WHATSAPP } from './lib/format';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import type {
  CartItem,
  Category,
  PageRoute,
  Product,
  StoreSettings,
} from './types';

const VALID_ROUTES: PageRoute[] = ['/', '/about', '/shop', '/contact', '/admin'];

function normalizeRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return (VALID_ROUTES.includes(clean as PageRoute) ? clean : '/') as PageRoute;
}

const DEFAULT_SETTINGS: StoreSettings = {
  id: 'default',
  business_name: 'Nana Quame Sports',
  whatsapp_number: DEFAULT_WHATSAPP,
  location: 'Serving customers across Ghana',
  description:
    'Quality sportswear and equipment for football lovers across Ghana.',
  email: '',
  instagram_url: '',
  facebook_url: '',
  tiktok_url: '',
  updated_at: '',
};

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    normalizeRoute(window.location.pathname),
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [modalMode, setModalMode] = useState<'details' | 'order'>('details');

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const loadStorefront = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/storefront');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to load catalog.');
      setProducts(data.products || []);
      setCategories(data.categories || []);
      if (data.settings) setSettings(data.settings);
    } catch {
      setError('Unable to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorefront();
  }, [loadStorefront]);

  // Sync browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update page title per route for SEO
  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      '/': `${settings.business_name} | Quality Jerseys, Football Boots & Sports Equipment in Ghana`,
      '/about': `About Us | ${settings.business_name}`,
      '/shop': `Shop | ${settings.business_name}`,
      '/contact': `Contact | ${settings.business_name}`,
      '/admin': `Admin Dashboard | ${settings.business_name}`,
    };
    document.title = titles[route];
  }, [route, settings.business_name]);

  const navigate = useCallback((next: PageRoute) => {
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToCategory = useCallback(
    (category: string) => {
      setSelectedCategory(category);
      navigate('/shop');
    },
    [navigate],
  );

  const handleOpenProduct = (product: Product, mode: 'details' | 'order') => {
    setModalMode(mode);
    setModalProduct(product);
  };

  const handleAddToCart = (entry: {
    product: Product;
    quantity: number;
    size: string;
    color: string;
    jersey_player_name?: string;
    jersey_number?: string;
  }) => {
    const key = [
      entry.product.id,
      entry.size,
      entry.color,
      entry.jersey_player_name || '',
      entry.jersey_number || '',
    ].join('|');

    setCartItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx === -1) {
        return [...prev, { key, ...entry }];
      }
      const next = [...prev];
      next[idx] = { ...next[idx], quantity: next[idx].quantity + entry.quantity };
      return next;
    });
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        businessName={settings.business_name}
      />

      <main className="flex-1">
        {route === '/' && (
          <HomePage
            products={products}
            categories={categories}
            loading={loading}
            error={error}
            settings={settings}
            onNavigate={navigate}
            onSelectCategory={navigateToCategory}
            onViewProduct={(p) => handleOpenProduct(p, 'details')}
            onOrderProduct={(p) => handleOpenProduct(p, 'order')}
          />
        )}

        {route === '/about' && (
          <AboutPage
            settings={settings}
            productCount={products.length}
            onNavigate={navigate}
          />
        )}

        {route === '/shop' && (
          <ShopPage
            products={products}
            categories={categories}
            loading={loading}
            error={error}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onViewProduct={(p) => handleOpenProduct(p, 'details')}
            onOrderProduct={(p) => handleOpenProduct(p, 'order')}
            onRetry={loadStorefront}
          />
        )}

        {route === '/contact' && <ContactPage settings={settings} />}

        {route === '/admin' && <AdminPage onStorefrontUpdated={loadStorefront} />}
      </main>

      <Footer
        settings={settings}
        onNavigate={navigate}
        onNavigateCategory={navigateToCategory}
      />

      {route !== '/admin' && (
        <FloatingWhatsApp
          phone={settings.whatsapp_number}
          businessName={settings.business_name}
        />
      )}

      <ProductOrderModal
        product={modalProduct}
        settings={settings}
        initialMode={modalMode}
        onClose={() => setModalProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={(key, quantity) =>
          setCartItems((prev) =>
            prev.map((item) => (item.key === key ? { ...item, quantity } : item)),
          )
        }
        onRemoveItem={(key) =>
          setCartItems((prev) => prev.filter((item) => item.key !== key))
        }
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
