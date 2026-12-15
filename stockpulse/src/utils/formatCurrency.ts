const ghanaCediFormatter = new Intl.NumberFormat('en-GH', {
  style: 'currency',
  currency: 'GHS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return '-'

  return ghanaCediFormatter.format(amount)
}
