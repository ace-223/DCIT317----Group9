import { z } from 'zod'
import { PRODUCT_CATEGORIES } from '@/config/constants'

// Used by ProductFormModal (react-hook-form + zodResolver) and by inventoryApi's types.
// Number inputs must register with `valueAsNumber: true`.
export const productSchema = z.object({
  sku: z.string().trim().min(1, 'SKU is required').max(40, 'SKU is too long'),
  name: z.string().trim().min(1, 'Name is required').max(120, 'Name is too long'),
  category: z.enum(PRODUCT_CATEGORIES, { error: 'Choose a category' }),
  cost_price: z
    .number({ error: 'Enter a cost price' })
    .min(0, 'Cost price cannot be negative'),
  selling_price: z
    .number({ error: 'Enter a selling price' })
    .min(0, 'Selling price cannot be negative'),
  stock_quantity: z
    .number({ error: 'Enter the stock on hand' })
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative'),
  reorder_threshold: z
    .number({ error: 'Enter a reorder threshold' })
    .int('Threshold must be a whole number')
    .min(0, 'Threshold cannot be negative'),
})

export type ProductFormValues = z.infer<typeof productSchema>
