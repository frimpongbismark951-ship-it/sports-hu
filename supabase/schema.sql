-- Nana Quame Sports — Supabase PostgreSQL Schema, RLS Policies & Starter Seed
-- Paste and run this entire script in your Supabase SQL Editor.
-- Safe to run multiple times (idempotent).

create extension if not exists "pgcrypto";

-- 1. Categories Table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Products Table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  category text not null,
  image_url text not null default '',
  visual_variant text not null default 'photo',
  stock integer not null default 0 check (stock >= 0),
  stock_status text not null default 'In Stock' check (stock_status in ('In Stock', 'Low Stock', 'Out of Stock')),
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Orders Table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  phone text not null,
  location text not null,
  town_city text not null default '',
  region text not null,
  delivery_address text not null,
  delivery_method text not null default 'Dispatch Rider',
  product_id text not null default '',
  product_name text not null,
  unit_price numeric(10, 2) not null default 0,
  total_price numeric(10, 2) not null default 0,
  quantity integer not null default 1 check (quantity >= 1),
  size text not null default '',
  color text not null default '',
  jersey_player_name text not null default '',
  jersey_number text not null default '',
  team_name text not null default '',
  team_player_count integer,
  additional_notes text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now()
);

-- 4. Contact Messages Table
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

-- 5. Store Settings Table
create table if not exists public.store_settings (
  id text primary key default 'default',
  business_name text not null default 'Nana Quame Sports',
  whatsapp_number text not null default '+233547818342',
  location text not null default 'Serving customers across Ghana',
  description text not null default 'Quality sportswear and equipment for football lovers across Ghana.',
  email text not null default '',
  instagram_url text not null default '',
  facebook_url text not null default '',
  tiktok_url text not null default '',
  updated_at timestamptz not null default now()
);

