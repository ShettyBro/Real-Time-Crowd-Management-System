import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fests as festsApi, auth as authApi } from '../../services/api'
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

const DOMAINS = [
  { value: 'SECURITY', label: 'Security' },
  { value: 'FOOD', label: 'Food & Catering' },
  { value: 'REGISTRATION_DESK', label: 'Registration Desk' },
  { value: 'STAGE', label: 'Stage Management' },
  { value: 'TECHNICAL', label: 'Technical Support' },
  { value: 'PHOTOGRAPHY', label: 'Photography & Media' },
  { value: 'HELP_DESK', label: 'Help Desk' },
]

export default function VolunteerApplyPage() {
  const { slug } = useParams()
  const [fest, setFest] = useState(null)
  const [festLoading, setFestLoading] = useState(true)
  const [festError, setFestError] = useState('')
  const [form, setForm] = useState({
    name: '', email: '', universityId: '', phone: '', password: '', domain: 'SECURITY'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    festsApi.getPublic(slug)
      .then((res) => setFest(res.data.fest))
      .catch(() => setFestError('Fest not found or not accepting volunteer applications.'))
      .finally(() => setFestLoading(false))
  }, [slug])

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.volunteerRegister({ ...form, festSlug: slug })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Application failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (festLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  if (festError) return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-red-500">{festError}</p>
        <Link to="/login" className="text-primary-600 text-sm mt-2 block hover:underline">← Back to Login</Link>
      </div>
    </div>
  )

  if (success) return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
      <div className="card p-8 max-w-md w-full text-center">
        <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
        <p className="text-gray-500 mb-6">
          Your volunteer application for <strong>{fest?.name}</strong> has been submitted successfully.
          Please wait for the Event Manager to approve your application. You can then login to check your status.
        </p>
        <Link to="/volunteer-login" className="btn-primary w-full justify-center">Go to Volunteer Login</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="card p-4 mb-6 border-l-4 border-primary-600">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Volunteering for</p>
          <p className="font-bold text-gray-900">{fest?.name}</p>
        </div>

        <div className="card p-7">
          <h1 className="text-xl font-bold text-gray-900 mb-1">Volunteer Application</h1>
          <p className="text-sm text-gray-500 mb-6">Apply to volunteer for {fest?.name}</p>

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
              <input className="input-field" name="email" type="email" placeholder="you@university.edu" value={form.email} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">University ID</label>
              <input className="input-field" name="universityId" placeholder="e.g. MCA2024001" value={form.universityId} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" name="phone" placeholder="10-digit phone" value={form.phone} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Volunteer Domain</label>
              <select className="input-field" name="domain" value={form.domain} onChange={handleChange} required>
                {DOMAINS.map(d => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input-field" name="password" type="password" placeholder="Min 6 characters" value={form.password} onChange={handleChange} required minLength={6} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already applied?{' '}
            <Link to="/volunteer-login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
