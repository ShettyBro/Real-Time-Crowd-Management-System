import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import { Lock, User, Mail } from 'lucide-react'
import IgniteLogo from '../../components/IgniteLogo'

function RoleLoginPage({ endpoint, role, title, dashPath, useEmail = false }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const fieldKey = useEmail ? 'email' : 'username'
  const [form, setForm] = useState({ [fieldKey]: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post(endpoint, form)
      login(data.token, data.user, role)
      navigate(dashPath)
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <IgniteLogo size={48} />
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">IGNITE 2026 · Staff Portal</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">{useEmail ? 'Email Address' : 'Username'}</label>
            <div style={{ position:'relative' }}>
              {useEmail
                ? <Mail size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
                : <User size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
              }
              <input
                name={fieldKey}
                type={useEmail ? 'email' : 'text'}
                value={form[fieldKey]}
                onChange={e => setForm(f => ({ ...f, [fieldKey]: e.target.value }))}
                required
                autoComplete={useEmail ? 'email' : 'username'}
                className="form-input"
                placeholder={useEmail ? 'your@email.com' : 'Enter username'}
                style={{ paddingLeft:36 }}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position:'relative' }}>
              <Lock size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
              <input name="password" type="password" value={form.password} onChange={handle} required
                className="form-input" placeholder="Enter password" style={{ paddingLeft:36 }} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary btn-full btn-lg">
            {loading ? <><span className="spinner" style={{ width:18, height:18, borderWidth:2 }} /> Signing in...</> : 'Sign In'}
          </button>
        </form>

        <div className="divider" />
        <div style={{ textAlign:'center', fontSize:'0.82rem' }}>
          <Link to="/login" style={{ color:'var(--text-muted)' }}>← Back to Participant Login</Link>
        </div>
      </div>
    </div>
  )
}

export function AdminLogin()   { return <RoleLoginPage endpoint="/auth/admin/login"    role="admin"        title="Admin Portal"          dashPath="/admin" /> }
export function RegLogin()     { return <RoleLoginPage endpoint="/auth/reg/login"      role="reg_manager"  title="Registration Manager"  dashPath="/reg" /> }
export function FoodLogin()    { return <RoleLoginPage endpoint="/auth/food/login"     role="food_manager" title="Food Manager Portal"    dashPath="/food" /> }
export function VolLogin()     { return <RoleLoginPage endpoint="/auth/volunteer/login" role="volunteer"   title="Volunteer Login"        dashPath="/volunteer" useEmail /> }
