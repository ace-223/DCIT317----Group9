import { useState } from 'react'
import { CURRENCY_SYMBOL } from '@/config/constants'
import type { Product } from '@/types/database.types'
import { useCartStore } from '../store/useCartStore'

export function ProductGrid({ products }: { products: Product[] }) {
  const [search, setSearch] = useState('')
  const addItem = useCartStore((s) => s.addItem)
  const term = search.trim().toLowerCase()
  const visible = products.filter(
    (p) => p.is_active && `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(term),
  )

  return (
    <section>
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search products"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 w-full rounded-lg border border-line bg-surface px-4 py-3"
      />
      {visible.length === 0 && <p className="text-muted">No products found.</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {visible.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => addItem(p)}
            disabled={p.stock_quantity <= 0}
            className="rounded-lg border border-line bg-surface p-4 text-left hover:border-forest disabled:opacity-50"
          >
            <span className="block font-medium">{p.name}</span>
            <span className="block tabular-nums text-forest">
              {CURRENCY_SYMBOL} {p.selling_price.toFixed(2)}
            </span>
            <span className="block text-sm text-muted">
              {p.stock_quantity > 0 ? `${p.stock_quantity} in stock` : 'Out of stock'}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}