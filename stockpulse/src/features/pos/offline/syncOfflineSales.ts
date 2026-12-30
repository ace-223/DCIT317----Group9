// Owner: R8. Sends sales saved offline to the database, oldest first.
import { processSale, type SalePayload } from '../api/salesApi'
import { InsufficientStockError, OfflineError } from '../api/saleErrors'
import { getQueuedSales, moveToFailed, removeQueuedSale } from './offlineQueue'

export interface SyncResult {
  synced: number
  failed: number
  /** true when we stopped because the network is still down */
  offline: boolean
}

let running: Promise<SyncResult> | null = null

/**
 * One run at a time. A sale leaves the queue only after the database accepted it
 * (or refused it for good, in which case it moves to the failed list).
 * `send` is a parameter so tests can replace the network call.
 */
export function syncOfflineSales(
  send: (sale: SalePayload) => Promise<unknown> = processSale,
): Promise<SyncResult> {
  running ??= run(send).finally(() => {
    running = null
  })
  return running
}

async function run(send: (sale: SalePayload) => Promise<unknown>): Promise<SyncResult> {
  const result: SyncResult = { synced: 0, failed: 0, offline: false }
  for (const sale of getQueuedSales()) {
    try {
      await send(sale)
      removeQueuedSale(sale.client_id)
      result.synced++
    } catch (error) {
      if (error instanceof OfflineError) {
        result.offline = true
        break // still offline: keep this and every later sale
      }
      const reason =
        error instanceof InsufficientStockError
          ? 'Not enough stock when the sale reached the server'
          : error instanceof Error
            ? error.message
            : 'The sale was refused'
      moveToFailed(sale, reason)
      result.failed++
    }
  }
  return result
}
