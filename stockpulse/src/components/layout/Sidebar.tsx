import { BarChart3, LayoutDashboard, Package, ShoppingCart } from 'lucide-react'
import { NavLink } from 'react-router'
import type { UserRole } from '@/types/auth.types'

interface SidebarProps {
  role: UserRole
  onNavigate?: () => void
}

const navigation = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['admin'] as UserRole[] },
  { label: 'Inventory', path: '/inventory', icon: Package, roles: ['admin'] as UserRole[] },
  { label: 'Point of Sale', path: '/pos', icon: ShoppingCart, roles: ['admin', 'attendant'] as UserRole[] },
  { label: 'Reports', path: '/reports', icon: BarChart3, roles: ['admin'] as UserRole[] },
] as const

export function Sidebar({ role, onNavigate }: SidebarProps) {
  const visibleLinks = navigation.filter((item) =>
    item.roles.includes(role),
  )

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-line bg-surface">
      <div className="flex h-16 items-center border-b border-line px-6">
        <span className="text-xl font-bold tracking-tight text-forest">
          StockPulse
        </span>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-1 p-4">
        {visibleLinks.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={onNavigate}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-forest text-white'
                  : 'text-muted hover:bg-canvas hover:text-ink',
              ].join(' ')
            }
          >
            <Icon size={19} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-6 py-4">
        <p className="text-xs text-muted">Inventory management</p>
        <p className="mt-1 text-sm font-semibold text-forest">StockPulse</p>
      </div>
    </aside>
  )
}

