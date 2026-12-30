// Owner: R9 (storage). R8 does the syncing.
import type { PaymentMethod } from '@/config/constants'

export interface QueuedSale {
  client_id: string
  created_at: string
  payment_method: PaymentMethod
  items: { product_id: string; quantity: number }[]
}

export type NewSale = Pick<QueuedSale, 'payment_method' | 'items'> & {
  /** Pass the id already sent to process_sale, so a retry cannot double-sell. */
  client_id?: string
}

const KEY = 'stockpulse.offlineSales'
const FAILED_KEY = 'stockpulse.failedSales'
const listeners = new Set<() => void>()

export function getQueuedSales(): QueuedSale[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed as QueuedSale[]
  } catch {
    // fall through to the backup below
  }
  // Keep unreadable data for recovery instead of overwriting real sales.
  localStorage.setItem(`${KEY}.corrupt.${Date.now()}`, raw)
  localStorage.removeItem(KEY)
  return []
}

function save(sales: QueuedSale[]) {
  // Throws if storage is full or blocked: the caller must then treat the sale as NOT saved.
  localStorage.setItem(KEY, JSON.stringify(sales))
  listeners.forEach((notify) => notify())
}

export function enqueueSale(sale: NewSale): QueuedSale {
  const queue = getQueuedSales()
  const existing = queue.find((s) => s.client_id === sale.client_id)
  if (existing) return existing

  const queued: QueuedSale = {
    client_id: sale.client_id ?? crypto.randomUUID(),
    created_at: new Date().toISOString(),
    payment_method: sale.payment_method,
    items: sale.items.map(({ product_id, quantity }) => ({ product_id, quantity })),
  }
  save([...queue, queued])
  return queued
}

export function removeQueuedSale(clientId: string) {
  save(getQueuedSales().filter((s) => s.client_id !== clientId))
}

export const getQueuedCount = () => getQueuedSales().length

// Sales the database refused (for example not enough stock) are kept here, not lost,
// so the attendant can see them and decide what to do.
export interface FailedSale extends QueuedSale {
  failed_at: string
  reason: string
}

export function getFailedSales(): FailedSale[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FAILED_KEY) ?? '[]')
    return Array.isArray(parsed) ? (parsed as FailedSale[]) : []
  } catch {
    return []
  }
}

export const getFailedCount = () => getFailedSales().length

export function moveToFailed(sale: QueuedSale, reason: string) {
  const failed = getFailedSales().filter((s) => s.client_id !== sale.client_id)
  // Write the failed list first: a crash between the two writes leaves a copy in both
  // places, which the next sync cleans up, instead of losing the sale.
  localStorage.setItem(
    FAILED_KEY,
    JSON.stringify([...failed, { ...sale, failed_at: new Date().toISOString(), reason }]),
  )
  removeQueuedSale(sale.client_id)
}

export function dismissFailedSale(clientId: string) {
  localStorage.setItem(
    FAILED_KEY,
    JSON.stringify(getFailedSales().filter((s) => s.client_id !== clientId)),
  )
  listeners.forEach((notify) => notify())
}

export function subscribeToQueue(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener) // changes made in other tabs
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}
