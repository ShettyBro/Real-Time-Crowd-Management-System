import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth, DASHBOARD_ROUTES } from '../../context/AuthContext'
import { Eye, EyeOff, QrCode, AlertCircle, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  const { login, user, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  // ── If already logged in, redirect to the correct dashboard ───────────────
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      // Volunteers should use /volunteer-login — redirect them there for clarity
      if (user.role === 'VOLUNTEER') {
        navigate('/volunteer/dashboard', { replace: true })
      } else {
        navigate(DASHBOARD_ROUTES[user.role] || '/login', { replace: true })
      }
    }
  }, [user, isAuthenticated, authLoading, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { user: loggedInUser } = await login(email, password)

      // Volunteers using main login — redirect them to volunteer dashboard
      navigate(DASHBOARD_ROUTES[loggedInUser.role] || '/login', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  // Show spinner while auth initialises (prevents flash of login form)
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  // Already authenticated — show nothing (useEffect will redirect)
  if (isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-indigo-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-600 rounded-2xl shadow-lg mb-4">
            <QrCode className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">CrowdMgmt</h1>
          <p className="text-gray-500 text-sm mt-1">Real-Time Crowd Management System</p>
        </div>

        {/* Card */}
        <div className="card p-8 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Sign in to your account</h2>

          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                disabled={loading}
              />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-2.5 text-base mt-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100 space-y-3">
            <Link
              to="/register"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border-2 border-primary-200 text-primary-700 font-semibold text-sm hover:bg-primary-50 transition-colors"
            >
              New participant? Create Account →
            </Link>
            <Link
              to="/volunteer-login"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition-colors"
            >
              Volunteer? Sign in here →
            </Link>
          </div>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 card p-4 bg-gray-50 border-gray-200">
          <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Demo Credentials</p>
          <div className="space-y-1 text-xs font-mono text-gray-600">
            <p>Admin: admin@crowdmgmt.com / Admin@123</p>
            <p>Event Mgr: em@ignite.com / Manager@123</p>
            <p>Reg Mgr: rm@ignite.com / Manager@123</p>
            <p>Food Mgr: fm@ignite.com / Manager@123</p>
            <p>Participant: participant@test.com / Test@123</p>
          </div>
        </div>
      </div>
    </div>
  )
}
