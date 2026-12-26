import { ShieldCheck } from 'lucide-react';
import type { PageRoute, StoreSettings } from '../types';
import { buildWhatsAppDirectUrl } from '../lib/format';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (route: PageRoute) => void;
  onNavigateCategory: (category: string) => void;
}

const FOOTER_CATEGORIES = [
  'Jerseys',
  'Football Boots',
  'Footballs',
  'Training Equipment',
  'Team Kits',
  'Accessories',
];

export function Footer({
  settings,
  onNavigate,
  onNavigateCategory,
}: FooterProps) {
  const whatsappUrl = buildWhatsAppDirectUrl(
    settings.whatsapp_number,
    `Hello ${settings.business_name}, I would like to ask about your sportswear and sports equipment.`,
  );

  const socials = [
    { label: 'Instagram', url: settings.instagram_url },
    { label: 'Facebook', url: settings.facebook_url },
    { label: 'TikTok', url: settings.tiktok_url },
  ];

  return (
    <footer className="bg-nq-navy text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-white tracking-tight">
              {settings.business_name}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xs">
              {settings.description}
            </p>
            <p className="text-xs text-nq-yellow font-semibold">
              {settings.location}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', route: '/' as PageRoute },
                { label: 'About Us', route: '/about' as PageRoute },
                { label: 'Shop', route: '/shop' as PageRoute },
                { label: 'Contact', route: '/contact' as PageRoute },
              ].map((link) => (
                <li key={link.route}>
                  <a
                    href={link.route}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.route);
                    }}
                    className="hover:text-nq-yellow transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => onNavigateCategory(category)}
                    className="hover:text-nq-yellow transition-colors cursor-pointer text-left"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white">Contact</h4>
            <div className="space-y-2 text-sm">
              <p>
                WhatsApp:{' '}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-nq-yellow font-semibold hover:underline tabular-nums"
                >
                  {settings.whatsapp_number}
                </a>
              </p>
              {settings.email && <p>Email: {settings.email}</p>}
              <p className="text-slate-400">Ghana Nationwide Delivery Arrangements</p>
            </div>
            <div className="pt-2">
              <p className="text-xs font-semibold text-slate-400 mb-2">Social Media</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                {socials.map((s) =>
                  s.url ? (
                    <a
                      key={s.label}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-200 hover:text-nq-yellow transition-colors"
                    >
                      {s.label}
                    </a>
                  ) : (
                    <span key={s.label} className="text-slate-500">
                      {s.label} (Coming soon)
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 {settings.business_name}. All Rights Reserved.</p>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin');
            }}
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-nq-yellow transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Dashboard</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
