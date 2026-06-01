import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Eye, EyeOff, AlertCircle, Loader2,
  ShieldCheck, ArrowLeft,
} from 'lucide-react'

export default function VolunteerLoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass]   = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')

  const { login, user, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  // ── If already authenticated as VOLUNTEER, go straight to dashboard ────────
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      if (user.role === 'VOLUNTEER') {
        navigate('/volunteer/dashboard', { replace: true })
      }
      // Non-volunteer already logged in — let them read the error, don't auto-redirect
    }
  }, [user, isAuthenticated, authLoading, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { user: loggedInUser } = await login(email, password)

      if (loggedInUser.role !== 'VOLUNTEER') {
        // Wrong portal — clear auth state completely and show friendly error
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('festManager')
        localStorage.removeItem('volunteer')
        // Force full page reload so React state clears too
        window.location.replace('/volunteer-login?err=wrong_role')
        return
      }

      // Correct role — navigate to dashboard
      // useEffect above will fire as user state updates, but navigate here too for speed
      navigate('/volunteer/dashboard', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password. Please try again.'
      setError(msg)
      setLoading(false)
    }
  }

  // Pick up the wrong_role error from URL (after page reload)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('err') === 'wrong_role') {
      setError('This login is for volunteers only. Please use the main login page for Admin/Manager/Participant accounts.')
      // Clean the URL
      window.history.replaceState({}, '', '/volunteer-login')
    }
  }, [])

  // Show spinner while auth is restoring session
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  // Already logged in as volunteer — show nothing (useEffect redirects)
  if (isAuthenticated && user?.role === 'VOLUNTEER') return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-violet-50 flex flex-col">

      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <Link
          to="/login"
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Main Login
        </Link>
      </div>

      {/* Centered card */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">

          {/* Brand */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl shadow-lg mb-4">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Volunteer Login</h1>
            <p className="text-gray-500 text-sm mt-1">Sign in to access your scanner &amp; dashboard</p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

            {error && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700 leading-snug">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm
                             focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                             placeholder-gray-400 bg-gray-50 transition disabled:opacity-60"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  autoCapitalize="none"
                  autoFocus
                  required
                  disabled={loading}
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl text-sm
                               focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                               placeholder-gray-400 bg-gray-50 transition disabled:opacity-60"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 transition-colors"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2
                           bg-primary-600 hover:bg-primary-700 active:bg-primary-800
                           text-white font-semibold text-sm rounded-xl
                           py-3 mt-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          </div>

          {/* Info cards */}
          <div className="mt-4 space-y-3">
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
              <p className="text-xs text-amber-800 leading-relaxed">
                <strong>First time?</strong> Apply through the volunteer link shared by your Event Manager.
                After approval you can log in here.
              </p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
              <p className="text-xs text-blue-700 leading-relaxed">
                <strong>Can't log in?</strong> Your application may be <strong>pending approval</strong>.
                Contact your Event Manager.
              </p>
            </div>
            <p className="text-center text-xs text-gray-400">
              Not a volunteer?{' '}
              <Link to="/login" className="text-primary-600 font-medium hover:underline">
                Go to main login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
