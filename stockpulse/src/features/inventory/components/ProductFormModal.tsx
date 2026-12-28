import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { HEALTHY_STOCK_MULTIPLIER, PRODUCT_CATEGORIES } from '@/config/constants'
import type { Product } from '@/types/database.types'
import { DuplicateSkuError } from '../api/inventoryApi'
import { useCreateProduct, useUpdateProduct } from '../hooks/useProducts'
import { productSchema, type ProductFormValues } from '../schemas/productSchema'

const FORM_ID = 'product-form'

interface ProductFormModalProps {
  isOpen: boolean
  onClose: () => void
  /** Pass a product to edit it, or null to add a new one. */
  product: Product | null
}

// The form lives in its own component so each opening starts with fresh state.
export function ProductFormModal({ isOpen, onClose, product }: ProductFormModalProps) {
  if (!isOpen) return null
  return <ProductFormDialog product={product} onClose={onClose} />
}

function ProductFormDialog({
  product,
  onClose,
}: {
  product: Product | null
  onClose: () => void
}) {
  const isEdit = product !== null
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          sku: product.sku,
          name: product.name,
          category: product.category as ProductFormValues['category'],
          cost_price: product.cost_price,
          selling_price: product.selling_price,
          stock_quantity: product.stock_quantity,
          reorder_threshold: product.reorder_threshold,
        }
      : { stock_quantity: 0, reorder_threshold: 5 },
  })

  const [cost, price] = useWatch({ control, name: ['cost_price', 'selling_price'] })
  const sellsBelowCost = Number.isFinite(cost) && Number.isFinite(price) && price < cost

  async function onSubmit(values: ProductFormValues) {
    setFormError(null)
    try {
      if (product) {
        await updateProduct.mutateAsync({ id: product.id, changes: values })
      } else {
        await createProduct.mutateAsync(values)
      }
      onClose()
    } catch (error) {
      if (error instanceof DuplicateSkuError) {
        setError('sku', { message: error.message })
      } else {
        setFormError(
          error instanceof Error
            ? error.message
            : 'Could not save the product. Try again.',
        )
      }
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEdit ? 'Edit product' : 'Add product'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Add product'}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4"
      >
        {formError && (
          <p role="alert" className="rounded-lg bg-crit-bg p-3 text-sm text-crit-fg">
            {formError}
          </p>
        )}

        <Input label="Name" required error={errors.name?.message} {...register('name')} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="SKU" required error={errors.sku?.message} {...register('sku')} />
          <CategorySelect error={errors.category?.message} {...register('category')} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Cost price"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            required
            error={errors.cost_price?.message}
            {...register('cost_price', { valueAsNumber: true })}
          />
          <Input
            label="Selling price"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            required
            hint={sellsBelowCost ? 'This is below the cost price.' : undefined}
            error={errors.selling_price?.message}
            {...register('selling_price', { valueAsNumber: true })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Reorder threshold"
            type="number"
            inputMode="numeric"
            step="1"
            min="0"
            required
            hint={`Shows as low stock at ${HEALTHY_STOCK_MULTIPLIER} times this number or less.`}
            error={errors.reorder_threshold?.message}
            {...register('reorder_threshold', { valueAsNumber: true })}
          />
          {isEdit ? (
            <div className="text-sm">
              <p className="font-medium text-ink">Stock on hand</p>
              <p className="mt-1.5 text-lg font-semibold tabular-nums">
                {product.stock_quantity}
              </p>
              <p className="mt-1 text-xs text-muted">
                Change this by restocking or adjusting stock.
              </p>
            </div>
          ) : (
            <Input
              label="Opening stock"
              type="number"
              inputMode="numeric"
              step="1"
              min="0"
              required
              error={errors.stock_quantity?.message}
              {...register('stock_quantity', { valueAsNumber: true })}
            />
          )}
        </div>
      </form>
    </Modal>
  )
}

// Matches R2's Input styling. Replace with a shared Select if R2 adds one.
function CategorySelect({
  error,
  ...props
}: { error?: string } & React.ComponentProps<'select'>) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <label htmlFor="category" className="text-sm font-medium text-ink">
        Category<span className="ml-1 text-crit-fg">*</span>
      </label>
      <select
        id="category"
        defaultValue=""
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? 'category-error' : undefined}
        className={[
          'w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink',
          'focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20',
          error ? 'border-crit-fg' : 'border-line',
        ].join(' ')}
        {...props}
      >
        <option value="" disabled>
          Choose a category
        </option>
        {PRODUCT_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
      {error && (
        <p id="category-error" role="alert" className="text-xs text-crit-fg">
          {error}
        </p>
      )}
    </div>
  )
}
