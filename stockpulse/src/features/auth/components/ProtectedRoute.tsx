
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/features/auth'

import type { UserRole } from '@/types/auth.types'

interface ProtectedRouteProps {
  allow?: UserRole[]
}

export function ProtectedRoute({ allow }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted">Checking your session...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allow && !allow.includes(user.role)) {
    return <Navigate to="/pos" replace />
  }

  return <Outlet />
}
