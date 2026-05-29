import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import IgniteLogo from '../../components/IgniteLogo'
import { Eye, EyeOff, User, Mail, Phone, Building2, Lock } from 'lucide-react'

export default function UserRegister() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name:'', email:'', phone:'', college:'', password:'' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/user/register', form)
      login(data.token, data.user, 'user')
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 500 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: 20, textDecoration: 'none' }}>
          ← Back to home
        </Link>
        <div className="auth-logo">
          <IgniteLogo size={48} />
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">Register for IGNITE 2026 · Aug 15–17, 2026</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position:'relative' }}>
              <User size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
              <input name="name" value={form.name} onChange={handle} required
                className="form-input" placeholder="Your full name" style={{ paddingLeft:36 }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position:'relative' }}>
              <Mail size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
              <input name="email" type="email" value={form.email} onChange={handle} required
                className="form-input" placeholder="you@example.com" style={{ paddingLeft:36 }} />
            </div>
          </div>

          <div className="two-col">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <div style={{ position:'relative' }}>
                <Phone size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
                <input name="phone" value={form.phone} onChange={handle}
                  className="form-input" placeholder="10-digit mobile" style={{ paddingLeft:36 }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">College</label>
              <div style={{ position:'relative' }}>
                <Building2 size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
                <input name="college" value={form.college} onChange={handle}
                  className="form-input" placeholder="College name" style={{ paddingLeft:36 }} />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position:'relative' }}>
              <Lock size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
              <input name="password" type={showPw ? 'text' : 'password'} value={form.password} onChange={handle} required
                className="form-input" placeholder="Create password" style={{ paddingLeft:36, paddingRight:40 }} />
              <button type="button" onClick={() => setShowPw(v => !v)}
                style={{ position:'absolute', right:10, top:10, background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)' }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-full btn-lg" style={{ marginTop:8 }}>
            {loading ? <><span className="spinner" style={{ width:18, height:18, borderWidth:2 }} /> Creating Account...</> : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:20, fontSize:'0.875rem', color:'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color:'var(--primary)', fontWeight:600, textDecoration:'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
