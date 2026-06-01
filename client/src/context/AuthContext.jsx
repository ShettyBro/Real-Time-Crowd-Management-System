import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth as authApi } from '../services/api'

const AuthContext = createContext(null)

export const DASHBOARD_ROUTES = {
  ADMIN: '/admin/dashboard',
  EVENT_MANAGER: '/em/dashboard',
  REGISTRATION_MANAGER: '/rm/dashboard',
  FOOD_MANAGER: '/fm/dashboard',
  VOLUNTEER: '/volunteer/dashboard',
  PARTICIPANT: '/participant/dashboard',
}

// Where each role goes when they log out / not authenticated
export const LOGIN_ROUTES = {
  VOLUNTEER: '/volunteer-login',
  default: '/login',
}

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null)
  const [token, setToken]   = useState(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  // ── Restore session on mount (validate token with /me) ────────────────────
  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      authApi
        .me()
        .then((res) => {
          setUser(res.data.user)
          setToken(storedToken)
        })
        .catch(() => {
          // Token expired / invalid — clear everything
          clearStorage()
          setToken(null)
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  // ── login ─────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await authApi.login({ email, password })
    const { token: newToken, user: newUser } = res.data

    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))

    if (res.data.festManager) {
      localStorage.setItem('festManager', JSON.stringify(res.data.festManager))
    }
    if (res.data.volunteer) {
      localStorage.setItem('volunteer', JSON.stringify(res.data.volunteer))
    }

    setToken(newToken)
    setUser(newUser)

    return { user: newUser, dashboardRoute: DASHBOARD_ROUTES[newUser.role] }
  }

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = (role) => {
    clearStorage()
    setToken(null)
    setUser(null)
    // Volunteers go back to volunteer login; everyone else goes to main login
    const targetRole = role || user?.role
    navigate(targetRole === 'VOLUNTEER' ? '/volunteer-login' : '/login')
  }

  // ── clearStorage helper ───────────────────────────────────────────────────
  const clearStorage = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('festManager')
    localStorage.removeItem('volunteer')
  }

  const isAuthenticated = !!user && !!token

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
