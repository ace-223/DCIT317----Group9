// Owner: R8. How a failed checkout is described to the rest of the app.

/** No connection, the server is down, or the session expired. The sale is fine: keep it and retry. */
export class OfflineError extends Error {
  constructor(message = 'No connection') {
    super(message)
    this.name = 'OfflineError'
  }
}

/** The database refused the sale because of stock. Retrying will not help. */
export class InsufficientStockError extends Error {
  productId: string
  constructor(productId: string) {
    super('Not enough stock for one of the products')
    this.name = 'InsufficientStockError'
    this.productId = productId
  }
}

/** The database refused the sale for any other reason. Retrying will not help. */
export class SaleRejectedError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SaleRejectedError'
  }
}

/**
 * A failed request is the real offline signal, not navigator.onLine, which can say
 * "online" while the network is dead. Status 0 means the request never got an answer.
 */
export function toSaleError(
  error: { message: string; details?: string | null },
  status: number,
): Error {
  const isNetwork = /failed to fetch|network|load failed/i.test(error.message)
  if (
    isNetwork ||
    status === 0 ||
    status === 401 ||
    status === 408 ||
    status === 429 ||
    status >= 500
  ) {
    return new OfflineError(error.message)
  }
  if (error.message.startsWith('INSUFFICIENT_STOCK')) {
    return new InsufficientStockError(error.details ?? '')
  }
  return new SaleRejectedError(error.message)
}
