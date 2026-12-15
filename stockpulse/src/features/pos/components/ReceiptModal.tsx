import { useEffect, useRef } from 'react'
import { CURRENCY_SYMBOL } from '@/config/constants'
import type { CartItem } from '@/features/pos/store/useCartStore'
export interface Receipt {
  items: CartItem[]
  total: number
  date: Date
}

// Temporary popup: switch to R2's Modal once it is pushed.
export function ReceiptModal({ receipt, onClose }: { receipt: Receipt; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog ref={ref} onClose={onClose} aria-label="Receipt" className="m-auto w-80 rounded-lg bg-surface p-5 text-ink backdrop:bg-black/40">
      <h2 className="text-lg font-semibold text-forest">Receipt</h2>
      <p className="mb-3 text-sm text-muted">{receipt.date.toLocaleString()}</p>
      {receipt.items.map(({ product, quantity }) => (
        <p key={product.id} className="flex justify-between tabular-nums">
          <span>
            {quantity} x {product.name}
          </span>
          <span>{(product.selling_price * quantity).toFixed(2)}</span>
        </p>
      ))}
      <p className="mt-3 flex justify-between border-t border-line pt-3 font-semibold tabular-nums">
        <span>Total</span>
        <span>
          {CURRENCY_SYMBOL} {receipt.total.toFixed(2)}
        </span>
      </p>
      <button type="button" onClick={() => ref.current?.close()} className="mt-4 w-full rounded-lg bg-forest py-2 text-white">
        New sale
      </button>
    </dialog>
  )
}