import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { registrations as registrationsApi, dashboard } from '../../services/api'
import QRDisplay from '../../components/QRDisplay'
import { Loader2, Check, X, QrCode, AlertCircle, Eye, XCircle, Search } from 'lucide-react'

const STATUS_TABS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED']

const STATUS_BADGE = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
}

function QRModal({ registration, onClose }) {
  const [qrData, setQrData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    registrationsApi.getQR(registration.id)
      .then(res => setQrData(res.data))
      .catch(err => setError(err.response?.data?.message || 'QR generation failed'))
      .finally(() => setLoading(false))
  }, [registration.id])

  // Backend returns: { registration: { id, qrCode, totalAmount, approvedAt }, participant, fest, ... }
  const qrString = qrData?.registration?.qrCode
  const regId = qrData?.registration?.id

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-gray-900">QR Pass</h3>
            <p className="text-xs text-gray-500 mt-0.5">{registration.participant?.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <XCircle className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <p className="text-red-500 text-sm">{error}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <QRDisplay qrValue={qrString} label={`Registration #${regId}`} size={220} />
            {qrData?.participant && (
              <div className="mt-3 text-center text-xs text-gray-500 space-y-0.5">
                <p><strong>{qrData.participant.name}</strong></p>
                <p>{qrData.fest?.name}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}


export default function RegistrationsPage() {
  const qc = useQueryClient()
  const [activeTab, setActiveTab] = useState('ALL')
  const [approveConfirm, setApproveConfirm] = useState(null)
  const [rejectConfirm, setRejectConfirm] = useState(null)
  const [qrModal, setQrModal] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState('')
  const [search, setSearch] = useState('')

  const { data: dashData, isError: dashError, error: dashErr } = useQuery({
    queryKey: ['rm-dashboard'],
    queryFn: () => dashboard.registrationManager().then(r => r.data),
    retry: false,
  })
  const festId = dashData?.festId

  const { data: regData, isLoading } = useQuery({
    queryKey: ['fest-registrations', festId],
    queryFn: () => registrationsApi.getFestRegistrations(festId).then(r => r.data.registrations),
    enabled: !!festId,
  })

  const searchedRegs = regData?.filter(r => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      r.participant?.name?.toLowerCase().includes(q) ||
      r.participant?.email?.toLowerCase().includes(q) ||
      r.payment?.utrNumber?.toLowerCase().includes(q)
    )
  }) || []
  const filteredRegs = searchedRegs.filter(r => activeTab === 'ALL' || r.status === activeTab)

  const handleApprove = async () => {
    setActionLoading(true)
    setActionError('')
    try {
      await registrationsApi.approve(approveConfirm.id)
      qc.invalidateQueries({ queryKey: ['fest-registrations', festId] })
      qc.invalidateQueries({ queryKey: ['rm-dashboard'] })
      setApproveConfirm(null)
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to approve')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    setActionLoading(true)
    setActionError('')
    try {
      await registrationsApi.reject(rejectConfirm.id)
      qc.invalidateQueries({ queryKey: ['fest-registrations', festId] })
      qc.invalidateQueries({ queryKey: ['rm-dashboard'] })
      setRejectConfirm(null)
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to reject')
    } finally {
      setActionLoading(false)
    }
  }

  // ── No fest assignment ────────────────────────────────────────────────────────
  if (dashError) {
    return (
      <div className="max-w-lg mx-auto mt-12 card p-8 text-center">
        <AlertCircle className="w-14 h-14 text-red-400 mx-auto mb-4" />
        <h2 className="font-bold text-gray-900 text-lg mb-2">Not Assigned to Any Fest</h2>
        <p className="text-sm text-gray-500 mb-2">
          {dashErr?.response?.data?.message || 'You are not currently assigned as Registration Manager for any fest.'}
        </p>
        <p className="text-xs text-gray-400">
          Ask the Admin to assign you to the correct fest from the Manager Assignments page.
        </p>
      </div>
    )
  }

  if (!festId || isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )


  return (
    <div className="space-y-6">
      {qrModal && <QRModal registration={qrModal} onClose={() => setQrModal(null)} />}

      {approveConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="card p-6 max-w-sm w-full">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              <div>
                <h3 className="font-semibold">Approve Registration?</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Participant: <strong>{approveConfirm.participant?.name}</strong><br />
                  UTR: <span className="font-mono">{approveConfirm.payment?.utrNumber}</span><br />
                  Amount: ₹{approveConfirm.totalAmount}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleApprove} disabled={actionLoading} className="btn-success flex-1 justify-center">
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Approve'}
              </button>
              <button onClick={() => setApproveConfirm(null)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {rejectConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="card p-6 max-w-sm w-full">
            <h3 className="font-semibold mb-2">Reject Registration?</h3>
            <p className="text-sm text-gray-500 mb-4">This will reject <strong>{rejectConfirm.participant?.name}</strong>'s registration.</p>
            <div className="flex gap-2">
              <button onClick={handleReject} disabled={actionLoading} className="btn-danger flex-1 justify-center">
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reject'}
              </button>
              <button onClick={() => setRejectConfirm(null)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="page-title">Registrations</h1>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs bg-primary-100 text-primary-700 font-semibold px-2 py-0.5 rounded-full">
            {dashData?.festName}
          </span>
          <span className="text-xs text-gray-400">Fest ID: {festId}</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          className="input-field pl-9"
          placeholder="Search by name, email or UTR number…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit flex-wrap">
        {STATUS_TABS.map(tab => {
          const count = tab === 'ALL' ? regData?.length : regData?.filter(r => r.status === tab).length
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab} ({count ?? 0})
            </button>
          )
        })}
      </div>

      <div className="card">
        <div className="table-container">
          {filteredRegs.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-8">No registrations found.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Participant</th>
                  <th>Events</th>
                  <th>Food Pkg</th>
                  <th>Amount</th>
                  <th>UTR</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegs.map(reg => (
                  <tr key={reg.id}>
                    <td>
                      <p className="font-medium text-sm">{reg.participant?.name}</p>
                      <p className="text-xs text-gray-400">{reg.participant?.email}</p>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {reg.registrationSubEvents?.slice(0, 2).map(rse => (
                          <span key={rse.id} className="badge bg-primary-100 text-primary-700 text-xs">{rse.subEvent?.title}</span>
                        ))}
                        {(reg.registrationSubEvents?.length || 0) > 2 && (
                          <span className="badge bg-gray-100 text-gray-500 text-xs">+{reg.registrationSubEvents.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="text-gray-500 text-xs">{reg.foodPackage?.name || 'None'}</td>
                    <td className="font-semibold">₹{parseFloat(reg.totalAmount || 0).toFixed(2).replace(/\.00$/, '')}</td>

                    <td className="font-mono text-xs text-gray-500">{reg.payment?.utrNumber || '—'}</td>
                    <td className="text-gray-400 text-xs">{new Date(reg.registeredAt).toLocaleDateString()}</td>
                    <td><span className={`badge ${STATUS_BADGE[reg.status]}`}>{reg.status}</span></td>
                    <td>
                      <div className="flex gap-1">
                        {reg.status === 'PENDING' && (
                          <>
                            <button onClick={() => setApproveConfirm(reg)} className="btn-success text-xs px-2 py-1">
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setRejectConfirm(reg)} className="btn-danger text-xs px-2 py-1">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        {reg.status === 'APPROVED' && (
                          <button onClick={() => setQrModal(reg)} className="btn-secondary text-xs px-2 py-1 flex items-center gap-1">
                            <QrCode className="w-3.5 h-3.5" />QR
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
    </div>
  )
}
