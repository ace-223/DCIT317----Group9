import { Minus, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { PAYMENT_METHODS, type PaymentMethod } from '@/config/constants'
import { formatCurrency } from '@/utils/formatCurrency'
import type { CartItem } from '../store/useCartStore'

const LABELS: Record<PaymentMethod, string> = { cash: 'Cash', momo: 'MoMo' }

interface CartDrawerProps {
  items: CartItem[]
  total: number
  paymentMethod: PaymentMethod
  error: string | null
  notice: string | null
  onPaymentMethodChange: (method: PaymentMethod) => void
  onQuantityChange: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
  onClear: () => void
  onCheckout: () => void
  onDismissMessage: () => void
}

export function CartDrawer({
  items,
  total,
  paymentMethod,
  error,
  notice,
  onPaymentMethodChange,
  onQuantityChange,
  onRemove,
  onClear,
  onCheckout,
  onDismissMessage,
}: CartDrawerProps) {
  return (
    <aside
      aria-label="Cart"
      className="h-fit rounded-xl border border-line bg-surface p-4 shadow-sm lg:sticky lg:top-4"
    >
      <h2 className="mb-3 font-semibold text-forest">Cart</h2>

      {error && (
        <p
          role="alert"
          className="mb-3 flex justify-between gap-2 rounded-lg bg-crit-bg p-3 text-sm text-crit-fg"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onDismissMessage}
            aria-label="Dismiss message"
            className="font-semibold"
          >
            ×
          </button>
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="mb-3 flex justify-between gap-2 rounded-lg bg-ok-bg p-3 text-sm text-ok-fg"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={onDismissMessage}
            aria-label="Dismiss message"
            className="font-semibold"
          >
            ×
          </button>
        </p>
      )}

      {items.length === 0 && <p className="text-muted">Tap a product to add it.</p>}

      <ul className="divide-y divide-line">
        {items.map(({ product, quantity }) => (
          <li key={product.id} className="flex items-center gap-2 py-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate">{product.name}</span>
              <span className="block text-sm tabular-nums text-muted">
                {formatCurrency(product.selling_price * quantity)}
              </span>
            </span>
            <button
              type="button"
              aria-label={`Remove one ${product.name}`}
              className="rounded-lg border border-line p-2 hover:bg-canvas"
              onClick={() => onQuantityChange(product.id, quantity - 1)}
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <span className="w-6 text-center tabular-nums">{quantity}</span>
            <button
              type="button"
              aria-label={`Add one ${product.name}`}
              disabled={quantity >= product.stock_quantity}
              className="rounded-lg border border-line p-2 hover:bg-canvas disabled:opacity-40"
              onClick={() => onQuantityChange(product.id, quantity + 1)}
            >
              <Plus size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Remove ${product.name} from cart`}
              className="rounded-lg p-2 text-terracotta hover:bg-canvas"
              onClick={() => onRemove(product.id)}
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <fieldset className="mt-4">
        <legend className="mb-1 text-sm text-muted">Payment</legend>
        <div className="grid grid-cols-2 gap-2">
          {PAYMENT_METHODS.map((method) => (
            <button
              key={method}
              type="button"
              aria-pressed={paymentMethod === method}
              onClick={() => onPaymentMethodChange(method)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                paymentMethod === method
                  ? 'border-forest bg-forest text-white'
                  : 'border-line bg-surface hover:bg-canvas'
              }`}
            >
              {LABELS[method]}
            </button>
          ))}
        </div>
      </fieldset>

      <p className="mt-4 flex justify-between border-t border-line pt-3 text-lg font-semibold tabular-nums">
        <span>Total</span>
        <span>{formatCurrency(total)}</span>
      </p>

      <Button
        size="lg"
        className="mt-3 w-full"
        disabled={items.length === 0}
        onClick={onCheckout}
      >
        Complete sale (F2)
      </Button>
      <Button
        variant="ghost"
        className="mt-2 w-full"
        disabled={items.length === 0}
        onClick={onClear}
      >
        Clear cart
      </Button>
    </aside>
  )
}
