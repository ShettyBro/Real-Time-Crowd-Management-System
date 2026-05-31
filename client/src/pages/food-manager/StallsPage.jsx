import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { food as foodApi, dashboard, fests as festsApi } from '../../services/api'
import { Loader2, Plus, Trash2, AlertCircle, UtensilsCrossed } from 'lucide-react'

export default function StallsPage() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name: '', festId: '', zoneId: '' })
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const { data: dashData } = useQuery({
    queryKey: ['fm-dashboard'],
    queryFn: () => dashboard.foodManager().then(r => r.data),
  })
  const festId = dashData?.festId

  const { data: stallsData, isLoading } = useQuery({
    queryKey: ['stalls', festId],
    queryFn: () => foodApi.getStalls(festId).then(r => r.data.foodStalls || r.data.stalls || []),
    enabled: !!festId,
  })


  const { data: festZones } = useQuery({
    queryKey: ['fest-zones', festId],
    queryFn: () => festsApi.getZones(festId).then(r => r.data.festZones),
    enabled: !!festId,
  })

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    setCreating(true)
    try {
      await foodApi.createStall({ ...form, festId, zoneId: parseInt(form.zoneId) })
      qc.invalidateQueries({ queryKey: ['stalls', festId] })
      setForm({ name: '', festId: '', zoneId: '' })
      setShowForm(false)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create stall')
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
          <h1 className="page-title">Food Stalls</h1>
          <p className="text-sm text-gray-500">{dashData?.festName}</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus className="w-4 h-4" />Create Stall
        </button>
      </div>

      {showForm && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Create New Stall</h2>
          {error && <div className="flex items-center gap-2 text-red-600 text-sm mb-3"><AlertCircle className="w-4 h-4" />{error}</div>}
          <form onSubmit={handleCreate} className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-40">
              <label className="label">Stall Name</label>
              <input className="input-field" placeholder="e.g. Main Counter" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="flex-1 min-w-40">
              <label className="label">Zone</label>
              <select className="input-field" value={form.zoneId} onChange={e => setForm(f => ({ ...f, zoneId: e.target.value }))} required>
                <option value="">Select zone</option>
                {festZones?.map(fz => (
                  <option key={fz.id} value={fz.zone?.id}>{fz.zone?.name}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={creating} className="btn-primary">
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="table-container">
          {!stallsData || stallsData.length === 0 ? (
            <div className="text-center py-12">
              <UtensilsCrossed className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No stalls created yet.</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Stall Name</th>
                  <th>Zone</th>
                  <th>Meal Sessions</th>
                </tr>
              </thead>
              <tbody>
                {stallsData.map(stall => (
                  <tr key={stall.id}>
                    <td className="font-medium">{stall.name}</td>
                    <td className="text-gray-500">{stall.zone?.name || '—'}</td>
                    <td>{stall._count?.mealSessions ?? 0} sessions</td>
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
