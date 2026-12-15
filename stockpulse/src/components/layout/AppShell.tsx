import { useState, type ReactNode } from 'react'
import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { useNetworkStatus } from './useNetworkStatus'
import type { UserRole } from '@/types/auth.types'

interface AppShellProps {
  userName: string
  role: UserRole
  onSignOut?: () => void
  children?: ReactNode
}

export function AppShell({
  userName,
  role,
  onSignOut,
  children,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { isOnline } = useNetworkStatus()

  return (
    <div className="flex min-h-screen bg-canvas">
      <div className="hidden lg:block">
        <Sidebar role={role} />
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-ink/50"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative h-full w-64">
            <Sidebar role={role} onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          userName={userName}
          role={role}
          onSignOut={onSignOut}
          onMenuClick={() => setMenuOpen(true)}
        />

        {!isOnline && (
          <div
            role="status"
            className="border-b border-warn-fg/20 bg-warn-bg px-4 py-2 text-center text-sm font-medium text-warn-fg"
          >
            You are offline. Some features may be unavailable.
          </div>
        )}

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  )
}
