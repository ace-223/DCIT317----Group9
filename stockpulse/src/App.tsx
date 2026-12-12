import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router'
import { queryClient } from '@/lib/queryClient'
import { AppRouter } from '@/routes/AppRouter'

// Team lead only. Feature owners ask for provider changes (e.g. R3's AuthProvider).
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
