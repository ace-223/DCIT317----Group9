import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createProduct,
  fetchProducts,
  setProductActive,
  updateProduct,
  type NewProduct,
  type ProductChanges,
} from '../api/inventoryApi'

const PRODUCTS_KEY = ['products'] as const

export function useProducts(includeInactive = false) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, { includeInactive }],
    queryFn: () => fetchProducts(includeInactive),
  })
}

// After any change, refresh the product lists and the dashboard's low-stock list.
function useRefreshAfterChange() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY }),
      queryClient.invalidateQueries({ queryKey: ['low-stock'] }),
    ])
}

export function useCreateProduct() {
  const refresh = useRefreshAfterChange()
  return useMutation({
    mutationFn: (input: NewProduct) => createProduct(input),
    onSuccess: refresh,
  })
}

export function useUpdateProduct() {
  const refresh = useRefreshAfterChange()
  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: ProductChanges }) =>
      updateProduct(id, changes),
    onSuccess: refresh,
  })
}

export function useSetProductActive() {
  const refresh = useRefreshAfterChange()
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      setProductActive(id, isActive),
    onSuccess: refresh,
  })
}
