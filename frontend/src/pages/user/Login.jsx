import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from 'lucide-react'
import IgniteLogo from '../../components/IgniteLogo'

export default function UserLogin() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]     = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/user/login', form)
      login(data.token, data.user, 'user')
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Back */}
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: 20, textDecoration: 'none' }}>
          <ArrowLeft size={14} /> Back to home
        </Link>

        <div className="auth-logo">
          <IgniteLogo size={48} />
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to your IGNITE 2026 participant account</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)', pointerEvents: 'none' }} />
              <input id="login-email" name="email" type="email" autoComplete="email"
                value={form.email} onChange={handle} required
                className="form-input" placeholder="you@example.com" style={{ paddingLeft: 38 }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)', pointerEvents: 'none' }} />
              <input id="login-password" name="password" type={showPw ? 'text' : 'password'} autoComplete="current-password"
                value={form.password} onChange={handle} required
                className="form-input" placeholder="Your password" style={{ paddingLeft: 38, paddingRight: 42 }} />
              <button type="button" onClick={() => setShowPw(v => !v)} style={{
                position: 'absolute', right: 10, top: 10,
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', padding: 2,
              }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button id="login-submit" type="submit" disabled={loading}
            className="btn btn-primary btn-full btn-lg" style={{ marginTop: 4 }}>
            {loading
              ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Signing in...</>
              : 'Sign In'
            }
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}
