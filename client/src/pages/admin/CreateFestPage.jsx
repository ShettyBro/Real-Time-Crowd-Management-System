import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fests as festsApi } from '../../services/api'
import {
  Loader2, AlertCircle, ArrowLeft, CheckCircle2, Copy,
  ExternalLink, Link2, UserPlus
} from 'lucide-react'

const slugify = (text) =>
  text.toString().toLowerCase().trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

const BASE_URL = window.location.origin

export default function CreateFestPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', slug: '', description: '', department: '',
    startDate: '', endDate: '', status: 'PUBLISHED'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [createdFest, setCreatedFest] = useState(null) // holds response after success
  const [copied, setCopied] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'name') {
      setForm(f => ({ ...f, name: value, slug: slugify(value) }))
    } else {
      setForm(f => ({ ...f, [name]: value }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await festsApi.create(form)
      setCreatedFest(res.data.fest)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create fest.')
    } finally {
      setLoading(false)
    }
  }

  const copy = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  // ── Success screen ──────────────────────────────────────────────────────────
  if (createdFest) {
    const links = [
      {
        key: 'register',
        label: 'Participant Registration Link',
        hint: 'Share with participants',
        url: `${BASE_URL}/register/${createdFest.slug}`,
        color: 'bg-green-50 border-green-200 text-green-800',
      },
      {
        key: 'volunteer',
        label: 'Volunteer Application Link',
        hint: 'Share with volunteers',
        url: `${BASE_URL}/volunteer/${createdFest.slug}`,
        color: 'bg-blue-50 border-blue-200 text-blue-800',
      },
      {
        key: 'login',
        label: 'Login Page',
        hint: 'For managers, volunteers & participants',
        url: `${BASE_URL}/login`,
        color: 'bg-gray-50 border-gray-200 text-gray-700',
      },
    ]

    return (
      <div className="max-w-2xl">
        <div className="card p-8">
          {/* Success header */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Fest Created!</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                <span className="font-semibold text-gray-700">{createdFest.name}</span> is ready. Share these links to get started.
              </p>
            </div>
          </div>

          {/* Fest info */}
          <div className="bg-primary-50 border border-primary-200 rounded-xl px-4 py-3 mb-6 text-sm">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-primary-800">
              <span className="text-primary-500 text-xs font-medium">Slug</span>
              <span className="font-mono font-semibold">{createdFest.slug}</span>
              <span className="text-primary-500 text-xs font-medium">Status</span>
              <span>{createdFest.status}</span>
              <span className="text-primary-500 text-xs font-medium">Fest ID</span>
              <span className="font-mono">#{createdFest.id}</span>
            </div>
          </div>

          {/* Links */}
          <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-primary-500" />
            Access Links
          </h2>
          <div className="space-y-3 mb-6">
            {links.map(link => (
              <div key={link.key} className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${link.color}`}>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold">{link.label}</p>
                  <p className="text-xs opacity-60 mb-1">{link.hint}</p>
                  <p className="font-mono text-xs truncate opacity-80">{link.url}</p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => copy(link.url, link.key)}
                    className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
                    title="Copy"
                  >
                    {copied === link.key
                      ? <CheckCircle2 className="w-4 h-4" />
                      : <Copy className="w-4 h-4" />
                    }
                  </button>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
                    title="Open"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Next steps */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
            <p className="text-xs font-semibold text-yellow-800 mb-2">📋 Next Steps</p>
            <ol className="text-xs text-yellow-700 space-y-1 list-decimal list-inside">
              <li>Go to <strong>Manager Assignments</strong> to assign Event, Registration &amp; Food managers</li>
              <li>Go to <strong>Fest Zones</strong> to assign zones to this fest</li>
              <li>Share the <strong>Participant Registration Link</strong> once the fest is published</li>
            </ol>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/admin/managers')}
              className="btn-primary"
            >
              <UserPlus className="w-4 h-4" />
              Assign Managers
            </button>
            <button
              onClick={() => navigate('/admin/fests')}
              className="btn-secondary"
            >
              View All Fests
            </button>
            <button
              onClick={() => { setCreatedFest(null); setForm({ name: '', slug: '', description: '', department: '', startDate: '', endDate: '', status: 'PUBLISHED' }) }}
              className="btn-secondary"
            >
              Create Another Fest
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Create Form ─────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/admin/fests')} className="p-1.5 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-4 h-4 text-gray-500" />
        </button>
        <div>
          <h1 className="page-title">Create New Fest</h1>
          <p className="text-sm text-gray-500">Set up a new fest on the platform</p>
        </div>
      </div>

      <div className="card p-7">
        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Fest Name <span className="text-red-500">*</span></label>
              <input className="input-field" name="name" placeholder="e.g. Ignite 2027" value={form.name} onChange={handleChange} required />
            </div>
            <div className="sm:col-span-2">
              <label className="label">URL Slug <span className="text-red-500">*</span></label>
              <input className="input-field font-mono text-sm" name="slug" placeholder="ignite-2027" value={form.slug} onChange={handleChange} required pattern="[a-z0-9-]+" />
              <p className="text-xs text-gray-400 mt-1">Auto-generated from name. Used in registration and volunteer links.</p>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea className="input-field" name="description" rows={3} placeholder="Brief description of the fest" value={form.description} onChange={handleChange} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Department</label>
              <input className="input-field" name="department" placeholder="e.g. MCA Department" value={form.department} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Start Date <span className="text-red-500">*</span></label>
              <input className="input-field" type="date" name="startDate" value={form.startDate} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">End Date <span className="text-red-500">*</span></label>
              <input className="input-field" type="date" name="endDate" value={form.endDate} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Initial Status</label>
              <select className="input-field" name="status" value={form.status} onChange={handleChange}>
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Creating...' : 'Create Fest'}
            </button>
            <button type="button" onClick={() => navigate('/admin/fests')} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
