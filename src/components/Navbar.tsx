import { Menu, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { PageRoute } from '../types';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  businessName: string;
}

const NAV_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: '/' },
  { label: 'About Us', route: '/about' },
  { label: 'Shop', route: '/shop' },
  { label: 'Contact', route: '/contact' },
];

export function Navbar({
  currentRoute,
  onNavigate,
  cartCount,
  onOpenCart,
  businessName,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-nq-navy text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="text-base sm:text-lg font-extrabold tracking-tight text-white hover:text-nq-yellow transition-colors whitespace-nowrap shrink-0"
        >
          {businessName}
        </a>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-7"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.route);
                }}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-nq-yellow border-nq-yellow'
                    : 'text-slate-200 border-transparent hover:text-white hover:border-white/40'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Cart Action + Compact Admin Icon */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-nq-yellow text-nq-navy text-sm font-bold hover:bg-nq-yellow-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nq-yellow"
            aria-label={`Open shopping bag (${cartCount} items)`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Bag</span>
            <span className="tabular-nums">{cartCount}</span>
          </button>

          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/admin');
            }}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nq-yellow ${
              currentRoute === '/admin'
                ? 'border-nq-yellow text-nq-yellow bg-white/10'
                : 'border-white/20 text-slate-200 hover:text-nq-yellow hover:border-nq-yellow/60'
            }`}
            aria-label="Admin Dashboard"
            title="Admin Dashboard"
          >
            <ShieldCheck className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/20 text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden bg-nq-blue border-t border-white/10 px-4 py-3 space-y-1"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.route);
                }}
                className={`block px-3 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-nq-yellow text-nq-navy'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/admin');
            }}
            className={`flex items-center gap-2 px-3 py-3 rounded-lg text-sm font-semibold transition-colors ${
              currentRoute === '/admin'
                ? 'bg-nq-yellow text-nq-navy'
                : 'text-slate-200 hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Dashboard</span>
          </a>
        </nav>
      )}
    </header>
  );
}
