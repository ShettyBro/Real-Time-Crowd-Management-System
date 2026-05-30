import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth as authApi } from '../services/api'

const AuthContext = createContext(null)

const DASHBOARD_ROUTES = {
  ADMIN: '/admin/dashboard',
  EVENT_MANAGER: '/em/dashboard',
  REGISTRATION_MANAGER: '/rm/dashboard',
  FOOD_MANAGER: '/fm/dashboard',
  VOLUNTEER: '/volunteer/dashboard',
  PARTICIPANT: '/participant/dashboard',
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  // Restore session on mount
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
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setToken(null)
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const res = await authApi.login({ email, password })
    const { token: newToken, user: newUser } = res.data
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)

    // Store extra data for manager roles
    if (res.data.festManager) {
      localStorage.setItem('festManager', JSON.stringify(res.data.festManager))
    }
    if (res.data.volunteer) {
      localStorage.setItem('volunteer', JSON.stringify(res.data.volunteer))
    }

    return { user: newUser, dashboardRoute: DASHBOARD_ROUTES[newUser.role] }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('festManager')
    localStorage.removeItem('volunteer')
    setToken(null)
    setUser(null)
    navigate('/login')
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
