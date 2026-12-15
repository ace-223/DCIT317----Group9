import type { Product } from '@/types/database.types'

// Temporary data. Replace with real products once the database is ready.
const make = (id: string, name: string, category: string, price: number, stock: number): Product => ({
  id,
  sku: `SKU-${id}`,
  name,
  category,
  cost_price: 0,
  selling_price: price,
  stock_quantity: stock,
  reorder_threshold: 5,
  is_active: true,
  updated_at: '2026-12-14T00:00:00Z',
})

export const sampleProducts: Product[] = [
  make('1', 'Bottled water', 'Beverages', 3, 40),
  make('2', 'Malt drink', 'Beverages', 8, 24),
  make('3', 'Biscuits', 'Snacks', 5, 30),
  make('4', 'Bar soap', 'Toiletries', 7.5, 12),
  make('5', 'Exercise book', 'Stationery', 6, 0),
  make('6', 'Rice 1kg', 'Groceries', 22, 10),
]