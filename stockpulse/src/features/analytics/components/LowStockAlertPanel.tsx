import type { LowStockItem } from '../api/lowStockApi'

// TODO: swap this badge for R2's StockBadge when it is merged.
function Badge({ level }: { level: LowStockItem['level'] }) {
  const style =
    level === 'critical' ? 'bg-crit-bg text-crit-fg' : 'bg-warn-bg text-warn-fg'
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>
      {level === 'critical' ? 'Out of stock' : 'Low'}
    </span>
  )
}

export function LowStockAlertPanel({ items }: { items: LowStockItem[] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <h2 className="border-b border-line px-4 py-3 font-semibold text-forest">
        Restock list
      </h2>
      {items.length === 0 ? (
        <p className="p-4 text-muted">No products are low on stock.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-canvas text-muted">
              <tr>
                {[
                  'Product',
                  'Status',
                  'In stock',
                  'Sold per day',
                  'Days left',
                  'Order',
                ].map((h) => (
                  <th key={h} className="px-4 py-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {items.map((item) => (
                <tr key={item.id} className="border-t border-line hover:bg-canvas">
                  <td className="px-4 py-2">
                    {item.name}
                    <div className="text-xs text-muted">{item.sku}</div>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <Badge level={item.level} />
                  </td>
                  <td className="px-4 py-2">{item.stock_quantity}</td>
                  <td className="px-4 py-2">{item.daily_rate}</td>
                  <td className="px-4 py-2">{item.days_of_cover ?? 'No recent sales'}</td>
                  <td className="px-4 py-2 text-base font-semibold text-terracotta">
                    {item.suggested_order_qty}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
