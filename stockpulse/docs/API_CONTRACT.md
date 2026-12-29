# API contract (confirmed; tell the R4 owner before changing it)

Frontend talks to Supabase through `src/lib/supabase.ts`. Tables, views and RPCs are typed in `src/types/database.types.ts`.

## Tables
`profiles`, `products`, `sales` (+ `client_id uuid unique`, see below), `sale_items`, `stock_movements`.

Clients can only read `sales`, `sale_items` and `stock_movements`; the RPCs write them, so they must be `SECURITY DEFINER` and check who is calling. Only admins can write `products` directly.

`process_sale` takes prices from `products`, never from the client, and saves both `unit_price` and `unit_cost` on each `sale_items` row. Margin reports use that saved `unit_cost`.

## RPCs
| Function | Owner | Arguments | Returns / errors |
|---|---|---|---|
| `process_sale` | R8 | `p_client_id uuid`, `p_payment_method text`, `p_items jsonb` (`[{product_id, quantity}]`) | the sale row incl. `receipt_number`. Error `INSUFFICIENT_STOCK` with the `product_id`. Calling again with the same `p_client_id` returns the existing sale, so offline replays never double-sell. |
| `restock_product` | R6 | `p_product_id uuid`, `p_quantity int`, `p_unit_cost numeric` | updated product; writes a `restock` movement and updates `cost_price` |
| `adjust_stock` | R6 | `p_product_id uuid`, `p_delta int`, `p_reason text` | updated product; reason is required and must be one of the reason codes |

## Views / report functions
| Name | Owner | Shape |
|---|---|---|
| `product_run_rate` | R9 | `product_id, units_sold_7d, daily_rate, days_of_cover, suggested_order_qty` |
| `daily_sales(from, to)` | R10 | `day, revenue, gross_margin, sale_count` |
| `top_products(from, to, n)` | R10 | `product_id, name, units, revenue` |
| `eod_summary(day)` | R10 | revenue, margin, top SKUs, stock variance for the day |

## Offline queued sale (R9 stores, R8 syncs)
`{ client_id, created_at, payment_method, items: [{ product_id, quantity }] }`
