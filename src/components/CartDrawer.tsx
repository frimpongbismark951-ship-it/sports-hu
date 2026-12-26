import { CheckCircle2, ExternalLink, Minus, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import {
  buildOrderWhatsAppUrl,
  formatGHS,
  summarizeCartForOrder,
} from '../lib/format';
import {
  GHANA_REGIONS,
  type CartItem,
  type OrderRecord,
  type StoreSettings,
} from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQuantity: (key: string, quantity: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  items,
  settings,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [region, setRegion] = useState<string>('Greater Accra');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  if (!open) return null;

  const summary = summarizeCartForOrder(items);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;
    setError('');

    if (!customerName.trim() || !phone.trim() || !location.trim() || !deliveryAddress.trim()) {
      setError('Please complete your name, phone, location, and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const combinedNotes = [summary.summaryText, notes.trim()]
        .filter(Boolean)
        .join('\n\nNotes: ');

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          phone: phone.trim(),
          location: location.trim(),
          town_city: '',
          region,
          delivery_address: deliveryAddress.trim(),
          delivery_method: 'Dispatch / Courier Arrangement',
          product_id: items.length === 1 ? items[0].product.id : 'cart-bundle',
          product_name: summary.productName,
          unit_price: summary.subtotal,
          quantity: 1,
          size: items.map((i) => i.size).filter(Boolean).join(', '),
          color: items.map((i) => i.color).filter(Boolean).join(', '),
          jersey_player_name: '',
          jersey_number: '',
          team_name: '',
          team_player_count: null,
          additional_notes: combinedNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to submit order.');
      setConfirmedOrder(data.order as OrderRecord);
      onClearCart();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit order. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setConfirmedOrder(null);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-nq-navy text-white">
          <h2 className="text-base font-extrabold">
            Order Bag <span className="text-nq-yellow font-mono tabular-nums">({summary.totalQuantity})</span>
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {confirmedOrder ? (
            <div className="py-10 text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-emerald-700 font-mono">
                  Ref: {confirmedOrder.order_code}
                </p>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Bag Order Saved
                </h3>
                <p className="text-sm text-slate-600">
                  Send your order summary straight to {settings.business_name} on WhatsApp to confirm payment and delivery.
                </p>
              </div>
              <a
                href={buildOrderWhatsAppUrl(settings.whatsapp_number, confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#25D366] text-white text-sm font-bold hover:bg-[#1fb858] transition-colors"
              >
                <span>Open WhatsApp Order</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-full px-5 py-3 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-base font-bold text-slate-900">Your order bag is empty</p>
              <p className="text-sm text-slate-500">
                Browse jerseys, football boots, balls, and equipment to add items to your order.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-slate-200">
                {items.map((item) => (
                  <li key={item.key} className="py-4 flex gap-3.5">
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <ProductVisual
                        imageUrl={item.product.image_url}
                        variant={item.product.visual_variant}
                        alt={item.product.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {[item.size, item.color].filter(Boolean).join(' · ')}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-slate-300">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.key, Math.max(1, item.quantity - 1))
                            }
                            className="p-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.key, Math.min(200, item.quantity + 1))
                            }
                            className="p-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-extrabold text-nq-blue font-mono tabular-nums">
                          {formatGHS(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleCheckout} className="pt-4 border-t border-slate-200 space-y-3">
                <p className="text-xs font-bold text-slate-900">Checkout via WhatsApp</p>
                {error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5" role="alert">
                    {error}
                  </p>
                )}
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number *"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Town / Area *"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  />
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm focus:border-nq-royal focus:outline-none"
                  >
                    {GHANA_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Delivery Address / Landmark *"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional notes (optional)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-nq-royal focus:outline-none"
                />

                <div className="pt-2 flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-700">Subtotal</span>
                  <span className="text-lg font-extrabold text-nq-blue font-mono tabular-nums">
                    {formatGHS(summary.subtotal)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-nq-yellow text-nq-navy text-sm font-extrabold hover:bg-nq-yellow-hover transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Saving Order...' : 'Place Bag Order'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
