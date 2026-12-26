import { ArrowRight, MessageCircle, Shield, Truck, Users, Wallet } from 'lucide-react';
import { buildWhatsAppDirectUrl } from '../lib/format';
import type { Category, PageRoute, Product, StoreSettings } from '../types';
import { ProductCard } from '../components/ProductCard';

const HERO_IMAGE = '/src/assets/images/hero_football_action_1798246210912.jpg';

const CATEGORY_META: { name: string; subtitle: string; image?: string }[] = [
  {
    name: 'Jerseys',
    subtitle: 'Black Stars, club & custom',
    image: '/src/assets/images/product_black_stars_jersey_1798246211576.jpg',
  },
  {
    name: 'Football Boots',
    subtitle: 'Speed, control & turf',
    image: '/src/assets/images/product_football_boots_1798246211463.jpg',
  },
  {
    name: 'Footballs',
    subtitle: 'Match, academy & training',
    image: '/src/assets/images/product_match_ball_1798246212163.jpg',
  },
  {
    name: 'Training Equipment',
    subtitle: 'Cones, bibs, ladders & nets',
  },
  {
    name: 'Team Kits',
    subtitle: 'Schools, academies & clubs',
    image: '/src/assets/images/product_club_jersey_blue_1798246211817.jpg',
  },
  {
    name: 'Accessories',
    subtitle: 'Gloves, socks, bags & guards',
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: Shield,
    title: 'Quality Products',
    description:
      'Carefully selected sportswear and match-ready equipment built for Ghanaian pitches and regular training.',
  },
  {
    icon: Wallet,
    title: 'Affordable Prices',
    description:
      'Fair, transparent Ghana Cedi pricing for individual players, students, coaches, and full teams.',
  },
  {
    icon: MessageCircle,
    title: 'Easy Ordering',
    description:
      'Pick your item, enter your delivery details, and confirm quickly through WhatsApp.',
  },
  {
    icon: Users,
    title: 'Friendly Customer Service',
    description:
      'Fast, reliable guidance on sizing, custom jersey printing, and bulk academy kit orders.',
  },
  {
    icon: Truck,
    title: 'Available Across Ghana',
    description:
      'Reach out anytime to arrange delivery options to Accra, Kumasi, Takoradi, Tamale, and nationwide.',
  },
];

interface HomePageProps {
  products: Product[];
  categories: Category[];
  loading: boolean;
  error: string;
  settings: StoreSettings;
  onNavigate: (route: PageRoute) => void;
  onSelectCategory: (category: string) => void;
  onViewProduct: (product: Product) => void;
  onOrderProduct: (product: Product) => void;
}

export function HomePage({
  products,
  categories,
  loading,
  error,
  settings,
  onNavigate,
  onSelectCategory,
  onViewProduct,
  onOrderProduct,
}: HomePageProps) {
  const featured = products.filter((p) => p.featured).slice(0, 6);
  const displayProducts = featured.length > 0 ? featured : products.slice(0, 6);
  const whatsappUrl = buildWhatsAppDirectUrl(
    settings.whatsapp_number,
    `Hello ${settings.business_name}, I would like to place an order.`,
  );

  const visibleCategories =
    categories.length > 0
      ? categories.slice(0, 6).map((c) => {
          const fallback = CATEGORY_META.find(
            (m) => m.name.toLowerCase() === c.name.toLowerCase(),
          );
          return {
            name: c.name,
            subtitle: fallback?.subtitle || c.description || 'Explore products',
            image: fallback?.image,
          };
        })
      : CATEGORY_META;

  return (
    <div className="bg-slate-50">
      {/* Hero Section */}
      <section className="relative bg-nq-navy text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt="Football players competing in royal blue kits under stadium floodlights"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right md:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-nq-navy via-nq-navy/90 to-nq-navy/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-nq-navy/70 via-transparent to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <p className="text-sm font-bold text-nq-yellow tracking-wide">
              Serving football lovers across Ghana
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
              Gear Up. Play Hard. Own the Game.
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              Quality jerseys, football boots, footballs and sports equipment for players and sports lovers across Ghana.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-nq-yellow text-nq-navy text-sm font-extrabold hover:bg-nq-yellow-hover transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-white/40 text-white text-sm font-bold hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Everything players, coaches, and academies need for match day and training.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/shop')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-nq-royal hover:text-nq-navy transition-colors whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {visibleCategories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => onSelectCategory(cat.name)}
              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-nq-blue cursor-pointer"
            >
              {cat.image ? (
                <div className="relative h-36 sm:h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-nq-navy/85 via-nq-navy/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
                    <h3 className="text-base sm:text-lg font-extrabold leading-tight">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-200 mt-1 line-clamp-1">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="h-36 sm:h-44 w-full bg-gradient-to-br from-nq-blue to-nq-navy p-4 sm:p-5 flex flex-col justify-end text-white">
                  <h3 className="text-base sm:text-lg font-extrabold leading-tight group-hover:text-nq-yellow transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-200 mt-1 line-clamp-1">
                    {cat.subtitle}
                  </p>
                </div>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-white border-y border-slate-200 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Featured Gear
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">
                Popular match jerseys, durable boots, and trusted equipment ready to order.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-nq-royal hover:text-nq-navy transition-colors whitespace-nowrap cursor-pointer self-start sm:self-auto"
            >
              <span>Browse All Products</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-800">
              Unable to load products. Please try again.
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 animate-pulse"
                >
                  <div className="aspect-[4/3] bg-slate-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-20 bg-slate-200 rounded" />
                    <div className="h-5 w-3/4 bg-slate-200 rounded" />
                    <div className="h-4 w-full bg-slate-200 rounded" />
                    <div className="h-10 w-full bg-slate-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayProducts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-600">
              No products available at the moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={onViewProduct}
                  onOrderNow={onOrderProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Why Players &amp; Teams Choose {settings.business_name}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Built to make buying reliable sportswear simple, transparent, and fast across Ghana.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {WHY_CHOOSE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="space-y-3">
                <div className="w-11 h-11 rounded-lg bg-nq-blue text-nq-yellow flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="bg-nq-blue text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to Gear Up?
            </h2>
            <p className="text-base text-slate-200">
              Find the right sportswear and equipment for your next match.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-nq-yellow text-nq-navy text-sm font-extrabold hover:bg-nq-yellow-hover transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-white/40 text-white text-sm font-bold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
