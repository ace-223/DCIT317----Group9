import { Outlet } from 'react-router'
import type { UserRole } from '@/types/auth.types'

interface ProtectedRouteProps {
  allow?: UserRole[]
}

// TODO(R3): redirect to /login when signed out, and block roles not listed in `allow`.
// Until then every route is open so other roles can build their pages.
export function ProtectedRoute(_props: ProtectedRouteProps) {
  return <Outlet />
}
