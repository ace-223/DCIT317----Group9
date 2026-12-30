import { supabase } from '@/lib/supabase'
import type { Sale } from '@/types/database.types'
import type { QueuedSale } from '../offline/offlineQueue'
import { OfflineError, toSaleError } from './saleErrors'

export type SalePayload = Pick<QueuedSale, 'client_id' | 'payment_method' | 'items'>

/**
 * Calls process_sale. Throws OfflineError (keep the sale and retry later),
 * InsufficientStockError or SaleRejectedError (the sale was refused).
 * The same client_id always returns the same sale, so a retry never sells twice.
 */
export async function processSale(sale: SalePayload): Promise<Sale> {
  try {
    const { data, error, status } = await supabase.rpc('process_sale', {
      p_client_id: sale.client_id,
      p_payment_method: sale.payment_method,
      p_items: sale.items,
    })
    if (error) throw toSaleError(error, status)
    return data as Sale
  } catch (e) {
    // A request that never got an answer is thrown by the browser as a TypeError.
    if (e instanceof TypeError) throw new OfflineError(e.message)
    throw e
  }
}
