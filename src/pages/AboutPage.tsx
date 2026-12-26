import { ArrowRight, Check } from 'lucide-react';
import { buildWhatsAppDirectUrl } from '../lib/format';
import type { PageRoute, StoreSettings } from '../types';

const ABOUT_IMAGE = '/src/assets/images/about_team_training_1798246213150.jpg';

const VALUES = [
  {
    name: 'Quality',
    detail: 'Durable stitching, breathable fabrics, and dependable grip suited for regular play.',
  },
  {
    name: 'Integrity',
    detail: 'Honest product descriptions, clear pricing in Ghana Cedis, and reliable communication.',
  },
  {
    name: 'Customer Satisfaction',
    detail: 'Personal WhatsApp support for sizing checks, printing details, and delivery updates.',
  },
  {
    name: 'Affordability',
    detail: 'Fair prices for students, grassroots clubs, academies, and everyday football lovers.',
  },
  {
    name: 'Reliability',
    detail: 'Consistent availability and organized order confirmation from inquiry to delivery.',
  },
  {
    name: 'Passion for Sports',
    detail: 'We share the same love for the game that drives players across every pitch in Ghana.',
  },
];

interface AboutPageProps {
  settings: StoreSettings;
  productCount: number;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ settings, productCount, onNavigate }: AboutPageProps) {
  const whatsappUrl = buildWhatsAppDirectUrl(
    settings.whatsapp_number,
    `Hello ${settings.business_name}, I would like to learn more about ordering for myself or my team.`,
  );

  return (
    <div className="bg-slate-50">
      {/* Page Header */}
      <section className="bg-nq-navy text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl space-y-4">
          <p className="text-sm font-bold text-nq-yellow">About {settings.business_name}</p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Equipping Ghana&apos;s Football Community With Pride
          </h1>
          <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
            From weekend matches to youth academy training grounds, we supply dependable sportswear and equipment without the hassle.
          </p>
        </div>
      </section>

      {/* Who We Are + Editorial Photo */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Who We Are
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">
              {settings.business_name} is a Ghanaian sportswear and sports equipment retailer focused on serving football players, fans, schools, academies, coaches, and community teams with gear they can trust.
            </p>
            <p className="text-base text-slate-700 leading-relaxed">
              Whether you need a single Ghana Black Stars jersey for match day, firm-ground football boots built to last, match balls for your academy, or complete custom team kits, we make ordering straightforward directly through WhatsApp.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-slate-200">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-nq-blue font-mono tabular-nums">
                  {productCount}+
                </p>
                <p className="text-xs text-slate-600 mt-1">Catalog items</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-nq-blue font-mono tabular-nums">
                  16
                </p>
                <p className="text-xs text-slate-600 mt-1">Ghana regions served</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-nq-blue">
                  WhatsApp
                </p>
                <p className="text-xs text-slate-600 mt-1">Direct ordering support</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-200">
              <img
                src={ABOUT_IMAGE}
                alt="Ghanaian football academy players training in royal blue kits and yellow bibs"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white border-y border-slate-200 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-3 p-6 sm:p-8 rounded-2xl bg-nq-blue-soft border border-blue-100">
            <h2 className="text-xl sm:text-2xl font-extrabold text-nq-navy">
              Our Mission
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">
              To make quality and affordable sportswear and equipment easily accessible to sports lovers across Ghana.
            </p>
          </div>
          <div className="space-y-3 p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200">
            <h2 className="text-xl sm:text-2xl font-extrabold text-nq-navy">
              Our Vision
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">
              To become a trusted Ghanaian destination for quality football and sports equipment.
            </p>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Our Values
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            The standards guiding every product we stock and every order we confirm.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {VALUES.map((value) => (
            <div
              key={value.name}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-2.5"
            >
              <div className="inline-flex items-center gap-2 text-nq-blue font-extrabold text-base">
                <Check className="w-4 h-4 text-nq-royal shrink-0" />
                <span>{value.name}</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {value.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-nq-navy text-white p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="text-2xl font-extrabold">Outfitting a School or Academy?</h3>
            <p className="text-sm text-slate-300">
              Ask us about bulk team kits, training cones, bibs, and match football sets.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-nq-yellow text-nq-navy text-sm font-extrabold hover:bg-nq-yellow-hover transition-colors cursor-pointer"
            >
              <span>Explore Shop</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/30 text-white text-sm font-bold hover:bg-white/10 transition-colors"
            >
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
