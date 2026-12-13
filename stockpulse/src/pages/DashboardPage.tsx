import { useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { CURRENCY_SYMBOL } from '@/config/constants'
import { fetchLowStock } from '@/features/analytics/api/lowStockApi'
import { LowStockAlertPanel } from '@/features/analytics/components/LowStockAlertPanel'
import { getQueuedCount, subscribeToQueue } from '@/features/pos/offline/offlineQueue'

// TODO: swap for R2's StatCard and formatCurrency when they are merged.
function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}

export function DashboardPage() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['low-stock'],
    queryFn: fetchLowStock,
    refetchInterval: 60_000,
  })
  const queued = useSyncExternalStore(subscribeToQueue, getQueuedCount)

  const items = data ?? []
  const out = items.filter((i) => i.level === 'critical').length
  const cost = items.reduce((sum, i) => sum + i.suggested_order_qty * i.cost_price, 0)

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-2xl font-semibold text-forest">Dashboard</h1>

      {queued > 0 && (
        <p className="rounded-lg bg-warn-bg p-3 text-warn-fg">
          Sales on this device waiting to sync: {queued}
        </p>
      )}

      {error && (
        <div role="alert" className="rounded-lg bg-crit-bg p-3 text-crit-fg">
          Could not load stock levels. Check your connection.{' '}
          <button className="underline" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      )}

      {isPending && <p className="text-muted">Loading stock levels…</p>}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Out of stock" value={out} />
            <Stat label="Running low" value={items.length - out} />
            <Stat
              label="Suggested order cost"
              value={`${CURRENCY_SYMBOL}${cost.toFixed(2)}`}
            />
          </div>
          <LowStockAlertPanel items={items} />
        </>
      )}
    </div>
  )
}
