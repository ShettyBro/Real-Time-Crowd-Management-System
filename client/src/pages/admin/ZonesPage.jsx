import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { zones as zonesApi } from '../../services/api'
import { Loader2, Plus, Edit2, Trash2, AlertCircle, Check, X } from 'lucide-react'
import toast from 'react-hot-toast'

function ZoneRow({ zone, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: zone.name, capacity: zone.capacity, status: zone.status })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const qc = useQueryClient()

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      await zonesApi.update(zone.id, { ...form, capacity: parseInt(form.capacity) })
      qc.invalidateQueries({ queryKey: ['zones'] })
      setEditing(false)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  if (editing) {
    return (
      <tr>
        <td><input className="input-field text-xs py-1" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></td>
        <td><input className="input-field text-xs py-1 w-24" type="number" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} /></td>
        <td>
          <select className="input-field text-xs py-1" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </td>
        <td>{zone._count?.festZones ?? 0}</td>
        <td>
          <div className="flex gap-1">
            <button onClick={handleSave} disabled={saving} className="p-1 text-green-600 hover:bg-green-50 rounded">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            </button>
            <button onClick={() => setEditing(false)} className="p-1 text-gray-400 hover:bg-gray-100 rounded">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </td>
      </tr>
    )
  }

  return (
    <tr>
      <td className="font-medium">{zone.name}</td>
      <td>{zone.capacity}</td>
      <td>
        <span className={`badge ${zone.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
          {zone.status}
        </span>
      </td>
      <td>{zone._count?.festZones ?? 0} fests</td>
      <td>
        <div className="flex gap-1">
          <button onClick={() => setEditing(true)} className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => onDelete(zone)} disabled={zone._count?.festZones > 0} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed" title={zone._count?.festZones > 0 ? 'Cannot delete — zone is in use' : 'Delete zone'}>
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  )
}

export default function ZonesPage() {
  const qc = useQueryClient()
  const [newZone, setNewZone] = useState({ name: '', capacity: '' })
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data: zonesData, isLoading } = useQuery({
    queryKey: ['zones'],
    queryFn: () => zonesApi.getAll().then(r => r.data.zones),
  })

  const handleCreate = async (e) => {
    e.preventDefault()
    setCreating(true)
    setCreateError('')
    try {
      await zonesApi.create({ name: newZone.name, capacity: parseInt(newZone.capacity) })
      qc.invalidateQueries({ queryKey: ['zones'] })
      setNewZone({ name: '', capacity: '' })
      setShowForm(false)
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create zone')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await zonesApi.delete(deleteConfirm.id)
      qc.invalidateQueries({ queryKey: ['zones'] })
      setDeleteConfirm(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete zone')
    } finally {
      setDeleting(false)
    }
  }

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Campus Zones</h1>
          <p className="text-sm text-gray-500">Manage physical zones on campus</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus className="w-4 h-4" />Create Zone
        </button>
      </div>

      {showForm && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Create New Zone</h2>
          {createError && <p className="text-red-500 text-sm mb-3">{createError}</p>}
          <form onSubmit={handleCreate} className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-40">
              <label className="label">Zone Name</label>
              <input className="input-field" placeholder="e.g. Main Gate" value={newZone.name} onChange={e => setNewZone(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="w-32">
              <label className="label">Capacity</label>
              <input className="input-field" type="number" placeholder="500" value={newZone.capacity} onChange={e => setNewZone(f => ({ ...f, capacity: e.target.value }))} required min={1} />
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
          {!zonesData || zonesData.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-8">No campus zones created yet.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Zone Name</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Used In</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {zonesData.map(zone => (
                  <ZoneRow key={zone.id} zone={zone} onDelete={setDeleteConfirm} />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="card p-6 max-w-sm w-full">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <div>
                <h3 className="font-semibold">Delete Zone?</h3>
                <p className="text-sm text-gray-500 mt-1">Delete <strong>{deleteConfirm.name}</strong>? This cannot be undone.</p>
              </div>
            </div>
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
