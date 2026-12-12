export const CURRENCY_SYMBOL = 'GH₵'

export const PAYMENT_METHODS = ['cash', 'momo'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const ADJUSTMENT_REASONS = ['Damaged', 'Expired', 'Internal Use', 'Count Correction'] as const
export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number]

// Placeholder list: R4 (seed data) and R5 (product form) agree on the final categories.
export const PRODUCT_CATEGORIES = ['Beverages', 'Snacks', 'Toiletries', 'Groceries', 'Household', 'Stationery'] as const

// Stock badge rule: healthy above 1.5x reorder threshold, warning at or below it, critical at 0.
export const HEALTHY_STOCK_MULTIPLIER = 1.5

// Run-rate estimator
export const RUN_RATE_WINDOW_DAYS = 7
export const RESTOCK_COVER_DAYS = 14
