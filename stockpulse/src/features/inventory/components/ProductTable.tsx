import { Button } from '@/components/ui/Button'
import { StockBadge } from '@/components/ui/StockBadge'
import type { Product } from '@/types/database.types'
import { formatCurrency } from '@/utils/formatCurrency'
import { getStockStatus, type StockStatus } from '../utils/stockStatus'

interface ProductTableProps {
  products: Product[]
  onEdit: (product: Product) => void
  onDeactivate: (product: Product) => void
  onReactivate: (product: Product) => void
  /** Id of the product being saved, so its buttons are disabled meanwhile. */
  busyId?: string | null
  emptyMessage?: string
}

const STATUS_LABELS: Record<StockStatus, string> = {
  healthy: 'In stock',
  warning: 'Low',
  critical: 'Out of stock',
}

const COLUMNS = ['Product', 'Category', 'Cost', 'Price', 'Stock', 'Status', 'Actions']

export function ProductTable({
  products,
  onEdit,
  onDeactivate,
  onReactivate,
  busyId = null,
  emptyMessage = 'No products found.',
}: ProductTableProps) {
  if (products.length === 0) {
    return (
      <p className="rounded-xl border border-line bg-surface p-6 text-center text-muted">
        {emptyMessage}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-canvas text-muted">
          <tr>
            {COLUMNS.map((heading) => (
              <th
                key={heading}
                scope="col"
                className={[
                  'px-4 py-2 font-medium',
                  ['Cost', 'Price', 'Stock'].includes(heading) ? 'text-right' : '',
                ].join(' ')}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {products.map((product) => {
            const busy = busyId === product.id
            const status = getStockStatus(product)

            return (
              <tr
                key={product.id}
                className={[
                  'border-t border-line hover:bg-canvas',
                  product.is_active ? '' : 'text-muted',
                ].join(' ')}
              >
                <td className="px-4 py-2">
                  <div className={product.is_active ? 'font-medium text-ink' : ''}>
                    {product.name}
                  </div>
                  <div className="text-xs text-muted">{product.sku}</div>
                </td>
                <td className="px-4 py-2">{product.category}</td>
                <td className="px-4 py-2 text-right">
                  {formatCurrency(product.cost_price)}
                </td>
                <td className="px-4 py-2 text-right">
                  {formatCurrency(product.selling_price)}
                </td>
                <td className="px-4 py-2 text-right">{product.stock_quantity}</td>
                <td className="px-4 py-2 whitespace-nowrap">
                  {product.is_active ? (
                    <StockBadge status={status} label={STATUS_LABELS[status]} />
                  ) : (
                    <span className="text-xs font-medium">Inactive</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      aria-label={`Edit ${product.name}`}
                      onClick={() => onEdit(product)}
                    >
                      Edit
                    </Button>
                    {product.is_active ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        aria-label={`Deactivate ${product.name}`}
                        onClick={() => onDeactivate(product)}
                      >
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        aria-label={`Reactivate ${product.name}`}
                        onClick={() => onReactivate(product)}
                      >
                        Reactivate
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
