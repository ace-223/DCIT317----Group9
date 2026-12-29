import { supabase } from '@/lib/supabase'
import type { Product } from '@/types/database.types'
import type { ProductFormValues } from '../schemas/productSchema'

// Owner: R5. Stock levels after creation change only through R6's restock_product
// and adjust_stock, so updateProduct deliberately cannot touch stock_quantity.
export type NewProduct = ProductFormValues
export type ProductChanges = Omit<ProductFormValues, 'stock_quantity'>

export class DuplicateSkuError extends Error {
  constructor(sku: string) {
    super(`A product with SKU "${sku}" already exists.`)
    this.name = 'DuplicateSkuError'
  }
}

export class NotAllowedError extends Error {
  constructor() {
    super(
      'You do not have permission to change products, or the product no longer exists.',
    )
    this.name = 'NotAllowedError'
  }
}

const UNIQUE_VIOLATION = '23505'
const RLS_VIOLATION = '42501'
// PostgREST code for "no row came back". With row level security, an update that
// a non-admin is not allowed to make matches zero rows instead of raising an error.
const NO_ROWS = 'PGRST116'

function toError(error: { code?: string; message: string }, sku?: string) {
  if (error.code === UNIQUE_VIOLATION && sku) return new DuplicateSkuError(sku)
  if (error.code === RLS_VIOLATION || error.code === NO_ROWS) return new NotAllowedError()
  return new Error(error.message)
}

/** Active products by default. Pass true to include deactivated ones. */
export async function fetchProducts(includeInactive = false): Promise<Product[]> {
  let query = supabase.from('products').select('*').order('name')
  if (!includeInactive) query = query.eq('is_active', true)

  const { data, error } = await query
  if (error) throw toError(error)
  return data as Product[]
}

export async function createProduct(input: NewProduct): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert({ ...input, is_active: true })
    .select()
    .single()
  if (error) throw toError(error, input.sku)
  return data as Product
}

export async function updateProduct(
  id: string,
  changes: ProductChanges,
): Promise<Product> {
  // Pick fields one by one: spreading could let a stray stock_quantity reach the database.
  const { sku, name, category, cost_price, selling_price, reorder_threshold } = changes
  const { data, error } = await supabase
    .from('products')
    .update({ sku, name, category, cost_price, selling_price, reorder_threshold })
    .eq('id', id)
    .select()
    .single()
  if (error) throw toError(error, sku)
  return data as Product
}

// Never delete: sale_items and stock_movements point at products.
export async function setProductActive(id: string, isActive: boolean): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update({ is_active: isActive })
    .eq('id', id)
    .select()
    .single()
  if (error) throw toError(error)
  return data as Product
}

export const deactivateProduct = (id: string) => setProductActive(id, false)
