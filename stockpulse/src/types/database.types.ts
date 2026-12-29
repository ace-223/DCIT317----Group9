import type { AdjustmentReason, PaymentMethod } from '@/config/constants'
import type { UserRole } from '@/types/auth.types'

// Hand-written to match supabase/migrations and docs/API_CONTRACT.md.
// Keep these as `type`, not `interface`: supabase-js types interfaces as `never`.
export type MovementType = 'sale' | 'restock' | 'adjustment'

export type Profile = {
  id: string
  full_name: string
  email: string
  role: UserRole
  created_at: string
}

export type Product = {
  id: string
  sku: string
  name: string
  category: string
  cost_price: number
  selling_price: number
  stock_quantity: number
  reorder_threshold: number
  is_active: boolean
  updated_at: string
}

export type Sale = {
  id: string
  client_id: string
  receipt_number: number
  attendant_id: string
  total_amount: number
  payment_method: PaymentMethod
  created_at: string
}

export type SaleItem = {
  id: string
  sale_id: string
  product_id: string
  quantity: number
  unit_price: number
  unit_cost: number
  subtotal: number
}

export type StockMovement = {
  id: string
  product_id: string
  user_id: string
  movement_type: MovementType
  quantity_delta: number
  reason: string | null
  created_at: string
}

/** Tables that clients can only read; the RPCs write them. */
type ReadOnly = Record<string, never>

type Table<Row, Insert = ReadOnly, Relationships extends Relationship[] = []> = {
  Row: Row
  Insert: Insert
  Update: Partial<Insert>
  Relationships: Relationships
}

type Relationship = {
  foreignKeyName: string
  columns: string[]
  referencedRelation: string
  referencedColumns: string[]
  isOneToOne: boolean
}

type ForeignKey<Name extends string, Column extends string, Target extends string> = {
  foreignKeyName: Name
  columns: [Column]
  referencedRelation: Target
  referencedColumns: ['id']
  isOneToOne: false
}

type ProductInsert = Pick<Product, 'sku' | 'name' | 'category' | 'selling_price'> &
  Partial<Omit<Product, 'sku' | 'name' | 'category' | 'selling_price'>>

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile>
      products: Table<Product, ProductInsert>
      sales: Table<
        Sale,
        ReadOnly,
        [ForeignKey<'sales_attendant_id_fkey', 'attendant_id', 'profiles'>]
      >
      sale_items: Table<
        SaleItem,
        ReadOnly,
        [
          ForeignKey<'sale_items_sale_id_fkey', 'sale_id', 'sales'>,
          ForeignKey<'sale_items_product_id_fkey', 'product_id', 'products'>,
        ]
      >
      stock_movements: Table<
        StockMovement,
        ReadOnly,
        [
          ForeignKey<'stock_movements_product_id_fkey', 'product_id', 'products'>,
          ForeignKey<'stock_movements_user_id_fkey', 'user_id', 'profiles'>,
        ]
      >
    }
    Views: {
      product_run_rate: {
        Row: {
          product_id: string
          units_sold_7d: number
          daily_rate: number
          days_of_cover: number | null
          suggested_order_qty: number
        }
        Relationships: []
      }
    }
    // From the API contract. Owners (R6, R8, R10) add the SQL and update these if it differs.
    Functions: {
      process_sale: {
        Args: {
          p_client_id: string
          p_payment_method: PaymentMethod
          p_items: { product_id: string; quantity: number }[]
        }
        Returns: Sale
      }
      restock_product: {
        Args: { p_product_id: string; p_quantity: number; p_unit_cost: number }
        Returns: Product
      }
      adjust_stock: {
        Args: { p_product_id: string; p_delta: number; p_reason: AdjustmentReason }
        Returns: Product
      }
      daily_sales: {
        Args: { from: string; to: string }
        Returns: { day: string; revenue: number; gross_margin: number; sale_count: number }[]
      }
      top_products: {
        Args: { from: string; to: string; n: number }
        Returns: { product_id: string; name: string; units: number; revenue: number }[]
      }
      eod_summary: {
        Args: { day: string }
        Returns: unknown // R10 defines the shape
      }
    }
  }
}
