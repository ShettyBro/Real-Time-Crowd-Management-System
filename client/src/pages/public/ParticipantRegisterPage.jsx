import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fests as festsApi, auth as authApi } from '../../services/api'
import { CheckCircle, AlertCircle, Loader2, Calendar, Building2 } from 'lucide-react'

export default function ParticipantRegisterPage() {
  const { slug } = useParams()
  const [fest, setFest] = useState(null)
  const [festLoading, setFestLoading] = useState(true)
  const [festError, setFestError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    festsApi.getPublic(slug)
      .then((res) => setFest(res.data.fest))
      .catch(() => setFestError('Fest not found or not available.'))
      .finally(() => setFestLoading(false))
  }, [slug])

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setLoading(true)
    try {
      await authApi.register({ name: form.name, email: form.email, phone: form.phone, password: form.password })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (festLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (festError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-red-500 font-medium">{festError}</p>
          <Link to="/login" className="text-primary-600 text-sm mt-2 block hover:underline">← Go to Login</Link>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
        <div className="card p-8 max-w-md w-full text-center">
          <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Account Created!</h2>
          <p className="text-gray-500 mb-6">
            Your account has been created. Please login to register for <strong>{fest?.name}</strong>.
          </p>
          <Link to="/login" className="btn-primary w-full justify-center">Go to Login</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Fest banner */}
        <div className="card p-5 mb-6 border-l-4 border-primary-600">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-primary-700 font-bold text-sm">CM</span>
            </div>
            <div>
              <h2 className="font-bold text-gray-900">{fest?.name}</h2>
              <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3 h-3" />{fest?.department}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(fest?.startDate).toLocaleDateString('en-IN')} – {new Date(fest?.endDate).toLocaleDateString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-7">
          <h1 className="text-xl font-bold text-gray-900 mb-1">Create Participant Account</h1>
          <p className="text-sm text-gray-500 mb-6">Register to participate in {fest?.name}</p>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-5 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input-field" name="name" placeholder="Your full name" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input-field" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" name="phone" placeholder="10-digit phone number" value={form.phone} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input-field" name="password" type="password" placeholder="Min 6 characters" value={form.password} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input className="input-field" name="confirmPassword" type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={handleChange} required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
