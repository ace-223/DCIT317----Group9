-- Owner: R4. Run first. Tables, constraints, indexes and row level security.
-- Clients only read sales, sale_items and stock_movements. They are written by
-- the RPCs in 003 and 004, which must be SECURITY DEFINER.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'attendant' check (role in ('admin', 'attendant')),
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  category text not null,
  cost_price numeric(10,2) not null default 0 check (cost_price >= 0),
  selling_price numeric(10,2) not null check (selling_price >= 0),
  stock_quantity int not null default 0 check (stock_quantity >= 0),
  reorder_threshold int not null default 5 check (reorder_threshold >= 0),
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null unique,
  receipt_number bigint generated always as identity unique,
  attendant_id uuid not null references public.profiles (id),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  payment_method text not null check (payment_method in ('cash', 'momo')),
  created_at timestamptz not null default now()
);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales (id) on delete cascade,
  product_id uuid not null references public.products (id),
  quantity int not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  -- cost at the time of sale: restocks change products.cost_price later
  unit_cost numeric(10,2) not null check (unit_cost >= 0),
  subtotal numeric(10,2) generated always as (quantity * unit_price) stored
);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id),
  user_id uuid not null references public.profiles (id),
  movement_type text not null check (movement_type in ('sale', 'restock', 'adjustment')),
  quantity_delta int not null check (quantity_delta <> 0),
  reason text,
  created_at timestamptz not null default now()
);

create index sales_created_at_idx on public.sales (created_at);
create index sales_attendant_idx on public.sales (attendant_id);
create index sale_items_sale_idx on public.sale_items (sale_id);
create index sale_items_product_idx on public.sale_items (product_id);
create index stock_movements_product_idx on public.stock_movements (product_id, created_at);

create function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- security definer: avoids recursion when a profiles policy calls it
create function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and role = 'admin')
$$;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.stock_movements enable row level security;

revoke all on public.profiles, public.products, public.sales,
  public.sale_items, public.stock_movements from anon, authenticated;
grant select on public.profiles, public.products, public.sales,
  public.sale_items, public.stock_movements to authenticated;
grant insert, update, delete on public.products to authenticated;

create policy "read own profile or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

create policy "signed-in users read products" on public.products
  for select to authenticated using (true);
create policy "admins manage products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "read own sales or admin" on public.sales
  for select to authenticated using (attendant_id = auth.uid() or public.is_admin());

create policy "read own sale items or admin" on public.sale_items
  for select to authenticated using (
    public.is_admin() or exists (
      select 1 from public.sales s
      where s.id = sale_id and s.attendant_id = auth.uid()));

create policy "read own movements or admin" on public.stock_movements
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