-- 6. Admin Credentials Table (stores only salted scrypt hashes; never plaintext)
create table if not exists public.admin_credentials (
  id text primary key default 'primary',
  password_hash text not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.contact_messages enable row level security;
alter table public.store_settings enable row level security;
alter table public.admin_credentials enable row level security;

-- Grant table privileges required by Supabase PostgREST roles
grant usage on schema public to anon, authenticated;
grant select on public.categories to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.store_settings to anon, authenticated;
grant insert on public.orders to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;

-- Public read policies for storefront browsing
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories
  for select using (true);

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products" on public.products
  for select using (true);

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings" on public.store_settings
  for select using (true);

-- Public insert policies for orders and contact messages
drop policy if exists "Public can submit orders" on public.orders;
create policy "Public can submit orders" on public.orders
  for insert with check (true);

drop policy if exists "Public can submit contact messages" on public.contact_messages;
create policy "Public can submit contact messages" on public.contact_messages
  for insert with check (true);

-- Admin mutations (manage products, categories, orders, settings, and admin credentials)
-- run through the server API using SUPABASE_SERVICE_ROLE_KEY after verifying the signed session token.
-- Never expose SUPABASE_SERVICE_ROLE_KEY in frontend code.

-- Storage bucket for uploaded product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects
  for select using (bucket_id = 'product-images');

-- Initial Store Settings seed
insert into public.store_settings (id, business_name, whatsapp_number, location, description)
values (
  'default',
  'Nana Quame Sports',
  '+233547818342',
  'Serving customers across Ghana',
  'Quality jerseys, football boots, footballs and sports equipment for players, academies, schools and football lovers across Ghana.'
)
on conflict (id) do nothing;

-- Starter Categories seed
insert into public.categories (name, slug, description)
values
  ('Jerseys', 'jerseys', 'National team, top club, goalkeeper, and custom printed football jerseys.'),
  ('Football Boots', 'football-boots', 'Durable firm-ground and turf football boots built for grip and speed.'),
  ('Footballs', 'footballs', 'Match, academy, and everyday training footballs in sizes 4 and 5.'),
  ('Training Equipment', 'training-equipment', 'Cones, bibs, agility ladders, resistance bands, whistles, and nets.'),
  ('Team Kits', 'team-kits', 'Complete matching sets for schools, academies, and community clubs.'),
  ('Accessories', 'accessories', 'Socks, shin guards, gloves, pumps, sports bags, armbands, bottles, and tape.')
on conflict (name) do nothing;

-- Starter Products seed (only inserts if products table is empty)
do $$
begin
  if not exists (select 1 from public.products) then
    insert into public.products
      (name, description, price, category, image_url, visual_variant, stock, stock_status, sizes, colors, featured)
    values
      ('Ghana Black Stars Jersey', 'Premium-quality football jersey suitable for match days, training, and casual wear. Breathable sweat-wicking fabric with crisp star emblem.', 250, 'Jerseys', '/src/assets/images/product_black_stars_jersey_1798246211576.jpg', 'photo', 28, 'In Stock', array['S','M','L','XL','XXL'], array['White','Yellow Away'], true),
      ('Pro Speed Football Boots', 'Lightweight knitted football boots designed for explosive pace, sharp control, and dependable traction on firm grass and pitches across Ghana.', 450, 'Football Boots', '/src/assets/images/product_football_boots_1798246211463.jpg', 'photo', 16, 'In Stock', array['EU 39','EU 40','EU 41','EU 42','EU 43','EU 44','EU 45'], array['Royal Blue / Yellow','Black / White'], true),
      ('Professional Match Football', 'Thermally bonded Size 5 match football with balanced flight, micro-textured touch panel, and durable air-retention bladder for competitive matches.', 250, 'Footballs', '/src/assets/images/product_match_ball_1798246212163.jpg', 'photo', 22, 'In Stock', array['Size 5'], array['White / Blue / Yellow'], true),
      ('Chelsea Home Jersey', 'Tailored royal blue club jersey with athletic mesh ventilation, yellow cuff detail, and optional custom player name and number printing.', 220, 'Jerseys', '/src/assets/images/product_club_jersey_blue_1798246211817.jpg', 'photo', 19, 'In Stock', array['S','M','L','XL','XXL'], array['Royal Blue'], true),
      ('Manchester United Jersey', 'Classic red club jersey built for fans and weekend five-a-side games. Lightweight polyester weave with smooth athletic collar.', 220, 'Jerseys', '', 'jersey-red', 14, 'In Stock', array['S','M','L','XL','XXL'], array['Red','Black Away'], false),
      ('Arsenal Home Jersey', 'Crisp red and white club jersey with breathable side panels. Available for standard wear or custom squad numbering.', 220, 'Jerseys', '', 'jersey-red', 11, 'In Stock', array['S','M','L','XL','XXL'], array['Red / White'], false),
      ('Real Madrid Home Jersey', 'Clean white championship-style jersey with fine trim and athletic fit. Soft moisture-wicking fabric suited for warm Ghanaian weather.', 230, 'Jerseys', '', 'jersey-white', 15, 'In Stock', array['S','M','L','XL','XXL'], array['White / Gold'], true),
      ('Barcelona Home Jersey', 'Iconic deep navy and royal blue striped football jersey with durable stitching and vibrant trim.', 220, 'Jerseys', '', 'jersey-blue-stripe', 12, 'In Stock', array['S','M','L','XL','XXL'], array['Navy / Garnet'], false),
      ('Goalkeeper Jersey', 'Long-sleeve padded goalkeeper jersey offering elbow protection, bold pitch visibility, and full shoulder mobility.', 210, 'Jerseys', '', 'jersey-gk', 9, 'In Stock', array['M','L','XL','XXL'], array['Yellow / Black','Electric Blue'], false),
      ('Mercurial-Style Football Boots', 'Streamlined speed boots designed for wingers and strikers. Snug ankle collar with responsive stud layout for fast turns.', 380, 'Football Boots', '', 'boots-yellow', 10, 'In Stock', array['EU 39','EU 40','EU 41','EU 42','EU 43','EU 44'], array['Yellow / Blue','White / Blue'], false),
      ('Control Classic Football Boots', 'Comfortable and durable synthetic-leather boots built for midfield ball control and everyday academy training.', 350, 'Football Boots', '', 'boots-black', 6, 'Low Stock', array['EU 39','EU 40','EU 41','EU 42','EU 43','EU 44','EU 45'], array['Black / Royal Blue'], true),
      ('Everyday Turf Football Boots', 'Reliable budget-friendly football boots crafted with reinforced toe stitching for rough surfaces and daily school play.', 260, 'Football Boots', '', 'boots-black', 20, 'In Stock', array['EU 38','EU 39','EU 40','EU 41','EU 42','EU 43','EU 44'], array['Black / Yellow','Blue / White'], false),
      ('Training Football', 'All-weather machine-stitched training ball engineered to hold up through intensive school, club, and community sessions.', 150, 'Footballs', '', 'ball-training', 35, 'In Stock', array['Size 4','Size 5'], array['White / Blue','Yellow / Blue'], false),
      ('Academy Match Football', 'Balanced Size 4 and Size 5 academy football ideal for youth development drills, passing work, and tournament play.', 180, 'Footballs', '', 'ball-academy', 24, 'In Stock', array['Size 4','Size 5'], array['Blue / Yellow / White'], false),
      ('Custom Team Kit Set (Jersey + Shorts)', 'Complete custom football team kits for schools, academies, and corporate sides. Includes team name, numbers, and bulk sizing options.', 280, 'Team Kits', '', 'team-kit', 50, 'In Stock', array['S','M','L','XL','XXL','Mixed Team Sizes'], array['Blue / Yellow','Navy / White','Custom Colors'], false),
      ('Goalkeeper Gloves', 'High-grip latex palm goalkeeper gloves with secure wrist strap support and breathable backhand mesh.', 180, 'Accessories', '', 'gloves', 15, 'In Stock', array['Size 7','Size 8','Size 9','Size 10','Size 11'], array['Blue / Yellow','Black / White'], false),
      ('Football Socks', 'Knee-high cushioned athletic socks with ribbed ankle grip and arch compression to keep shin guards firmly in place.', 50, 'Accessories', '', 'socks', 60, 'In Stock', array['Standard Adult','Youth'], array['Royal Blue','White','Yellow','Black'], false),
      ('Shin Guards', 'Hard-shell protective shin guards backed with soft shock-absorbing EVA foam for comfortable full-90 protection.', 70, 'Accessories', '', 'shin-guards', 40, 'In Stock', array['Youth','M','L'], array['Blue / Black','Yellow / Black'], false),
      ('Training Cones (Set of 50)', 'Flexible high-visibility disc cones complete with carry stand for footwork drills, passing grids, and pitch marking.', 80, 'Training Equipment', '', 'cones', 26, 'In Stock', array['Set of 50'], array['Yellow / Blue Mix'], false),
      ('Training Bib', 'Lightweight breathable scrimmage bib with reinforced side seams for team sorting during drills and practice matches.', 45, 'Training Equipment', '', 'bibs', 80, 'In Stock', array['Senior','Youth'], array['Yellow','Royal Blue','Orange'], false),
      ('Agility Training Ladder', 'Durable 6-meter flat-rung agility ladder with carry bag for quick-feet acceleration and coordination sessions.', 130, 'Training Equipment', '', 'ladder', 14, 'In Stock', array['6m (12 Rungs)'], array['Yellow / Black'], false),
      ('Football Goal Net', 'Weather-resistant braided nylon football goal net built for community parks, schools, and academy training grounds.', 420, 'Training Equipment', '', 'net', 7, 'Low Stock', array['5-a-Side Pair','Full 11-a-Side Pair'], array['White'], false),
      ('Sports Kit Bag', 'Spacious water-resistant football duffel bag with ventilated boot compartment, side mesh bottle holder, and padded strap.', 180, 'Accessories', '', 'bag', 18, 'In Stock', array['Medium (45L)','Large (60L)'], array['Navy / Yellow','Black / Blue'], false),
      ('Dual-Action Football Pump', 'Compact hand pump with flexible extension hose and spare metal inflating needles for effortless pitch-side ball care.', 60, 'Accessories', '', 'pump', 42, 'In Stock', array['Standard'], array['Blue / Black'], false),
      ('Captain Armband', 'Elasticated hook-and-loop captain armband that stays secure over short-sleeve and long-sleeve match jerseys.', 35, 'Accessories', '', 'armband', 30, 'In Stock', array['Adjustable'], array['Yellow','Royal Blue'], false),
      ('Sports Water Bottle', '750ml BPA-free squeeze bottle designed for fast sideline hydration during matches and warm-weather training.', 40, 'Accessories', '', 'bottle', 48, 'In Stock', array['750ml'], array['Royal Blue','Yellow'], false),
      ('Resistance Bands Set', 'Multi-strength elastic loop bands ideal for warm-ups, speed strengthening, injury recovery, and core drills.', 95, 'Training Equipment', '', 'bands', 21, 'In Stock', array['Set of 5 Levels'], array['Multi Athletic Set'], false),
      ('Coach & Referee Whistle', 'Pealess high-volume whistle with neck lanyard delivering crisp sound across noisy outdoor stadiums and pitches.', 30, 'Training Equipment', '', 'whistle', 50, 'In Stock', array['Standard'], array['Black / Yellow Lanyard'], false),
      ('Athletic Sports Tape', 'Self-adhering cohesive sock and ankle wrap tape that stays firm through sweat without sticky residue.', 35, 'Accessories', '', 'tape', 65, 'In Stock', array['5cm x 4.5m'], array['White','Royal Blue','Yellow'], false);
  end if;
end $$;
