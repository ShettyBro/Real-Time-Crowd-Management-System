import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LayoutDashboard, Calendar, ClipboardList, LogOut } from 'lucide-react'

const navLinks = [
  { to: '/participant/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/participant/fests', label: 'Browse Fests', icon: Calendar },
  { to: '/participant/my-registrations', label: 'My Registrations', icon: ClipboardList },
]

export default function ParticipantLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-6">
          {/* Logo */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">CM</span>
            </div>
            <span className="font-bold text-gray-900 text-sm hidden sm:block">CrowdMgmt</span>
          </div>

          {/* Nav links */}
          <nav className="flex items-center gap-1 flex-1 overflow-x-auto">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:block">{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* User */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="hidden md:flex flex-col items-end">
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-400">Participant</p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-sm text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
