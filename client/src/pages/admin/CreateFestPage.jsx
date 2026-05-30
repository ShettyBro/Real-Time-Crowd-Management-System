import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fests as festsApi } from '../../services/api'
import { Loader2, AlertCircle, ArrowLeft } from 'lucide-react'

const slugify = (text) =>
  text.toString().toLowerCase().trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

export default function CreateFestPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', slug: '', description: '', department: '',
    startDate: '', endDate: '', status: 'DRAFT'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
      await festsApi.create(form)
      navigate('/admin/fests')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create fest.')
    } finally {
      setLoading(false)
    }
  }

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
              <p className="text-xs text-gray-400 mt-1">Auto-generated from name. Lowercase letters, numbers and hyphens only.</p>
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
