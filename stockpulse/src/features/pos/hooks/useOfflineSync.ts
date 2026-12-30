import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getQueuedCount } from '../offline/offlineQueue'
import { syncOfflineSales } from '../offline/syncOfflineSales'

const RETRY_MS = 30_000

/** Sends saved sales when the page opens, when the browser says it is back online, and every 30 s while any wait. */
export function useOfflineSync() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const attempt = async () => {
      if (getQueuedCount() === 0) return
      const result = await syncOfflineSales()
      if (result.synced > 0 || result.failed > 0) {
        queryClient.invalidateQueries({ queryKey: ['products'] })
        queryClient.invalidateQueries({ queryKey: ['low-stock'] })
      }
    }
    attempt()
    window.addEventListener('online', attempt)
    const timer = window.setInterval(attempt, RETRY_MS)
    return () => {
      window.removeEventListener('online', attempt)
      window.clearInterval(timer)
    }
  }, [queryClient])
}
