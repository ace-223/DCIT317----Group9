type StockStatus = 'healthy' | 'warning' | 'critical'

interface StockBadgeProps {
  status: StockStatus
  label?: string
  className?: string
}

const statusStyles: Record<StockStatus, string> = {
  healthy: 'bg-ok-bg text-ok-fg',
  warning: 'bg-warn-bg text-warn-fg',
  critical: 'bg-crit-bg text-crit-fg',
}

const defaultLabels: Record<StockStatus, string> = {
  healthy: 'In stock',
  warning: 'Low stock',
  critical: 'Critical',
}

export function StockBadge({
  status,
  label,
  className = '',
}: StockBadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
        statusStyles[status],
        className,
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current"
      />
      {label ?? defaultLabels[status]}
    </span>
  )
}
