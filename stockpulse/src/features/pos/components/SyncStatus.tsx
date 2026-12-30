import { useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/Button'
import {
  dismissFailedSale,
  getFailedCount,
  getFailedSales,
  getQueuedCount,
  subscribeToQueue,
} from '../offline/offlineQueue'

/** Shows sales waiting to send, and sales the server refused (kept so nothing is lost silently). */
export function SyncStatus() {
  const waiting = useSyncExternalStore(subscribeToQueue, getQueuedCount)
  const failedCount = useSyncExternalStore(subscribeToQueue, getFailedCount)
  if (waiting === 0 && failedCount === 0) return null

  return (
    <section aria-label="Sales sync" className="mb-4 space-y-2">
      {waiting > 0 && (
        <p role="status" className="rounded-lg bg-warn-bg p-3 text-warn-fg">
          {waiting} sale{waiting === 1 ? '' : 's'} saved on this device, waiting to be
          sent.
        </p>
      )}
      {getFailedSales().map((sale) => (
        <div
          key={sale.client_id}
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg bg-crit-bg p-3 text-crit-fg"
        >
          <span>
            A sale from {new Date(sale.created_at).toLocaleString()} could not be saved:{' '}
            {sale.reason}. {sale.items.reduce((n, i) => n + i.quantity, 0)} item(s),{' '}
            {sale.payment_method}. Tell your manager.
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => dismissFailedSale(sale.client_id)}
          >
            Dismiss
          </Button>
        </div>
      ))}
    </section>
  )
}
