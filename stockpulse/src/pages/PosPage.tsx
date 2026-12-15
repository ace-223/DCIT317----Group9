import { CURRENCY_SYMBOL } from '@/config/constants'
import { ProductGrid } from '@/features/pos/components/ProductGrid'
import { sampleProducts } from '@/features/pos/components/sampleProducts'
import { selectTotal, useCartStore } from '@/features/pos/store/useCartStore'

export function PosPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore(selectTotal)
  const setQuantity = useCartStore((s) => s.setQuantity)
  const clear = useCartStore((s) => s.clear)

  return (
    <main className="p-4 md:p-6">
      <h1 className="mb-4 text-2xl font-semibold text-forest">Point of sale</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <ProductGrid products={sampleProducts} />

        {/* Temporary cart: replace with R8's CartDrawer. */}
        <aside className="h-fit rounded-lg border border-line bg-surface p-4">
          <h2 className="mb-3 font-semibold">Cart</h2>
          {items.length === 0 && <p className="text-muted">Tap a product to add it.</p>}
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="mb-2 flex items-center gap-2">
              <span className="flex-1">{product.name}</span>
              <button type="button" aria-label={`Remove one ${product.name}`} className="rounded border border-line px-3 py-1" onClick={() => setQuantity(product.id, quantity - 1)}>
                -
              </button>
              <span className="tabular-nums">{quantity}</span>
              <button type="button" aria-label={`Add one ${product.name}`} className="rounded border border-line px-3 py-1" onClick={() => setQuantity(product.id, quantity + 1)}>
                +
              </button>
            </div>
          ))}
          <p className="mt-3 border-t border-line pt-3 text-lg font-semibold tabular-nums">
            Total: {CURRENCY_SYMBOL} {total.toFixed(2)}
          </p>
          <button type="button" onClick={clear} disabled={items.length === 0} className="mt-2 text-terracotta disabled:opacity-50">
            Clear cart
          </button>
        </aside>
      </div>
    </main>
  )
}