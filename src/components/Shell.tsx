import { NavLink, Outlet, Link } from 'react-router-dom'
import { Moon, History, User, Home } from 'lucide-react'
import { useAuth } from '../lib/auth'

const tabs = [
  { to: '/app', icon: Home, label: 'Tonight', end: true },
  { to: '/app/history', icon: History, label: 'Nights' },
  { to: '/app/account', icon: User, label: 'Account' },
]

export function Shell() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between px-5 py-4 max-w-3xl w-full mx-auto">
        <Link to="/app" className="flex items-center gap-2 font-semibold">
          <Moon size={20} className="text-drift" />
          <span className="display text-lg">Drift</span>
        </Link>
        <span className="text-sm text-mist">{user ? user.email : 'Guest'}</span>
      </header>
      <main className="flex-1 w-full max-w-3xl mx-auto px-5 pb-24">
        <Outlet />
      </main>
      <nav className="fixed bottom-0 inset-x-0 bg-paper border-t border-line">
        <div className="max-w-3xl mx-auto flex">
          {tabs.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium ${
                  isActive ? 'text-drift' : 'text-mist'
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
