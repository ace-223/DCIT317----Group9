import { RESTOCK_COVER_DAYS, RUN_RATE_WINDOW_DAYS } from '@/config/constants'

export interface RunRate {
  units_sold_7d: number
  daily_rate: number
  /** null when nothing sold in the window */
  days_of_cover: number | null
  suggested_order_qty: number
}

/** Same formula as the product_run_rate view in 005_run_rate.sql. */
export function calculateRunRate(unitsSold: number, stock: number): RunRate {
  const sold = Math.max(unitsSold, 0)
  return {
    units_sold_7d: sold,
    daily_rate: Math.round((sold / RUN_RATE_WINDOW_DAYS) * 100) / 100,
    days_of_cover:
      sold === 0 ? null : Math.round(((stock * RUN_RATE_WINDOW_DAYS) / sold) * 10) / 10,
    suggested_order_qty: Math.max(
      Math.ceil((sold * RESTOCK_COVER_DAYS) / RUN_RATE_WINDOW_DAYS) - stock,
      0,
    ),
  }
}
