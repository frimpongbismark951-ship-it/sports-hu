import type { CartItem, OrderRecord } from '../types';

export const DEFAULT_WHATSAPP = '+233547818342';

export function formatGHS(amount: number): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return `GH₵${num.toLocaleString('en-GH', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = (raw || DEFAULT_WHATSAPP).replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) {
    return `233${digits.slice(1)}`;
  }
  return digits || '233547818342';
}

export function buildWhatsAppDirectUrl(phone: string, message?: string): string {
  const digits = normalizeWhatsAppDigits(phone);
  if (!message) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildOrderWhatsAppMessage(order: {
  order_code?: string;
  product_name: string;
  unit_price: number;
  total_price: number;
  quantity: number;
  size?: string;
  color?: string;
  jersey_player_name?: string;
  jersey_number?: string;
  team_name?: string;
  team_player_count?: number | null;
  customer_name: string;
  phone: string;
  location: string;
  town_city?: string;
  region: string;
  delivery_address: string;
  delivery_method?: string;
  additional_notes?: string;
}): string {
  const lines: string[] = [
    'Hello Nana Quame Sports,',
    '',
    'I would like to place an order.',
    '',
  ];

  if (order.order_code) {
    lines.push(`Order Ref: ${order.order_code}`);
  }
  lines.push(`Product: ${order.product_name}`);
  lines.push(`Price: ${formatGHS(order.unit_price)}`);
  lines.push(`Quantity: ${order.quantity}`);
  lines.push(`Total: ${formatGHS(order.total_price)}`);
  if (order.size) lines.push(`Size: ${order.size}`);
  if (order.color) lines.push(`Color: ${order.color}`);
  if (order.jersey_player_name) lines.push(`Print Name: ${order.jersey_player_name}`);
  if (order.jersey_number) lines.push(`Print Number: ${order.jersey_number}`);
  if (order.team_name) lines.push(`Team Name: ${order.team_name}`);
  if (order.team_player_count) lines.push(`Number of Players: ${order.team_player_count}`);

  lines.push('');
  lines.push(`Customer Name: ${order.customer_name}`);
  lines.push(`Phone: ${order.phone}`);
  lines.push(
    `Location: ${[order.location, order.town_city].filter(Boolean).join(', ')}`,
  );
  lines.push(`Region: ${order.region}`);
  lines.push(`Delivery Address: ${order.delivery_address}`);
  if (order.delivery_method) {
    lines.push(`Delivery Method: ${order.delivery_method}`);
  }

  if (order.additional_notes?.trim()) {
    lines.push('');
    lines.push('Additional Notes:');
    lines.push(order.additional_notes.trim());
  }

  lines.push('');
  lines.push('Thank you.');

  return lines.join('\n');
}

export function buildOrderWhatsAppUrl(
  storePhone: string,
  order: OrderRecord,
): string {
  return buildWhatsAppDirectUrl(storePhone, buildOrderWhatsAppMessage(order));
}

export function summarizeCartForOrder(items: CartItem[]): {
  productName: string;
  totalQuantity: number;
  subtotal: number;
  summaryText: string;
} {
  const totalQuantity = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  );
  const productName =
    items.length === 1
      ? items[0].product.name
      : `${items.length} items (${items.map((i) => `${i.quantity}x ${i.product.name}`).join(', ')})`;

  const summaryText = items
    .map((item) => {
      const details = [item.size, item.color].filter(Boolean).join(' / ');
      const print =
        item.jersey_player_name || item.jersey_number
          ? ` [Print: ${[item.jersey_player_name, item.jersey_number].filter(Boolean).join(' #')}]`
          : '';
      return `• ${item.quantity}x ${item.product.name}${details ? ` (${details})` : ''}${print} — ${formatGHS(item.product.price * item.quantity)}`;
    })
    .join('\n');

  return { productName, totalQuantity, subtotal, summaryText };
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-GH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  if (url.startsWith('https://') || url.startsWith('http://')) return true;
  if (/^data:image\/(png|jpeg|webp);base64,/.test(url)) return true;
  return false;
}
