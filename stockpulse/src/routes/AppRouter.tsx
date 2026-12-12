import { Navigate, Route, Routes } from 'react-router'
import { ProtectedRoute } from '@/features/auth'
import { DashboardPage } from '@/pages/DashboardPage'
import { InventoryPage } from '@/pages/InventoryPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PosPage } from '@/pages/PosPage'
import { ReportsPage } from '@/pages/ReportsPage'

// Owner: R3. Attendants get the POS; admins also get dashboard, inventory and reports.
// TODO(R3): wrap protected routes in R2's AppShell layout once it exists.
export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Navigate to="/pos" replace />} />
        <Route path="/pos" element={<PosPage />} />
      </Route>

      <Route element={<ProtectedRoute allow={['admin']} />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/reports" element={<ReportsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
