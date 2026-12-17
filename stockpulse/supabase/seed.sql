-- Sample products for testing. Safe to run more than once.
insert into public.products (sku, name, category, cost_price, selling_price, stock_quantity) values
  ('BEV-001', 'Bottled water', 'Beverages', 2.00, 3.00, 40),
  ('BEV-002', 'Malt drink', 'Beverages', 6.00, 8.00, 24),
  ('SNK-001', 'Biscuits', 'Snacks', 3.50, 5.00, 30),
  ('TOI-001', 'Bar soap', 'Toiletries', 5.50, 7.50, 12),
  ('STA-001', 'Exercise book', 'Stationery', 4.00, 6.00, 0),
  ('GRO-001', 'Rice 1kg', 'Groceries', 17.00, 22.00, 10)
on conflict (sku) do nothing;
