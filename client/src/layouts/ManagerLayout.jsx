import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Calendar, Users, ClipboardList,
  UtensilsCrossed, Coffee, Package, LogOut, Menu, X, ChevronRight, Receipt
} from 'lucide-react'

import { useState } from 'react'

const navByRole = {
  EVENT_MANAGER: [
    { to: '/em/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/em/sub-events', label: 'Sub-Events', icon: Calendar },
    { to: '/em/volunteers', label: 'Volunteers', icon: Users },
    { to: '/em/attendance', label: 'Attendance', icon: ClipboardList },
  ],
  REGISTRATION_MANAGER: [
    { to: '/rm/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/rm/registrations', label: 'Registrations', icon: ClipboardList },
  ],
  FOOD_MANAGER: [
    { to: '/fm/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/fm/packages', label: 'Food Packages', icon: Package },
    { to: '/fm/stalls', label: 'Stalls', icon: UtensilsCrossed },
    { to: '/fm/sessions', label: 'Meal Sessions', icon: Coffee },
    { to: '/fm/redemptions', label: 'Redemptions', icon: Receipt },
  ],

}

const roleTitles = {
  EVENT_MANAGER: 'Event Manager',
  REGISTRATION_MANAGER: 'Registration Manager',
  FOOD_MANAGER: 'Food Manager',
}

export default function ManagerLayout() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  const links = navByRole[user?.role] || []
  const roleTitle = roleTitles[user?.role] || 'Manager'
  const pageName = links.find(l => location.pathname.startsWith(l.to))?.label || roleTitle

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/30 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col
        transform transition-transform duration-200
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:relative lg:translate-x-0
      `}>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">CM</span>
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm">CrowdMgmt</p>
            <p className="text-xs text-gray-400 truncate max-w-[100px]">{roleTitle}</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-700 font-semibold text-sm">
                {user?.name?.[0]?.toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{roleTitle}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4 flex items-center gap-4">
          <button className="lg:hidden p-1" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5 text-gray-500" />
          </button>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>{roleTitle}</span>
            <ChevronRight className="w-3 h-3" />
            <span className="font-medium text-gray-900">{pageName}</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
