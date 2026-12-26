import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import type { Category, Product } from '../types';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';
type PriceFilter = 'all' | 'under-100' | '100-250' | 'over-250';

interface ShopPageProps {
  products: Product[];
  categories: Category[];
  loading: boolean;
  error: string;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onViewProduct: (product: Product) => void;
  onOrderProduct: (product: Product) => void;
  onRetry: () => void;
}

export function ShopPage({
  products,
  categories,
  loading,
  error,
  selectedCategory,
  onCategoryChange,
  onViewProduct,
  onOrderProduct,
  onRetry,
}: ShopPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categoryTabs = useMemo(() => {
    const base = ['All'];
    const names = categories.map((c) => c.name);
    for (const p of products) {
      if (!names.includes(p.category)) names.push(p.category);
    }
    return [...base, ...Array.from(new Set(names))];
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'All') {
      list = list.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase(),
      );
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }

    if (priceFilter === 'under-100') {
      list = list.filter((p) => p.price < 100);
    } else if (priceFilter === '100-250') {
      list = list.filter((p) => p.price >= 100 && p.price <= 250);
    } else if (priceFilter === 'over-250') {
      list = list.filter((p) => p.price > 250);
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }, [products, selectedCategory, searchQuery, priceFilter, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setPriceFilter('all');
    setSortBy('featured');
    onCategoryChange('All');
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Shop Header */}
      <section className="bg-nq-navy text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Shop Sportswear &amp; Equipment
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl">
            Browse football jerseys, boots, balls, team kits, and training essentials priced in Ghana Cedis (GHS).
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search jerseys, boots, Chelsea, cones..."
                aria-label="Search products"
                className="w-full rounded-lg border border-slate-300 pl-10 pr-9 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
                aria-label="Filter by price"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-nq-royal focus:outline-none"
              >
                <option value="all">All Prices</option>
                <option value="under-100">Under GH₵100</option>
                <option value="100-250">GH₵100 – GH₵250</option>
                <option value="over-250">Over GH₵250</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-nq-royal focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categoryTabs.map((category) => {
              const active =
                selectedCategory.toLowerCase() === category.toLowerCase();
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-nq-blue text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {!loading && !error && (
          <div className="flex items-center justify-between gap-4 mb-6 text-sm text-slate-600">
            <p>
              Showing{' '}
              <span className="font-bold text-slate-900 tabular-nums">
                {filteredProducts.length}
              </span>{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
              {selectedCategory !== 'All' && (
                <span> in {selectedCategory}</span>
              )}
            </p>
            {(selectedCategory !== 'All' || searchQuery || priceFilter !== 'all') && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-nq-royal hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        )}

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-10 text-center space-y-4">
            <p className="text-base font-bold text-red-900">
              Unable to load products. Please try again.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="px-5 py-2.5 rounded-lg bg-nq-blue text-white text-sm font-bold hover:bg-nq-navy cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-slate-200 rounded" />
                  <div className="h-5 w-3/4 bg-slate-200 rounded" />
                  <div className="h-4 w-full bg-slate-200 rounded" />
                  <div className="h-9 w-full bg-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-3">
            <p className="text-lg font-extrabold text-slate-900">
              {products.length === 0
                ? 'No products available at the moment.'
                : 'No matching products found'}
            </p>
            <p className="text-sm text-slate-600">
              {products.length === 0
                ? 'Check back shortly or contact us on WhatsApp for inquiries.'
                : 'Try clearing your search or choosing another category.'}
            </p>
            {products.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 px-5 py-2.5 rounded-lg bg-nq-yellow text-nq-navy text-sm font-bold hover:bg-nq-yellow-hover cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={onViewProduct}
                onOrderNow={onOrderProduct}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
