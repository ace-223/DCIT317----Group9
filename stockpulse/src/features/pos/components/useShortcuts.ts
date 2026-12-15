import { useEffect } from 'react'

// "/" jumps to search, F2 completes the sale.
export function useShortcuts(completeSale: () => void) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Do nothing while the receipt is open.
      if (document.querySelector('dialog[open]')) return

      if (e.key === '/') {
        e.preventDefault()
        document.querySelector<HTMLInputElement>('input[type="search"]')?.focus()
      }
      if (e.key === 'F2' && !e.repeat) {
        e.preventDefault()
        completeSale()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [completeSale])
}