import type { PaymentMethod } from '@/config/constants'
import type { UserRole } from '@/types/auth.types'

// Hand-written to match the agreed schema. R4 owns this file and may replace it
// with types generated from Supabase once the tables exist.
export type MovementType = 'sale' | 'restock' | 'adjustment'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  created_at: string
}

export interface Product {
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

export interface Sale {
  id: string
  client_id: string
  receipt_number: number
  attendant_id: string
  total_amount: number
  payment_method: PaymentMethod
  created_at: string
}

export interface SaleItem {
  id: string
  sale_id: string
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
}

export interface StockMovement {
  id: string
  product_id: string
  user_id: string
  movement_type: MovementType
  quantity_delta: number
  reason: string | null
  created_at: string
}
