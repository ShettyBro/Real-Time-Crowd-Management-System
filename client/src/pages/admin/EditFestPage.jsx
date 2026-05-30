import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fests as festsApi } from '../../services/api'
import { Loader2, AlertCircle, ArrowLeft } from 'lucide-react'

export default function EditFestPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    festsApi.getAll().then(res => {
      const fest = res.data.fests.find(f => f.id === parseInt(id))
      if (fest) {
        setForm({
          name: fest.name,
          slug: fest.slug,
          description: fest.description || '',
          department: fest.department || '',
          startDate: fest.startDate?.split('T')[0] || '',
          endDate: fest.endDate?.split('T')[0] || '',
          status: fest.status,
        })
      }
    }).finally(() => setFetchLoading(false))
  }, [id])

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await festsApi.update(id, form)
      navigate('/admin/fests')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update fest.')
    } finally {
      setLoading(false)
    }
  }

  if (fetchLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  if (!form) return <p className="text-red-500">Fest not found.</p>

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/admin/fests')} className="p-1.5 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-4 h-4 text-gray-500" />
        </button>
        <div>
          <h1 className="page-title">Edit Fest</h1>
          <p className="text-sm text-gray-500">Update fest details</p>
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
              <label className="label">Fest Name</label>
              <input className="input-field" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="sm:col-span-2">
              <label className="label">URL Slug</label>
              <input className="input-field font-mono text-sm bg-gray-50" name="slug" value={form.slug} disabled />
              <p className="text-xs text-gray-400 mt-1">Slug cannot be changed after creation.</p>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea className="input-field" name="description" rows={3} value={form.description} onChange={handleChange} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Department</label>
              <input className="input-field" name="department" value={form.department} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Start Date</label>
              <input className="input-field" type="date" name="startDate" value={form.startDate} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">End Date</label>
              <input className="input-field" type="date" name="endDate" value={form.endDate} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input-field" name="status" value={form.status} onChange={handleChange}>
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="ONGOING">ONGOING</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={() => navigate('/admin/fests')} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}
