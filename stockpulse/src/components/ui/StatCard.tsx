import type { ReactNode } from 'react'

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon?: ReactNode
  trend?: {
    value: string
    positive?: boolean
  }
  className?: string
}

export function StatCard({
  title,
  value,
  description,
  icon,
  trend,
  className = '',
}: StatCardProps) {
  return (
    <article
      className={[
        'rounded-xl border border-line bg-surface p-5 shadow-sm',
        className,
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink tabular-nums">
            {value}
          </p>
        </div>

        {icon && (
          <div className="rounded-lg bg-canvas p-3 text-forest">
            {icon}
          </div>
        )}
      </div>

      {(description || trend) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          {trend && (
            <span
              className={
                trend.positive === undefined
                  ? 'font-medium text-muted'
                  : trend.positive
                    ? 'font-medium text-ok-fg'
                    : 'font-medium text-crit-fg'
              }
            >
              {trend.value}
            </span>
          )}

          {description && <span className="text-muted">{description}</span>}
        </div>
      )}
    </article>
  )
}
