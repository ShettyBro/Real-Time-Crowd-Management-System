import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import { User, Mail, Phone, Building2, Lock, Briefcase } from 'lucide-react'

export default function VolunteerRegister() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name:'', email:'', phone:'', college:'', password:'', domain:'registration', category:'' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const CATEGORIES = {
    registration: ['Gate Duty', 'Floor Management', 'Helpdesk', 'Token Distribution'],
    food: ['Stall Service', 'Queue Management', 'Food Distribution', 'Inventory'],
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/volunteer/register', form)
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally { setLoading(false) }
  }

  if (success) return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign:'center' }}>
        <div style={{ fontSize:'3rem', marginBottom:16 }}>🎉</div>
        <h2 style={{ marginBottom:8 }}>Application Submitted!</h2>
        <p style={{ color:'var(--text-muted)', marginBottom:24 }}>
          Your volunteer application is under review. You'll be able to log in once approved by the admin.
        </p>
        <Link to="/volunteer-login" className="btn btn-primary btn-full">Go to Volunteer Login</Link>
      </div>
    </div>
  )

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth:520 }}>
        <div className="auth-logo">
          <div className="auth-logo-icon">🙋</div>
          <h1 className="auth-title">Volunteer Registration</h1>
          <p className="auth-subtitle">Join the IGNITE 2026 volunteer crew</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        <div className="alert alert-info">
          After registration, an admin will review and approve your application.
        </div>

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position:'relative' }}>
              <User size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
              <input name="name" value={form.name} onChange={handle} required className="form-input" placeholder="Your full name" style={{ paddingLeft:36 }} />
            </div>
          </div>

          <div className="two-col">
            <div className="form-group">
              <label className="form-label">Email</label>
              <div style={{ position:'relative' }}>
                <Mail size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
                <input name="email" type="email" value={form.email} onChange={handle} required className="form-input" placeholder="email@example.com" style={{ paddingLeft:36 }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <div style={{ position:'relative' }}>
                <Phone size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
                <input name="phone" value={form.phone} onChange={handle} className="form-input" placeholder="Mobile number" style={{ paddingLeft:36 }} />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">College</label>
            <div style={{ position:'relative' }}>
              <Building2 size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
              <input name="college" value={form.college} onChange={handle} className="form-input" placeholder="College name" style={{ paddingLeft:36 }} />
            </div>
          </div>

          <div className="two-col">
            <div className="form-group">
              <label className="form-label">Domain</label>
              <select name="domain" value={form.domain} onChange={handle} className="form-select">
                <option value="registration">Registration</option>
                <option value="food">Food</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select name="category" value={form.category} onChange={handle} className="form-select">
                <option value="">Select category</option>
                {CATEGORIES[form.domain]?.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position:'relative' }}>
              <Lock size={16} style={{ position:'absolute', left:12, top:12, color:'var(--text-light)' }} />
              <input name="password" type="password" value={form.password} onChange={handle} required className="form-input" placeholder="Create password" style={{ paddingLeft:36 }} />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-full btn-lg">
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:16, fontSize:'0.875rem', color:'var(--text-muted)' }}>
          Already approved? <Link to="/volunteer-login" style={{ color:'var(--primary)', fontWeight:600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
