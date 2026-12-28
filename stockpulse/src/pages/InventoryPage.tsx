import { useCallback, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PRODUCT_CATEGORIES } from '@/config/constants'
import {
  ProductFormModal,
  ProductTable,
  useProducts,
  useSetProductActive,
} from '@/features/inventory'
import type { Product } from '@/types/database.types'

// Owner: R5. Admins add, edit and deactivate products here.
export function InventoryPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [showInactive, setShowInactive] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [deactivating, setDeactivating] = useState<Product | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const { data, error, isPending, refetch } = useProducts(showInactive)
  const setActive = useSetProductActive()
  const busyId = setActive.isPending ? (setActive.variables?.id ?? null) : null

  const closeForm = useCallback(() => setFormOpen(false), [])
  const closeDeactivate = useCallback(() => {
    setDeactivating(null)
    setActionError(null)
  }, [])

  const term = search.trim().toLowerCase()
  const all = data ?? []
  const visible = all.filter(
    (p) =>
      (category === '' || p.category === category) &&
      `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(term),
  )
  const filtering = term !== '' || category !== ''

  function openForm(product: Product | null) {
    setEditing(product)
    setFormOpen(true)
  }

  async function changeActive(product: Product, isActive: boolean) {
    setActionError(null)
    try {
      await setActive.mutateAsync({ id: product.id, isActive })
      setDeactivating(null)
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Could not update the product.')
    }
  }

  const emptyMessage = filtering
    ? 'No products match your search.'
    : 'No products yet. Add your first product to get started.'

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-forest">Inventory</h1>
        <Button onClick={() => openForm(null)}>Add product</Button>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-56 flex-1">
          <Input
            label="Search products"
            type="search"
            placeholder="Name, SKU or category"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="category-filter" className="text-sm font-medium text-ink">
            Category
          </label>
          <select
            id="category-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
          >
            <option value="">All categories</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2 pb-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="size-4 accent-forest"
          />
          Show inactive products
        </label>
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-crit-bg p-3 text-crit-fg">
          Could not load products. Check your connection.{' '}
          <button type="button" className="underline" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      )}

      {actionError && !deactivating && (
        <div role="alert" className="rounded-lg bg-crit-bg p-3 text-crit-fg">
          {actionError}
        </div>
      )}

      {isPending && <p className="text-muted">Loading products…</p>}

      {data && (
        <>
          <p aria-live="polite" className="text-sm text-muted">
            Showing {visible.length} of {all.length} products
          </p>
          <ProductTable
            products={visible}
            busyId={busyId}
            emptyMessage={emptyMessage}
            onEdit={openForm}
            onDeactivate={(p) => {
              setActionError(null)
              setDeactivating(p)
            }}
            onReactivate={(p) => changeActive(p, true)}
          />
        </>
      )}

      <ProductFormModal isOpen={formOpen} onClose={closeForm} product={editing} />

      <Modal
        isOpen={deactivating !== null}
        onClose={closeDeactivate}
        title="Deactivate product?"
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={closeDeactivate}
              disabled={setActive.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={setActive.isPending}
              onClick={() => deactivating && changeActive(deactivating, false)}
            >
              Deactivate
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink">
          {deactivating?.name} will no longer appear at the point of sale. Its sales
          history is kept, and you can reactivate it later.
        </p>
        {actionError && (
          <p role="alert" className="mt-3 rounded-lg bg-crit-bg p-3 text-sm text-crit-fg">
            {actionError}
          </p>
        )}
      </Modal>
    </div>
  )
}
