import { HEALTHY_STOCK_MULTIPLIER } from '@/config/constants'
import type { Product } from '@/types/database.types'

export type StockStatus = 'healthy' | 'warning' | 'critical'

// Same rule as the low-stock list: healthy above 1.5x the reorder threshold,
// warning at or below it, critical at zero.
export function getStockStatus(
  product: Pick<Product, 'stock_quantity' | 'reorder_threshold'>,
): StockStatus {
  if (product.stock_quantity <= 0) return 'critical'
  if (product.stock_quantity <= product.reorder_threshold * HEALTHY_STOCK_MULTIPLIER) {
    return 'warning'
  }
  return 'healthy'
}
