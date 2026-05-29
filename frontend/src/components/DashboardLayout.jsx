import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'
import { LayoutDashboard, Users, CalendarDays, MapPin, ShoppingBag,
  UserCheck, LogOut, Menu, X, Bell, Wifi, WifiOff, ChevronRight
} from 'lucide-react'
import IgniteLogo from './IgniteLogo'

const PORTAL_NAV = {
  admin: [
    { label: 'Dashboard',       icon: LayoutDashboard, key: 'dashboard' },
    { label: 'Live Crowd',      icon: MapPin,          key: 'crowd' },
    { label: 'Events',          icon: CalendarDays,    key: 'events' },
    { label: 'Zones',           icon: MapPin,          key: 'zones' },
    { label: 'Participants',    icon: Users,           key: 'participants' },
    { label: 'Reg Managers',    icon: UserCheck,       key: 'reg-managers' },
    { label: 'Food Managers',   icon: ShoppingBag,     key: 'food-managers' },
    { label: 'Volunteers',      icon: UserCheck,       key: 'volunteers' },
    { label: 'Scan Logs',       icon: Bell,            key: 'scan-logs' },
    { label: 'QR Pool',         icon: Bell,            key: 'qr-pool' },
  ],
  reg_manager: [
    { label: 'Dashboard',       icon: LayoutDashboard, key: 'dashboard' },
    { label: 'Registrations',   icon: Users,           key: 'registrations' },
    { label: 'Gate Scanner',    icon: CalendarDays,    key: 'scanner' },
  ],
  food_manager: [
    { label: 'Dashboard',       icon: LayoutDashboard, key: 'dashboard' },
    { label: 'Stalls',          icon: ShoppingBag,     key: 'stalls' },
    { label: 'Food Scanner',    icon: CalendarDays,    key: 'scanner' },
    { label: 'Volunteers',      icon: UserCheck,       key: 'volunteers' },
  ],
  volunteer: [
    { label: 'Dashboard',       icon: LayoutDashboard, key: 'dashboard' },
    { label: 'Scanner',         icon: CalendarDays,    key: 'scanner' },
    { label: 'Scan History',    icon: Bell,            key: 'history' },
  ],
  user: [
    { label: 'Dashboard',       icon: LayoutDashboard, key: 'dashboard' },
    { label: 'My Events',       icon: CalendarDays,    key: 'events' },
    { label: 'Payment',         icon: ShoppingBag,     key: 'payment' },
    { label: 'My QR Code',      icon: Bell,            key: 'qr' },
    { label: 'Entry History',   icon: MapPin,          key: 'history' },
  ],
}

const ROLE_LABELS = {
  admin: 'Admin',
  reg_manager: 'Reg Manager',
  food_manager: 'Food Manager',
  volunteer: 'Volunteer',
  user: 'Participant',
}

export default function DashboardLayout({ children, activeKey, onNavigate, title }) {
  const { user, role, logout } = useAuth()
  const { connected } = useSocket()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems = PORTAL_NAV[role] || []

  return (
    <div className="layout">
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',zIndex:90 }}
          onClick={() => setSidebarOpen(false)} />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <IgniteLogo size={34} />
          <div>
            <div className="sidebar-logo-text">IGNITE 2026</div>
            <div className="sidebar-logo-sub">{ROLE_LABELS[role] || 'Portal'}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <button
              key={item.key}
              className={`nav-item${activeKey === item.key ? ' active' : ''}`}
              onClick={() => { onNavigate(item.key); setSidebarOpen(false) }}
            >
              <item.icon size={18} className="nav-icon" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', padding:'4px 8px 10px', display:'flex', alignItems:'center', gap:6 }}>
            {connected
              ? <><Wifi size={13} color="var(--success)" /> Live</>
              : <><WifiOff size={13} color="var(--danger)" /> Offline</>
            }
          </div>
          <button className="nav-item" onClick={logout} style={{ color:'var(--danger)' }}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="main-content">
        <header className="topbar">
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <button className="hamburger" onClick={() => setSidebarOpen(v => !v)}>
              <span /><span /><span />
            </button>
            <span className="topbar-title">{title || 'Dashboard'}</span>
          </div>
          <div className="topbar-right">
            <div style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>
              <strong style={{ color:'var(--text-primary)' }}>{user?.name || user?.username || user?.email}</strong>
              {' · '}{ROLE_LABELS[role]}
            </div>
          </div>
        </header>

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  )
}
