-- Owner: R8. Run after 001_schema.sql.
-- Records one sale: checks stock, takes prices from products (never from the
-- client), saves the sale and its items, lowers stock and logs the movement.
-- Everything happens in one transaction, so a failed sale changes nothing.
-- Calling it again with the same p_client_id returns the existing sale, so an
-- offline replay can never sell twice.
create or replace function public.process_sale(
  p_client_id uuid,
  p_payment_method text,
  p_items jsonb
)
returns public.sales
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_sale public.sales;
  v_product public.products;
  v_line record;
  v_total numeric(10,2) := 0;
begin
  if v_user is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;
  if not exists (select 1 from public.profiles where id = v_user) then
    raise exception 'NO_PROFILE';
  end if;
  if p_client_id is null then
    raise exception 'MISSING_CLIENT_ID';
  end if;
  if p_payment_method is null or p_payment_method not in ('cash', 'momo') then
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_SALE';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) i
    where i->>'product_id' is null or coalesce((i->>'quantity')::int, 0) <= 0
  ) then
    raise exception 'INVALID_ITEM';
  end if;

  -- two requests with the same client_id wait for each other here
  perform pg_advisory_xact_lock(hashtextextended(p_client_id::text, 0));

  select * into v_sale from public.sales where client_id = p_client_id;
  if found then
    if v_sale.attendant_id <> v_user and not public.is_admin() then
      raise exception 'FORBIDDEN';
    end if;
    return v_sale;
  end if;

  insert into public.sales (client_id, attendant_id, total_amount, payment_method)
  values (p_client_id, v_user, 0, p_payment_method)
  returning * into v_sale;

  -- one line per product (repeated products are added together); lock rows in
  -- id order so two sales of the same products cannot deadlock
  for v_line in
    select (i->>'product_id')::uuid as product_id, sum((i->>'quantity')::int)::int as quantity
    from jsonb_array_elements(p_items) i
    group by 1
    order by 1
  loop
    select * into v_product
    from public.products
    where id = v_line.product_id and is_active
    for update;

    if not found then
      raise exception 'PRODUCT_NOT_FOUND' using detail = v_line.product_id::text;
    end if;
    if v_product.stock_quantity < v_line.quantity then
      raise exception 'INSUFFICIENT_STOCK' using detail = v_line.product_id::text;
    end if;

    insert into public.sale_items (sale_id, product_id, quantity, unit_price, unit_cost)
    values (v_sale.id, v_product.id, v_line.quantity, v_product.selling_price, v_product.cost_price);

    update public.products
    set stock_quantity = stock_quantity - v_line.quantity
    where id = v_product.id;

    insert into public.stock_movements (product_id, user_id, movement_type, quantity_delta, reason)
    values (v_product.id, v_user, 'sale', -v_line.quantity, 'Sale #' || v_sale.receipt_number);

    v_total := v_total + v_product.selling_price * v_line.quantity;
  end loop;

  update public.sales set total_amount = v_total where id = v_sale.id
  returning * into v_sale;

  return v_sale;
end
$$;

revoke all on function public.process_sale(uuid, text, jsonb) from public, anon;
grant execute on function public.process_sale(uuid, text, jsonb) to authenticated;
