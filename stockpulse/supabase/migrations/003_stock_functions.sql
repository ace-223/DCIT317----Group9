
-- Owner: R6 - Stock Movements
-- Handles restocking products and manual stock adjustments.

-- 1. RESTOCK PRODUCT
create or replace function public.restock_product(
  p_product_id uuid,
  p_quantity int,
  p_unit_cost numeric
)
returns public.products
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_product public.products;
begin
  if v_user is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  if not exists (
    select 1 from public.profiles
    where id = v_user
  ) then
    raise exception 'NO_PROFILE';
  end if;

  if p_product_id is null then
    raise exception 'MISSING_PRODUCT_ID';
  end if;

  if p_quantity is null or p_quantity <= 0 then
    raise exception 'INVALID_QUANTITY';
  end if;

  if p_unit_cost is null or p_unit_cost < 0 then
    raise exception 'INVALID_UNIT_COST';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id and is_active = true
  for update;

  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;

  update public.products
  set stock_quantity = stock_quantity + p_quantity,
      cost_price = p_unit_cost
  where id = p_product_id
  returning * into v_product;

  insert into public.stock_movements (
    product_id,
    user_id,
    movement_type,
    quantity_delta,
    reason
  )
  values (
    p_product_id,
    v_user,
    'restock',
    p_quantity,
    'Stock restocked'
  );

  return v_product;
end;
$$;


-- 2. ADJUST STOCK
create or replace function public.adjust_stock(
  p_product_id uuid,
  p_delta int,
  p_reason text
)
returns public.products
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_product public.products;
  v_reason text;
begin
  if v_user is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  if not exists (
    select 1 from public.profiles
    where id = v_user
  ) then
    raise exception 'NO_PROFILE';
  end if;

  if p_product_id is null then
    raise exception 'MISSING_PRODUCT_ID';
  end if;

  if p_delta is null or p_delta = 0 then
    raise exception 'INVALID_DELTA';
  end if;

  v_reason := lower(trim(coalesce(p_reason, '')));

  if v_reason not in (
    'damaged',
    'expired',
    'missing',
    'count_correction',
    'other'
  ) then
    raise exception 'INVALID_REASON';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id and is_active = true
  for update;

  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;

  if v_product.stock_quantity + p_delta < 0 then
    raise exception 'INSUFFICIENT_STOCK';
  end if;

  update public.products
  set stock_quantity = stock_quantity + p_delta
  where id = p_product_id
  returning * into v_product;

  insert into public.stock_movements (
    product_id,
    user_id,
    movement_type,
    quantity_delta,
    reason
  )
  values (
    p_product_id,
    v_user,
    'adjustment',
    p_delta,
    v_reason
  );

  return v_product;
end;
$$;


-- 3. FUNCTION PERMISSIONS
revoke all on function public.restock_product(uuid, int, numeric)
from public, anon;

revoke all on function public.adjust_stock(uuid, int, text)
from public, anon;

grant execute on function public.restock_product(uuid, int, numeric)
to authenticated;

grant execute on function public.adjust_stock(uuid, int, text)
to authenticated;
