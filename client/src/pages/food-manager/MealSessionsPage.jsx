import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { food as foodApi, dashboard } from '../../services/api'
import { Loader2, Plus, AlertCircle, Coffee } from 'lucide-react'

export default function MealSessionsPage() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name: '', foodStallId: '', date: '', startTime: '', endTime: '' })
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const { data: dashData } = useQuery({
    queryKey: ['fm-dashboard'],
    queryFn: () => dashboard.foodManager().then(r => r.data),
  })
  const festId = dashData?.festId

  const { data: sessionsData, isLoading } = useQuery({
    queryKey: ['sessions', festId],
    queryFn: () => foodApi.getSessions(festId).then(r => r.data.sessions),
    enabled: !!festId,
  })

  const { data: stallsData } = useQuery({
    queryKey: ['stalls', festId],
    queryFn: () => foodApi.getStalls(festId).then(r => r.data.stalls),
    enabled: !!festId,
  })

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    setCreating(true)
    try {
      await foodApi.createSession({ ...form, festId, foodStallId: parseInt(form.foodStallId) })
      qc.invalidateQueries({ queryKey: ['sessions', festId] })
      setForm({ name: '', foodStallId: '', date: '', startTime: '', endTime: '' })
      setShowForm(false)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create session')
    } finally {
      setCreating(false)
    }
  }

  if (!festId || isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Meal Sessions</h1>
          <p className="text-sm text-gray-500">{dashData?.festName}</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus className="w-4 h-4" />Create Session
        </button>
      </div>

      {showForm && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Create Meal Session</h2>
          {error && <div className="flex items-center gap-2 text-red-600 text-sm mb-3"><AlertCircle className="w-4 h-4" />{error}</div>}
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Session Name</label>
              <input className="input-field" placeholder="e.g. Breakfast, Lunch" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Food Stall</label>
              <select className="input-field" value={form.foodStallId} onChange={e => setForm(f => ({ ...f, foodStallId: e.target.value }))} required>
                <option value="">Select stall</option>
                {stallsData?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Date</label>
              <input className="input-field" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">Start Time</label>
                <input className="input-field" type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required />
              </div>
              <div>
                <label className="label">End Time</label>
                <input className="input-field" type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required />
              </div>
            </div>
            <div className="sm:col-span-2 flex gap-2">
              <button type="submit" disabled={creating} className="btn-primary">
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create Session
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="table-container">
          {!sessionsData || sessionsData.length === 0 ? (
            <div className="text-center py-12">
              <Coffee className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No meal sessions created yet.</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Session Name</th>
                  <th>Stall</th>
                  <th>Date</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                </tr>
              </thead>
              <tbody>
                {sessionsData.map(s => (
                  <tr key={s.id}>
                    <td className="font-medium">{s.name}</td>
                    <td className="text-gray-500">{s.foodStall?.name || '—'}</td>
                    <td className="text-gray-500 text-xs">{new Date(s.date).toLocaleDateString('en-IN')}</td>
                    <td>{s.startTime}</td>
                    <td>{s.endTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
