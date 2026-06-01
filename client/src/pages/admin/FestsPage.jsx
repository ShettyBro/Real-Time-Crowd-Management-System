import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fests as festsApi, auth as authApi } from '../../services/api'
import {
  Loader2, Plus, Edit, MapPin, Users, Trash2, AlertCircle, X, CheckCircle
} from 'lucide-react'

const STATUS_BADGE = {
  DRAFT: 'bg-gray-100 text-gray-600',
  PUBLISHED: 'bg-blue-100 text-blue-700',
  ONGOING: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-purple-100 text-purple-700',
  CANCELLED: 'bg-red-100 text-red-700',
}

function AssignManagerModal({ fest, onClose, onSuccess }) {
  const [userId, setUserId] = useState('')
  const [role, setRole] = useState('EVENT_MANAGER')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAssign = async () => {
    setError('')
    setLoading(true)
    try {
      await festsApi.assignManager(fest.id, { userId: parseInt(userId), role })
      onSuccess()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign manager')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Assign Manager — {fest.name}</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        <div className="space-y-3">
          <div>
            <label className="label">Manager User ID</label>
            <input className="input-field" type="number" placeholder="User ID from DB" value={userId} onChange={e => setUserId(e.target.value)} />
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input-field" value={role} onChange={e => setRole(e.target.value)}>
              <option value="EVENT_MANAGER">Event Manager</option>
              <option value="REGISTRATION_MANAGER">Registration Manager</option>
              <option value="FOOD_MANAGER">Food Manager</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={handleAssign} disabled={loading || !userId} className="btn-primary flex-1 justify-center">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Assign
          </button>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function FestsPage() {
  const qc = useQueryClient()
  const [assignFest, setAssignFest] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const { data: festsData, isLoading } = useQuery({
    queryKey: ['fests'],
    queryFn: () => festsApi.getAll().then(r => r.data.fests),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => festsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['fests'] }); setDeleteConfirm(null) },
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      {assignFest && (
        <AssignManagerModal
          fest={assignFest}
          onClose={() => setAssignFest(null)}
          onSuccess={() => qc.invalidateQueries({ queryKey: ['fests'] })}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Fests</h1>
          <p className="text-sm text-gray-500 mt-1">Manage all college fests</p>
        </div>
        <Link to="/admin/fests/create" className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Fest
        </Link>
      </div>

      <div className="card">
        <div className="table-container">
          {!festsData || festsData.length === 0 ? (
            <p className="text-center text-gray-400 py-10 text-sm">No fests created yet. Create your first fest!</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Fest Name</th>
                  <th>Department</th>
                  <th>Dates</th>
                  <th>Sub-Events</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {festsData.map(fest => (
                  <tr key={fest.id}>
                    <td>
                      <div>
                        <p className="font-semibold text-gray-900">{fest.name}</p>
                        <p className="text-xs text-gray-400">{fest.slug}</p>
                      </div>
                    </td>
                    <td className="text-gray-600">{fest.department || '—'}</td>
                    <td className="text-gray-600 text-xs">
                      {fest.startDate ? new Date(fest.startDate).toLocaleDateString('en-IN') : '—'}
                      {fest.startDate && fest.endDate ? ' – ' : ''}
                      {fest.endDate ? new Date(fest.endDate).toLocaleDateString('en-IN') : ''}
                    </td>
                    <td className="text-gray-600">{fest._count?.subEvents ?? 0}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[fest.status] || ''}`}>{fest.status}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link to={`/admin/fests/${fest.id}/edit`} className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg" title="Edit">
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        <Link to={`/admin/fests/${fest.id}/zones`} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="Zones">
                          <MapPin className="w-3.5 h-3.5" />
                        </Link>
                        <button onClick={() => setAssignFest(fest)} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg" title="Assign Manager">
                          <Users className="w-3.5 h-3.5" />
                        </button>
                        {fest.status === 'DRAFT' && (
                          <button onClick={() => setDeleteConfirm(fest)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="card p-6 max-w-sm w-full">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-gray-900">Delete Fest?</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => deleteMutation.mutate(deleteConfirm.id)} disabled={deleteMutation.isPending} className="btn-danger flex-1 justify-center">
                {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
              </button>
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
