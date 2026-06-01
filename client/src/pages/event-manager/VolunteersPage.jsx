import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { volunteers as volunteersApi, fests as festsApi, dashboard } from '../../services/api'
import { Loader2, Check, X, UserCog, AlertCircle, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const DOMAIN_SCAN_TYPES = {
  SECURITY: ['ENTRY', 'EXIT'],
  FOOD: ['FOOD'],
  REGISTRATION_DESK: ['ATTENDANCE'],
  STAGE: ['ATTENDANCE', 'ENTRY'],
  TECHNICAL: ['ATTENDANCE', 'ENTRY'],
  PHOTOGRAPHY: ['ATTENDANCE', 'ENTRY'],
  HELP_DESK: ['ATTENDANCE', 'ENTRY'],
}

function AssignModal({ volunteer, festZones, onClose, onSuccess }) {
  const [festZoneId, setFestZoneId] = useState('')
  const [scanType, setScanType] = useState(DOMAIN_SCAN_TYPES[volunteer.domain]?.[0] || 'ATTENDANCE')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const allowedTypes = DOMAIN_SCAN_TYPES[volunteer.domain] || ['ATTENDANCE']

  const handleAssign = async () => {
    if (!festZoneId) { setError('Please select a zone'); return }
    setLoading(true)
    setError('')
    try {
      await volunteersApi.assign(volunteer.id, { festZoneId: parseInt(festZoneId), scanType })
      onSuccess()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Assignment failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Assign Volunteer</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        <p className="text-sm text-gray-600 mb-1"><strong>{volunteer.user?.name}</strong></p>
        <p className="text-xs text-gray-400 mb-4">Domain: {volunteer.domain}</p>
        {error && <div className="flex items-center gap-2 text-red-600 text-sm mb-3"><AlertCircle className="w-4 h-4" />{error}</div>}
        <div className="space-y-3">
          <div>
            <label className="label">Assign to Zone</label>
            <select className="input-field" value={festZoneId} onChange={e => setFestZoneId(e.target.value)}>
              <option value="">Select zone</option>
              {festZones?.map(fz => (
                <option key={fz.id} value={fz.id}>{fz.zone?.name} (cap: {fz.zone?.capacity})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Scan Type</label>
            <select className="input-field" value={scanType} onChange={e => setScanType(e.target.value)}>
              {allowedTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <p className="text-xs text-gray-400 mt-1">Filtered by volunteer domain</p>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={handleAssign} disabled={loading} className="btn-primary flex-1 justify-center">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCog className="w-4 h-4" />}
            Assign
          </button>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function VolunteersPage() {
  const qc = useQueryClient()
  const [tab, setTab] = useState('pending')
  const [assignModal, setAssignModal] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data: dashData } = useQuery({
    queryKey: ['em-dashboard'],
    queryFn: () => dashboard.eventManager().then(r => r.data),
  })
  const festId = dashData?.festId

  const { data: volunteersData, isLoading } = useQuery({
    queryKey: ['volunteers', festId],
    queryFn: () => volunteersApi.getFestVolunteers(festId).then(r => r.data.volunteers),
    enabled: !!festId,
  })

  const { data: festZones } = useQuery({
    queryKey: ['fest-zones', festId],
    queryFn: () => festsApi.getZones(festId).then(r => r.data.festZones),
    enabled: !!festId,
  })

  const handleApprove = async (id) => {
    try {
      await volunteersApi.approve(id)
      qc.invalidateQueries({ queryKey: ['volunteers', festId] })
      toast.success('Volunteer approved!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve volunteer')
    }
  }

  const handleReject = async (id) => {
    try {
      await volunteersApi.reject(id)
      qc.invalidateQueries({ queryKey: ['volunteers', festId] })
      toast.success('Volunteer rejected.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject volunteer')
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    setDeleting(true)
    try {
      await volunteersApi.delete(deleteConfirm.id)
      qc.invalidateQueries({ queryKey: ['volunteers', festId] })
      setDeleteConfirm(null)
      toast.success('Volunteer removed.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove volunteer')
    } finally {
      setDeleting(false)
    }
  }

  const pending = volunteersData?.filter(v => v.status === 'PENDING') || []
  const approved = volunteersData?.filter(v => v.status === 'APPROVED') || []

  if (!festId || isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      {assignModal && (
        <AssignModal
          volunteer={assignModal}
          festZones={festZones}
          onClose={() => setAssignModal(null)}
          onSuccess={() => qc.invalidateQueries({ queryKey: ['volunteers', festId] })}
        />
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="card p-6 max-w-sm w-full">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <div>
                <h3 className="font-semibold">Remove Volunteer?</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Remove <strong>{deleteConfirm.user?.name}</strong> from the volunteer list?
                  This cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleDelete} disabled={deleting} className="btn-danger flex-1 justify-center">
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                {deleting ? 'Removing...' : 'Remove'}
              </button>
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="page-title">Volunteers</h1>
        <p className="text-sm text-gray-500">{dashData?.festName}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { key: 'pending', label: `Pending (${pending.length})` },
          { key: 'approved', label: `Approved (${approved.length})` },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'pending' && (
        <div className="card">
          <div className="table-container">
            {pending.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-8">No pending applications.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>University ID</th>
                    <th>Domain</th>
                    <th>Applied</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map(v => (
                    <tr key={v.id}>
                      <td className="font-medium">{v.user?.name}</td>
                      <td className="text-gray-500 text-xs">{v.user?.email}</td>
                      <td className="text-gray-500">{v.universityId || '—'}</td>
                      <td><span className="badge bg-blue-100 text-blue-700">{v.domain}</span></td>
                      <td className="text-gray-400 text-xs">{new Date(v.appliedAt).toLocaleDateString()}</td>
                      <td>
                        <div className="flex gap-2">
                          <button onClick={() => handleApprove(v.id)} className="btn-success text-xs px-2 py-1">
                            <Check className="w-3.5 h-3.5" />Approve
                          </button>
                          <button onClick={() => handleReject(v.id)} className="btn-danger text-xs px-2 py-1">
                            <X className="w-3.5 h-3.5" />Reject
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
      )}

      {tab === 'approved' && (
        <div className="card">
          <div className="table-container">
            {approved.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-8">No approved volunteers yet.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Domain</th>
                    <th>Assigned Zone</th>
                    <th>Scan Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {approved.map(v => (
                    <tr key={v.id}>
                      <td className="font-medium">{v.user?.name}</td>
                      <td><span className="badge bg-blue-100 text-blue-700">{v.domain}</span></td>
                      <td>{v.assignment?.festZone?.zone?.name || <span className="text-gray-400 text-xs">Not Assigned</span>}</td>
                      <td>
                        {v.assignment ? (
                          <span className="badge bg-primary-100 text-primary-700">{v.assignment.scanType}</span>
                        ) : '—'}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setAssignModal(v)} className="text-xs text-primary-600 hover:underline flex items-center gap-1">
                            <UserCog className="w-3.5 h-3.5" />
                            {v.assignment ? 'Reassign' : 'Assign'}
                          </button>
                          <button onClick={() => setDeleteConfirm(v)} className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded">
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
      )}
    </div>
  )
}
