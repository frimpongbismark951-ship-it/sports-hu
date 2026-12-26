import { CheckCircle2, ExternalLink, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  buildOrderWhatsAppUrl,
  formatGHS,
} from '../lib/format';
import {
  GHANA_REGIONS,
  type OrderRecord,
  type Product,
  type StoreSettings,
} from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductOrderModalProps {
  product: Product | null;
  settings: StoreSettings;
  onClose: () => void;
  onAddToCart: (item: {
    product: Product;
    quantity: number;
    size: string;
    color: string;
    jersey_player_name?: string;
    jersey_number?: string;
  }) => void;
  initialMode?: 'details' | 'order';
}

const DELIVERY_METHODS = [
  'Dispatch Rider (Accra / Kumasi)',
  'Nationwide Courier Delivery',
  'Pickup Arrangement',
];

export function ProductOrderModal({
  product,
  settings,
  onClose,
  onAddToCart,
  initialMode = 'details',
}: ProductOrderModalProps) {
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [jerseyPlayerName, setJerseyPlayerName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [teamName, setTeamName] = useState('');
  const [teamPlayerCount, setTeamPlayerCount] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [townCity, setTownCity] = useState('');
  const [region, setRegion] = useState<string>('Greater Accra');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState(DELIVERY_METHODS[0]);
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSize(product.sizes[0] || '');
    setColor(product.colors[0] || '');
    setQuantity(1);
    setJerseyPlayerName('');
    setJerseyNumber('');
    setTeamName('');
    setTeamPlayerCount('');
    setError('');
    setConfirmedOrder(null);
    setAddedFeedback(false);

    if (initialMode === 'order') {
      const el = document.getElementById('product-order-form-section');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [product, initialMode]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const isJersey = product.category.toLowerCase().includes('jersey');
  const isBoots = product.category.toLowerCase().includes('boot');
  const isTeamKit = product.category.toLowerCase().includes('team kit');
  const outOfStock = product.stock_status === 'Out of Stock' || product.stock <= 0;
  const totalPrice = product.price * quantity;

  const handleAddBag = () => {
    onAddToCart({
      product,
      quantity,
      size,
      color,
      jersey_player_name: jerseyPlayerName.trim() || undefined,
      jersey_number: jerseyNumber.trim() || undefined,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (outOfStock || submitting) return;

    setError('');
    if (!customerName.trim() || !phone.trim() || !location.trim() || !deliveryAddress.trim()) {
      setError('Please fill in your full name, phone number, location, and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          phone: phone.trim(),
          location: location.trim(),
          town_city: townCity.trim(),
          region,
          delivery_address: deliveryAddress.trim(),
          delivery_method: deliveryMethod,
          product_id: product.id,
          product_name: product.name,
          unit_price: product.price,
          quantity,
          size,
          color,
          jersey_player_name: jerseyPlayerName.trim(),
          jersey_number: jerseyNumber.trim(),
          team_name: teamName.trim(),
          team_player_count: teamPlayerCount ? Number(teamPlayerCount) : null,
          additional_notes: additionalNotes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit order.');
      }
      setConfirmedOrder(data.order as OrderRecord);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again or contact us on WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[94vh] overflow-y-auto">
        {/* Sticky Modal Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-7 py-4 bg-white border-b border-slate-200">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-nq-royal truncate">
              {product.category}
            </p>
            <h2
              id="modal-product-title"
              className="text-base sm:text-lg font-extrabold text-slate-900 truncate"
            >
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
            aria-label="Close product dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 sm:p-10 text-center max-w-xl mx-auto space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-emerald-700">
                Order Reference: <span className="font-mono">{confirmedOrder.order_code}</span>
              </p>
              <h3 className="text-2xl font-extrabold text-slate-900">
                Order Saved — Complete on WhatsApp
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Your order details have been recorded. Tap the button below to send your pre-filled order message straight to {settings.business_name} on WhatsApp for fast confirmation and delivery arrangement.
              </p>
            </div>

            <div className="text-left bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Product</span>
                <span className="font-semibold text-slate-900 text-right">
                  {confirmedOrder.product_name} × {confirmedOrder.quantity}
                </span>
              </div>
              {confirmedOrder.size && (
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Size</span>
                  <span className="font-medium text-slate-900">{confirmedOrder.size}</span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Customer</span>
                <span className="font-medium text-slate-900">{confirmedOrder.customer_name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Destination</span>
                <span className="font-medium text-slate-900 text-right">
                  {[confirmedOrder.location, confirmedOrder.town_city, confirmedOrder.region]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between gap-4">
                <span className="font-bold text-slate-900">Total Amount</span>
                <span className="font-extrabold text-nq-blue font-mono tabular-nums">
                  {formatGHS(confirmedOrder.total_price)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={buildOrderWhatsAppUrl(settings.whatsapp_number, confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#25D366] text-white text-sm font-bold hover:bg-[#1fb858] transition-colors"
              >
                <span>Send Order on WhatsApp</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3.5 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
            {/* Left Column: Product Showcase & Summary */}
            <div className="md:col-span-5 bg-slate-50 p-5 sm:p-6 md:border-r border-slate-200 space-y-5">
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-white border border-slate-200">
                <ProductVisual
                  imageUrl={product.image_url}
                  variant={product.visual_variant}
                  alt={product.name}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-extrabold text-nq-blue font-mono tabular-nums">
                    {formatGHS(product.price)}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      outOfStock
                        ? 'text-red-700'
                        : product.stock_status === 'Low Stock'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {outOfStock ? 'Unavailable' : `${product.stock_status} · ${product.stock} left`}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Selected Total</span>
                  <span className="font-extrabold text-slate-900 font-mono tabular-nums">
                    {formatGHS(totalPrice)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddBag}
                  disabled={outOfStock}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-nq-blue text-nq-blue text-sm font-bold hover:bg-nq-blue hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{addedFeedback ? 'Added to Bag' : 'Add to Bag'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Order Form */}
            <form
              id="product-order-form-section"
              onSubmit={handleSubmitOrder}
              className="md:col-span-7 p-5 sm:p-7 space-y-5"
            >
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Order Form
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your details below to place your order and send it via WhatsApp to {settings.whatsapp_number}.
                </p>
              </div>

              {outOfStock && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 font-medium">
                  Sorry, this product is currently unavailable. Please chat with us on WhatsApp to request restock updates.
                </div>
              )}

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 font-medium" role="alert">
                  {error}
                </div>
              )}

              {/* Product Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {product.sizes.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {isBoots ? 'Shoe Size' : isJersey ? 'Jersey Size' : 'Size / Option'}
                    </label>
                    <select
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    >
                      {product.sizes.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {product.colors.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Color
                    </label>
                    <select
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    >
                      {product.colors.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Quantity
                  </label>
                  <div className="inline-flex items-center rounded-lg border border-slate-300 overflow-hidden w-full">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3.5 py-2.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, Math.min(200, Number(e.target.value) || 1)))
                      }
                      className="w-full text-center text-sm font-bold text-slate-900 py-2 focus:outline-none tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(200, q + 1))}
                      className="px-3.5 py-2.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Optional Jersey Printing Fields */}
              {isJersey && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Player Name to Print (Optional)
                    </label>
                    <input
                      type="text"
                      value={jerseyPlayerName}
                      onChange={(e) => setJerseyPlayerName(e.target.value)}
                      placeholder="e.g. MENSAH"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Jersey Number (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={3}
                      value={jerseyNumber}
                      onChange={(e) => setJerseyNumber(e.target.value)}
                      placeholder="e.g. 10"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    />
                  </div>
                </div>
              )}

              {/* Team Kit Customization */}
              {isTeamKit && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Team / School Name
                    </label>
                    <input
                      type="text"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g. Kumasi Stars FC"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Number of Players
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={teamPlayerCount}
                      onChange={(e) => setTeamPlayerCount(e.target.value)}
                      placeholder="e.g. 18"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    />
                  </div>
                </div>
              )}

              {/* Customer Details */}
              <div className="pt-3 border-t border-slate-100 space-y-4">
                <p className="text-xs font-bold text-slate-900">Customer &amp; Delivery Details</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="John Mensah"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="024 000 0000"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Location / Area *
                    </label>
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Adum"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Town / City
                    </label>
                    <input
                      type="text"
                      value={townCity}
                      onChange={(e) => setTownCity(e.target.value)}
                      placeholder="e.g. Kumasi"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Region *
                    </label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                    >
                      {GHANA_REGIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Delivery Address / Landmark *
                  </label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Street name, house number, or nearby landmark"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Preferred Delivery Method
                  </label>
                  <select
                    value={deliveryMethod}
                    onChange={(e) => setDeliveryMethod(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                  >
                    {DELIVERY_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder={
                      isTeamKit
                        ? 'List sizes breakdown, custom colors, or delivery instructions...'
                        : 'Any preferred delivery time or special requests...'
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-nq-royal focus:outline-none focus:ring-2 focus:ring-nq-royal/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={outOfStock || submitting}
                className="w-full py-3.5 px-6 rounded-lg bg-nq-yellow text-nq-navy text-sm font-extrabold hover:bg-nq-yellow-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting
                  ? 'Placing Order...'
                  : `Place Order · ${formatGHS(totalPrice)}`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
