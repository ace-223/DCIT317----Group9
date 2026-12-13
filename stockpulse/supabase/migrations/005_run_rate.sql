-- Owner: R9. Run after 001_schema.sql.
-- 7-day sales run rate and suggested order quantity (14 days of cover).
-- security_invoker makes the view obey the RLS policies on the tables.
create or replace view public.product_run_rate
with (security_invoker = true) as
with sold as (
  select si.product_id, sum(si.quantity) as units
  from public.sale_items si
  join public.sales s on s.id = si.sale_id
  where s.created_at >= now() - interval '7 days'
  group by si.product_id
)
select
  p.id as product_id,
  coalesce(sold.units, 0)::int as units_sold_7d,
  round(coalesce(sold.units, 0) / 7.0, 2) as daily_rate,
  -- null means nothing sold this week, so days of cover is unknown
  round(p.stock_quantity * 7.0 / nullif(sold.units, 0), 1) as days_of_cover,
  greatest(ceil(coalesce(sold.units, 0) * 14 / 7.0) - p.stock_quantity, 0)::int
    as suggested_order_qty
from public.products p
left join sold on sold.product_id = p.id
where p.is_active;

grant select on public.product_run_rate to authenticated;
