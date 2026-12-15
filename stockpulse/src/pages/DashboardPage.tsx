import { useQuery } from '@tanstack/react-query'
import { PackageX, TriangleAlert, Wallet, type LucideIcon } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { CURRENCY_SYMBOL } from '@/config/constants'
import { fetchLowStock } from '@/features/analytics/api/lowStockApi'
import { LowStockAlertPanel } from '@/features/analytics/components/LowStockAlertPanel'
import { getQueuedCount, subscribeToQueue } from '@/features/pos/offline/offlineQueue'

// TODO: swap for R2's StatCard and formatCurrency when they are merged.
const TONES = {
  crit: { card: 'border-t-crit-fg', icon: 'bg-crit-bg text-crit-fg' },
  warn: { card: 'border-t-warn-fg', icon: 'bg-warn-bg text-warn-fg' },
  ok: { card: 'border-t-ok-fg', icon: 'bg-ok-bg text-ok-fg' },
}

function Stat({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string
  value: string | number
  tone: keyof typeof TONES
  icon: LucideIcon
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl border border-t-4 border-line bg-surface p-5 shadow-sm ${TONES[tone].card}`}
    >
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">{value}</p>
      </div>
      <span className={`rounded-full p-3 ${TONES[tone].icon}`}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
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
    <div className="space-y-5 p-6">
      <header className="rounded-xl bg-forest p-6 text-surface">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm opacity-80">What needs restocking today</p>
      </header>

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
            <Stat label="Out of stock" value={out} tone="crit" icon={PackageX} />
            <Stat
              label="Running low"
              value={items.length - out}
              tone="warn"
              icon={TriangleAlert}
            />
            <Stat
              label="Suggested order cost"
              tone="ok"
              icon={Wallet}
              value={`${CURRENCY_SYMBOL}${cost.toFixed(2)}`}
            />
          </div>
          <LowStockAlertPanel items={items} />
        </>
      )}
    </div>
  )
}
