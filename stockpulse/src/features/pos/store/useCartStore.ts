import { create } from 'zustand'
import type { Product } from '@/types/database.types'

export interface CartItem {
  product: Product
  quantity: number
}

interface CartState {
  items: CartItem[]
  addItem: (product: Product) => void
  setQuantity: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clear: () => void
}

export const useCartStore = create<CartState>()((set) => ({
  items: [],

  // Adds one unit, never more than what is in stock.
  addItem: (product) =>
    set(({ items }) => {
      if (product.stock_quantity <= 0) return { items }
      const existing = items.find((i) => i.product.id === product.id)
      if (!existing) return { items: [...items, { product, quantity: 1 }] }
      return {
        items: items.map((i) =>
          i === existing ? { product, quantity: Math.min(i.quantity + 1, product.stock_quantity) } : i,
        ),
      }
    }),

  // A quantity of 0 or less removes the line.
  setQuantity: (productId, quantity) =>
    set(({ items }) => {
      // Ignore NaN or Infinity, for example from a typed quantity field.
      if (!Number.isFinite(quantity)) return { items }
      return {
        items: items.flatMap((i) => {
          if (i.product.id !== productId) return [i]
          const next = Math.min(Math.floor(quantity), i.product.stock_quantity)
          return next > 0 ? [{ ...i, quantity: next }] : []
        }),
      }
    }),

  removeItem: (productId) => set(({ items }) => ({ items: items.filter((i) => i.product.id !== productId) })),

  clear: () => set({ items: [] }),
}))

export const selectTotal = (state: CartState) =>
  Math.round(state.items.reduce((sum, i) => sum + i.product.selling_price * i.quantity, 0) * 100) / 100