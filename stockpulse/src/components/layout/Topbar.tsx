import { LogOut, Menu } from 'lucide-react'
import { useLocation } from 'react-router'

interface TopbarProps {
  userName: string
  role: 'admin' | 'attendant'
  onSignOut?: () => void
  onMenuClick?: () => void
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/inventory': 'Inventory',
  '/pos': 'Point of Sale',
  '/reports': 'Reports',
}

export function Topbar({
  userName,
  role,
  onSignOut,
  onMenuClick,
}: TopbarProps) {
  const location = useLocation()
  const pageTitle = pageTitles[location.pathname] ?? 'StockPulse'

  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-surface px-4 sm:px-6">
      <div className="flex items-center gap-3">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-muted hover:bg-canvas lg:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        )}

        <h1 className="text-lg font-semibold text-ink">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-ink">{userName}</p>
          <p className="text-xs capitalize text-muted">{role}</p>
        </div>

        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="rounded-lg p-2 text-muted transition-colors hover:bg-canvas hover:text-crit-fg"
          >
            <LogOut size={19} aria-hidden="true" />
          </button>
        )}
      </div>
    </header>
  )
}
