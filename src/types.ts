export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Completed'
  | 'Cancelled';

export type ProductVisualVariant =
  | 'photo'
  | 'jersey-red'
  | 'jersey-navy'
  | 'jersey-blue-stripe'
  | 'jersey-white'
  | 'jersey-gk'
  | 'boots-black'
  | 'boots-yellow'
  | 'ball-training'
  | 'ball-academy'
  | 'gloves'
  | 'socks'
  | 'shin-guards'
  | 'cones'
  | 'bibs'
  | 'pump'
  | 'bag'
  | 'armband'
  | 'bottle'
  | 'ladder'
  | 'bands'
  | 'whistle'
  | 'tape'
  | 'team-kit'
  | 'net';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  visual_variant: ProductVisualVariant;
  stock: number;
  stock_status: StockStatus;
  sizes: string[];
  colors: string[];
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  created_at: string;
}

export interface OrderRecord {
  id: string;
  order_code: string;
  customer_name: string;
  phone: string;
  location: string;
  town_city: string;
  region: string;
  delivery_address: string;
  delivery_method: string;
  product_id: string;
  product_name: string;
  unit_price: number;
  total_price: number;
  quantity: number;
  size: string;
  color: string;
  jersey_player_name: string;
  jersey_number: string;
  team_name: string;
  team_player_count: number | null;
  additional_notes: string;
  status: OrderStatus;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  created_at: string;
}

export interface StoreSettings {
  id: string;
  business_name: string;
  whatsapp_number: string;
  location: string;
  description: string;
  email: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
  updated_at: string;
}

export interface CartItem {
  key: string;
  product: Product;
  quantity: number;
  size: string;
  color: string;
  jersey_player_name?: string;
  jersey_number?: string;
}

export const GHANA_REGIONS = [
  'Greater Accra',
  'Ashanti',
  'Western',
  'Central',
  'Eastern',
  'Volta',
  'Northern',
  'Upper East',
  'Upper West',
  'Bono',
  'Bono East',
  'Ahafo',
  'Savannah',
  'North East',
  'Oti',
  'Western North',
] as const;

export type PageRoute = '/' | '/about' | '/shop' | '/contact' | '/admin';
