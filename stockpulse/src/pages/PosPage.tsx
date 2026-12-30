import { ProductGrid } from '@/features/pos/components/ProductGrid'
import { CartDrawer } from '@/features/pos/components/CartDrawer'
import { ReceiptModal } from '@/features/pos/components/ReceiptModal'
import { SyncStatus } from '@/features/pos/components/SyncStatus'
import { useCheckout } from '@/features/pos/hooks/useCheckout'
import { useOfflineSync } from '@/features/pos/hooks/useOfflineSync'
import { useShortcuts } from '@/features/pos/hooks/useShortcuts'
import { selectTotal, useCartStore } from '@/features/pos/store/useCartStore'
import { useProducts } from '@/features/inventory/hooks/useProducts'

export function PosPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore(selectTotal)
  const setQuantity = useCartStore((s) => s.setQuantity)
  const removeItem = useCartStore((s) => s.removeItem)
  const clear = useCartStore((s) => s.clear)

  const { data: products, isPending, error, refetch } = useProducts()
  const checkout = useCheckout()

  useOfflineSync()
  useShortcuts(checkout.checkout)

  return (
    <main className="p-4 md:p-6">
      <h1 className="mb-4 text-2xl font-semibold text-forest">Point of sale</h1>
      <SyncStatus />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div>
          {isPending && <p className="text-muted">Loading products…</p>}
          {error && (
            <p role="alert" className="rounded-lg bg-crit-bg p-3 text-crit-fg">
              Could not load products.{' '}
              <button type="button" className="underline" onClick={() => refetch()}>
                Try again
              </button>
            </p>
          )}
          {products && <ProductGrid products={products} />}
        </div>

        <CartDrawer
          items={items}
          total={total}
          paymentMethod={checkout.paymentMethod}
          error={checkout.error}
          notice={checkout.notice}
          onPaymentMethodChange={checkout.setPaymentMethod}
          onQuantityChange={setQuantity}
          onRemove={removeItem}
          onClear={clear}
          onCheckout={checkout.checkout}
          onDismissMessage={checkout.dismissMessages}
        />
      </div>
      {checkout.receipt && (
        <ReceiptModal receipt={checkout.receipt} onClose={checkout.closeReceipt} />
      )}
    </main>
  )
}
