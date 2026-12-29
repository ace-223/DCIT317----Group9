-- Sample products for testing. Safe to run more than once.
-- Stock levels are mixed on purpose: healthy, low and out of stock.
insert into public.products
  (sku, name, category, cost_price, selling_price, stock_quantity, reorder_threshold) values
  ('BEV-001', 'Bottled water', 'Beverages', 2.00, 3.00, 40, 12),
  ('BEV-002', 'Malt drink', 'Beverages', 6.00, 8.00, 24, 10),
  ('BEV-003', 'Fruit juice 1L', 'Beverages', 14.00, 18.00, 6, 6),
  ('SNK-001', 'Biscuits', 'Snacks', 3.50, 5.00, 30, 10),
  ('SNK-002', 'Plantain chips', 'Snacks', 4.00, 6.00, 3, 8),
  ('TOI-001', 'Bar soap', 'Toiletries', 5.50, 7.50, 12, 6),
  ('TOI-002', 'Toothpaste', 'Toiletries', 12.00, 16.00, 4, 5),
  ('STA-001', 'Exercise book', 'Stationery', 4.00, 6.00, 0, 10),
  ('STA-002', 'Ballpoint pen', 'Stationery', 1.50, 2.50, 50, 15),
  ('GRO-001', 'Rice 1kg', 'Groceries', 17.00, 22.00, 10, 5),
  ('GRO-002', 'Canned mackerel', 'Groceries', 13.00, 17.00, 20, 8),
  ('HOU-001', 'Washing powder', 'Household', 9.00, 12.00, 15, 6),
  ('HOU-002', 'Toilet roll', 'Household', 3.00, 4.50, 0, 12)
on conflict (sku) do nothing;
