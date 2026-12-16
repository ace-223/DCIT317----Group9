import { useEffect, useRef } from 'react'

// "/" jumps to search (unless you are typing), F2 completes the sale.
export function useShortcuts(completeSale: () => void) {
  // Keep the latest function in a ref so the listener is added only once.
  const completeSaleRef = useRef(completeSale)
  useEffect(() => {
    completeSaleRef.current = completeSale
  }, [completeSale])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Do nothing while the receipt is open.
      if (document.querySelector('dialog[open]')) return

      const typing = (e.target as HTMLElement).matches('input, textarea, select, [contenteditable="true"]')
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        document.querySelector<HTMLInputElement>('input[type="search"]')?.focus()
      }
      if (e.key === 'F2' && !e.repeat) {
        e.preventDefault()
        completeSaleRef.current()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}