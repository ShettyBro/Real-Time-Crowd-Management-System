import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../utils/api'
import IgniteLogo from '../../components/IgniteLogo'
import { User, Mail, Phone, Lock, LogIn } from 'lucide-react'

const GATE_ZONES = ['Main Gate', 'North Gate', 'South Gate', 'East Gate', 'VIP Gate', 'Stage Gate']

const CATEGORIES = {
  registration: {
    'Gate Duty – Entry': { scan_type: 'entry', needsZone: true },
    'Gate Duty – Exit':  { scan_type: 'exit',  needsZone: true },
    'Gate Duty – Both':  { scan_type: 'both',  needsZone: true },
    'Floor Management':  { scan_type: null,     needsZone: false },
    'Helpdesk':          { scan_type: null,     needsZone: false },
    'Token Distribution':{ scan_type: null,     needsZone: false },
  },
  food: {
    'Stall Service':     { scan_type: 'food', needsZone: false },
    'Queue Management':  { scan_type: 'food', needsZone: false },
    'Food Distribution': { scan_type: 'food', needsZone: false },
    'Inventory':         { scan_type: null,   needsZone: false },
  },
}

export default function VolunteerRegister() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    domain: 'registration', category: '', assigned_zone_name: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const domainCategories = CATEGORIES[form.domain] || {}
  const catMeta = domainCategories[form.category] || { scan_type: null, needsZone: false }

  // Auto-reset zone when category changes
  useEffect(() => {
    setForm(f => ({ ...f, assigned_zone_name: '', category: '' }))
  }, [form.domain])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.category) { setError('Please select a category'); return }
    if (catMeta.needsZone && !form.assigned_zone_name) { setError('Please select your assigned gate/zone'); return }
    setLoading(true)
    try {
      const scan_type = catMeta.scan_type
      await api.post('/auth/volunteer/register', { ...form, scan_type })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally { setLoading(false) }
  }

  if (success) return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎉</div>
        <h2 style={{ marginBottom: 8 }}>Application Submitted!</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          Your volunteer application is under review. You'll receive your login credentials once approved by the admin.
        </p>
        <Link to="/volunteer-login" className="btn btn-primary btn-full">
          <LogIn size={16} /> Go to Volunteer Login
        </Link>
      </div>
    </div>
  )

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-logo">
          <IgniteLogo size={48} />
          <h1 className="auth-title">Volunteer Registration</h1>
          <p className="auth-subtitle">Join the IGNITE 2026 volunteer crew</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        <div className="alert alert-info">
          After registration, an admin will review and approve your application.
        </div>

        <form onSubmit={submit}>
          {/* Name */}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)' }} />
              <input name="name" value={form.name} onChange={handle} required
                className="form-input" placeholder="Your full name" style={{ paddingLeft: 36 }} />
            </div>
          </div>

          {/* Email + Phone */}
          <div className="two-col">
            <div className="form-group">
              <label className="form-label">Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)' }} />
                <input name="email" type="email" value={form.email} onChange={handle} required
                  className="form-input" placeholder="email@example.com" style={{ paddingLeft: 36 }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)' }} />
                <input name="phone" value={form.phone} onChange={handle}
                  className="form-input" placeholder="Mobile number" style={{ paddingLeft: 36 }} />
              </div>
            </div>
          </div>

          {/* Domain */}
          <div className="form-group">
            <label className="form-label">Domain</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {['registration', 'food'].map(d => (
                <label key={d} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
                  border: `2px solid ${form.domain === d ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 10, cursor: 'pointer',
                  background: form.domain === d ? 'var(--primary-bg)' : '#fff',
                }}>
                  <input type="radio" name="domain" value={d}
                    checked={form.domain === d} onChange={handle} style={{ accentColor: 'var(--primary)' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', textTransform: 'capitalize' }}>{d}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {d === 'registration' ? 'Gate & event duty' : 'Food stall duty'}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Category */}
          <div className="form-group">
            <label className="form-label">Role / Category</label>
            <select name="category" value={form.category}
              onChange={e => { handle(e); setForm(f => ({ ...f, category: e.target.value, assigned_zone_name: '' })) }}
              className="form-select" required>
              <option value="">— Select your role —</option>
              {Object.keys(domainCategories).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Gate Zone — only for Gate Duty */}
          {catMeta.needsZone && (
            <div className="form-group">
              <label className="form-label">
                Assigned Gate / Zone
                <span style={{ color: '#EF4444', marginLeft: 4 }}>*</span>
              </label>
              <select name="assigned_zone_name" value={form.assigned_zone_name} onChange={handle}
                className="form-select" required>
                <option value="">— Select your gate —</option>
                {GATE_ZONES.map(z => <option key={z} value={z}>{z}</option>)}
              </select>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {catMeta.scan_type === 'entry' && '🟢 You will only be allowed to scan Entry'}
                {catMeta.scan_type === 'exit'  && '🔴 You will only be allowed to scan Exit'}
                {catMeta.scan_type === 'both'  && '🔵 You can scan both Entry and Exit'}
              </div>
            </div>
          )}

          {/* Summary badge */}
          {form.category && catMeta.scan_type && (
            <div style={{
              background: '#EEF2FF', border: '1.5px solid #C7D2FE',
              borderRadius: 10, padding: '10px 14px', marginBottom: 16,
              fontSize: '0.83rem', color: '#4338CA',
            }}>
              <strong>Scanner Access:</strong>{' '}
              {catMeta.scan_type === 'entry' && 'Entry scan only'}
              {catMeta.scan_type === 'exit'  && 'Exit scan only'}
              {catMeta.scan_type === 'both'  && 'Entry + Exit scans'}
              {catMeta.scan_type === 'food'  && 'Food redemption scan only'}
              {form.assigned_zone_name && <> · Gate: <strong>{form.assigned_zone_name}</strong></>}
            </div>
          )}

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)' }} />
              <input name="password" type="password" value={form.password} onChange={handle} required
                className="form-input" placeholder="Create password" style={{ paddingLeft: 36 }} />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-full btn-lg">
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already approved?{' '}
          <Link to="/volunteer-login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
