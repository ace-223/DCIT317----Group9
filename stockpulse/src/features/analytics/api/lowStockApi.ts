import { HEALTHY_STOCK_MULTIPLIER } from '@/config/constants'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/types/database.types'
import { calculateRunRate, type RunRate } from '@/utils/calculateRunRate'

type ProductRow = Pick<
  Product,
  'id' | 'sku' | 'name' | 'stock_quantity' | 'reorder_threshold' | 'cost_price'
>

export interface LowStockItem extends ProductRow, RunRate {
  level: 'critical' | 'warning'
}

export async function fetchLowStock(): Promise<LowStockItem[]> {
  const [products, rates] = await Promise.all([
    supabase
      .from('products')
      .select('id, sku, name, stock_quantity, reorder_threshold, cost_price')
      .eq('is_active', true),
    supabase.from('product_run_rate').select('*'),
  ])
  if (products.error) throw products.error
  if (rates.error) throw rates.error

  const rateById = new Map(
    (rates.data as (RunRate & { product_id: string })[]).map((r) => [r.product_id, r]),
  )

  return (products.data as ProductRow[])
    .filter((p) => p.stock_quantity <= p.reorder_threshold * HEALTHY_STOCK_MULTIPLIER)
    .map((p): LowStockItem => {
      const rate = rateById.get(p.id) ?? calculateRunRate(0, p.stock_quantity)
      return { ...p, ...rate, level: p.stock_quantity <= 0 ? 'critical' : 'warning' }
    })
    .sort(
      (a, b) =>
        Number(b.level === 'critical') - Number(a.level === 'critical') ||
        (a.days_of_cover ?? Infinity) - (b.days_of_cover ?? Infinity),
    )
}
