import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { subEvents as subEventsApi, dashboard } from '../../services/api'
import { Loader2, Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

function SubEventModal({ festId, subEvent, onClose, onSuccess }) {
  const [form, setForm] = useState({
    title: subEvent?.title || '',
    description: subEvent?.description || '',
    venue: subEvent?.venue || '',
    date: subEvent?.date?.split('T')[0] || '',
    startTime: subEvent?.startTime || '',
    endTime: subEvent?.endTime || '',
    fee: subEvent?.fee || 0,
    maxParticipants: subEvent?.maxParticipants || '',
    status: subEvent?.status || 'ACTIVE',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (subEvent) {
        await subEventsApi.update(subEvent.id, form)
      } else {
        await subEventsApi.create(festId, form)
      }
      onSuccess()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save sub-event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="card p-6 w-full max-w-lg my-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">{subEvent ? 'Edit Sub-Event' : 'Create Sub-Event'}</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        {error && <div className="flex items-center gap-2 bg-red-50 text-red-700 rounded-lg px-3 py-2 mb-3 text-sm"><AlertCircle className="w-4 h-4" />{error}</div>}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Title <span className="text-red-500">*</span></label>
            <input className="input-field" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input-field" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Venue</label>
              <input className="input-field" value={form.venue} onChange={e => setForm(f => ({ ...f, venue: e.target.value }))} />
            </div>
            <div>
              <label className="label">Date <span className="text-red-500">*</span></label>
              <input className="input-field" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Start Time <span className="text-red-500">*</span></label>
              <input className="input-field" type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required />
            </div>
            <div>
              <label className="label">End Time <span className="text-red-500">*</span></label>
              <input className="input-field" type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Fee (₹)</label>
              <input className="input-field" type="number" min={0} value={form.fee} onChange={e => setForm(f => ({ ...f, fee: e.target.value }))} />
            </div>
            <div>
              <label className="label">Max Participants</label>
              <input className="input-field" type="number" min={1} placeholder="Unlimited" value={form.maxParticipants} onChange={e => setForm(f => ({ ...f, maxParticipants: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Saving...' : (subEvent ? 'Save Changes' : 'Create Sub-Event')}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function SubEventsPage() {
  const qc = useQueryClient()
  const [modal, setModal] = useState(null) // null | 'create' | subEvent object
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data: dashData } = useQuery({
    queryKey: ['em-dashboard'],
    queryFn: () => dashboard.eventManager().then(r => r.data),
  })
  const festId = dashData?.festId

  const { data: seData, isLoading } = useQuery({
    queryKey: ['sub-events', festId],
    queryFn: () => subEventsApi.getAll(festId).then(r => r.data.subEvents),
    enabled: !!festId,
  })

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await subEventsApi.delete(deleteConfirm.id)
      qc.invalidateQueries({ queryKey: ['sub-events', festId] })
      setDeleteConfirm(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete this sub-event')
    } finally {
      setDeleting(false)
    }
  }

  if (!festId || isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      {(modal === 'create' || (modal && typeof modal === 'object')) && (
        <SubEventModal
          festId={festId}
          subEvent={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSuccess={() => qc.invalidateQueries({ queryKey: ['sub-events', festId] })}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Sub-Events</h1>
          <p className="text-sm text-gray-500">{dashData?.festName}</p>
        </div>
        <button onClick={() => setModal('create')} className="btn-primary">
          <Plus className="w-4 h-4" />Create Sub-Event
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          {!seData || seData.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-10">No sub-events yet. Create the first one!</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Venue</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Fee</th>
                  <th>Max</th>
                  <th>Reg.</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {seData.map(se => (
                  <tr key={se.id}>
                    <td className="font-medium">{se.title}</td>
                    <td className="text-gray-500 text-xs">{se.venue || '—'}</td>
                    <td className="text-gray-500 text-xs">{new Date(se.date).toLocaleDateString('en-IN')}</td>
                    <td className="text-gray-500 text-xs">{se.startTime} – {se.endTime}</td>
                    <td>₹{se.fee}</td>
                    <td>{se.maxParticipants ?? '∞'}</td>
                    <td>{se._count?.registrationSubEvents ?? 0}</td>
                    <td>
                      <span className={`badge ${se.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {se.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => setModal(se)} className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeleteConfirm(se)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="card p-6 max-w-sm w-full">
            <h3 className="font-semibold mb-2">Delete Sub-Event?</h3>
            <p className="text-sm text-gray-500 mb-4">Delete <strong>{deleteConfirm.title}</strong>? This cannot be undone.</p>
            <div className="flex gap-2">
              <button onClick={handleDelete} disabled={deleting} className="btn-danger flex-1 justify-center">
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
              </button>
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
