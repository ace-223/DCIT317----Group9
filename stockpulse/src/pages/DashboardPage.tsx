import { useQuery } from '@tanstack/react-query'
import { PackageX, TriangleAlert, Wallet, type LucideIcon } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { StatCard } from '@/components/ui/StatCard'
import { fetchLowStock } from '@/features/analytics/api/lowStockApi'
import { LowStockAlertPanel } from '@/features/analytics/components/LowStockAlertPanel'
import { getQueuedCount, subscribeToQueue } from '@/features/pos/offline/offlineQueue'
import { formatCurrency } from '@/utils/formatCurrency'

const TONES = {
  crit: { border: 'border-t-crit-fg', icon: 'text-crit-fg' },
  warn: { border: 'border-t-warn-fg', icon: 'text-warn-fg' },
  ok: { border: 'border-t-ok-fg', icon: 'text-ok-fg' },
}

// TODO(R2): StatCard has no tone prop yet. Replace this wrapper when it does.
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
    <StatCard
      title={label}
      value={value}
      className={`border-t-4 ${TONES[tone].border}`}
      icon={<Icon className={`size-6 ${TONES[tone].icon}`} aria-hidden="true" />}
    />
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
      {/* TODO(R3 shell): once AppShell wraps this page, delete this header; the Topbar shows the title. */}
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
              value={formatCurrency(cost)}
            />
          </div>
          <LowStockAlertPanel items={items} />
        </>
      )}
    </div>
  )
}
