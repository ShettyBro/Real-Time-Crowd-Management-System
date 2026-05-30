import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fests as festsApi, auth as authApi } from '../../services/api'
import { Loader2, UserPlus, X, AlertCircle, CheckCircle } from 'lucide-react'

const ROLE_LABELS = {
  EVENT_MANAGER: 'Event Manager',
  REGISTRATION_MANAGER: 'Registration Manager',
  FOOD_MANAGER: 'Food Manager',
}

function AssignManagerModal({ fest, defaultRole, onClose, onSuccess }) {
  const [userId, setUserId] = useState('')
  const [role, setRole] = useState(defaultRole)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAssign = async () => {
    setError('')
    if (!userId) { setError('User ID is required'); return }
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
          <h3 className="font-semibold">Assign Manager — {fest.name}</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        {error && <div className="flex items-center gap-2 bg-red-50 text-red-700 rounded-lg px-3 py-2 mb-3 text-sm"><AlertCircle className="w-4 h-4" />{error}</div>}
        <div className="space-y-3">
          <div>
            <label className="label">Manager User ID</label>
            <input className="input-field" type="number" placeholder="Enter user ID" value={userId} onChange={e => setUserId(e.target.value)} />
            <p className="text-xs text-gray-400 mt-1">The user must have the matching role in the system.</p>
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input-field" value={role} onChange={e => setRole(e.target.value)}>
              {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={handleAssign} disabled={loading} className="btn-primary flex-1 justify-center">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Assign
          </button>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function ManagersPage() {
  const qc = useQueryClient()
  const [modal, setModal] = useState(null) // { fest, role }

  const { data: festsData, isLoading } = useQuery({
    queryKey: ['fests'],
    queryFn: () => festsApi.getAll().then(r => r.data.fests),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      {modal && (
        <AssignManagerModal
          fest={modal.fest}
          defaultRole={modal.role}
          onClose={() => setModal(null)}
          onSuccess={() => qc.invalidateQueries({ queryKey: ['fests'] })}
        />
      )}

      <div>
        <h1 className="page-title">Manager Assignments</h1>
        <p className="text-sm text-gray-500 mt-1">View and assign managers to each fest</p>
      </div>

      <div className="space-y-4">
        {!festsData || festsData.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No fests available.</p>
        ) : festsData.map(fest => {
          const managersByRole = {}
          fest.festManagers?.forEach(fm => { managersByRole[fm.role] = fm })

          return (
            <div key={fest.id} className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-semibold text-gray-900">{fest.name}</h2>
                  <p className="text-xs text-gray-400">{fest.department} · {fest.status}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {Object.entries(ROLE_LABELS).map(([role, label]) => {
                  const manager = managersByRole[role]
                  return (
                    <div key={role} className={`rounded-xl p-3 border ${manager ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
                      <p className="text-xs font-semibold text-gray-500 mb-2">{label}</p>
                      {manager ? (
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{manager.user?.name}</p>
                          <p className="text-xs text-gray-500">{manager.user?.email}</p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm text-gray-400 mb-2">Not Assigned</p>
                          <button
                            onClick={() => setModal({ fest, role })}
                            className="flex items-center gap-1 text-xs text-primary-600 font-medium hover:underline"
                          >
                            <UserPlus className="w-3 h-3" />
                            Assign Manager
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <div className="card p-5 bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-blue-800 mb-2">Creating Manager Accounts</h3>
        <p className="text-sm text-blue-700">
          To create manager accounts, register users at <code className="bg-blue-100 px-1 rounded">/register/:slug</code> and then assign them a manager role here using their User ID.
          The user's account role must match the manager role you assign.
        </p>
        <p className="text-xs text-blue-500 mt-2">
          Seed accounts — EM: ID 2 | RM: ID 3 | FM: ID 4
        </p>
      </div>
    </div>
  )
}
