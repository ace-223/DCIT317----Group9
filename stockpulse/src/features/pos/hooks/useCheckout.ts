import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { PaymentMethod } from '@/config/constants'
import type { Product } from '@/types/database.types'
import { InsufficientStockError, OfflineError } from '../api/saleErrors'
import { processSale } from '../api/salesApi'
import type { Receipt } from '../components/ReceiptModal'
import { enqueueSale } from '../offline/offlineQueue'
import { selectTotal, useCartStore, type CartItem } from '../store/useCartStore'

const PRODUCTS_KEY = ['products'] as const

export function useCheckout() {
  const queryClient = useQueryClient()
  const items = useCartStore((s) => s.items)
  const total = useCartStore(selectTotal)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refreshStock = () => {
    queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY })
    queryClient.invalidateQueries({ queryKey: ['low-stock'] })
  }

  async function checkout() {
    if (items.length === 0) return
    const lines: CartItem[] = items
    const payload = {
      client_id: crypto.randomUUID(), // made once, so every retry is the same sale
      payment_method: paymentMethod,
      items: lines.map((l) => ({ product_id: l.product.id, quantity: l.quantity })),
    }
    setError(null)
    setNotice(null)

    // Optimistic: show the receipt, empty the cart and lower the stock on screen now.
    const stockBefore = queryClient.getQueriesData<Product[]>({ queryKey: PRODUCTS_KEY })
    queryClient.setQueriesData<Product[]>({ queryKey: PRODUCTS_KEY }, (old) =>
      old?.map((p) => {
        const line = lines.find((l) => l.product.id === p.id)
        return line
          ? { ...p, stock_quantity: Math.max(p.stock_quantity - line.quantity, 0) }
          : p
      }),
    )
    setReceipt({ items: lines, total, date: new Date() })
    useCartStore.getState().clear()

    const rollback = (message: string) => {
      stockBefore.forEach(([key, data]) => queryClient.setQueryData(key, data))
      const cart = useCartStore.getState()
      lines.forEach((l) => {
        cart.addItem(l.product)
        cart.setQuantity(l.product.id, l.quantity)
      })
      setReceipt(null)
      setError(message)
      refreshStock()
    }

    try {
      const sale = await processSale(payload)
      setNotice(`Sale #${sale.receipt_number} saved.`)
      refreshStock()
    } catch (e) {
      if (e instanceof OfflineError) {
        try {
          enqueueSale(payload)
          setNotice(
            'No connection. The sale is saved on this device and will be sent automatically.',
          )
        } catch {
          rollback('Could not save the sale on this device. Please try again.')
        }
      } else if (e instanceof InsufficientStockError) {
        const name = lines.find((l) => l.product.id === e.productId)?.product.name
        rollback(`Not enough stock${name ? ` for ${name}` : ''}. The sale was not saved.`)
      } else {
        rollback('The sale was not saved. Please try again.')
      }
    }
  }

  return {
    paymentMethod,
    setPaymentMethod,
    receipt,
    closeReceipt: () => setReceipt(null),
    notice,
    error,
    dismissMessages: () => {
      setNotice(null)
      setError(null)
    },
    checkout,
  }
}
