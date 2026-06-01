import { useQuery, useQueryClient } from '@tanstack/react-query'
import { dashboard, registrations as registrationsApi } from '../../services/api'
import { Loader2, Check, X, ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function RMDashboard() {
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['rm-dashboard'],
    queryFn: () => dashboard.registrationManager().then(r => r.data),
  })

  const handleApprove = async (id) => {
    try {
      await registrationsApi.approve(id)
      qc.invalidateQueries({ queryKey: ['rm-dashboard'] })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async (id) => {
    try {
      await registrationsApi.reject(id)
      qc.invalidateQueries({ queryKey: ['rm-dashboard'] })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject')
    }
  }

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  const d = data || {}
  const pending = d.pendingRegistrations || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">{d.festName || 'Registration Manager Dashboard'}</h1>
        <p className="text-sm text-gray-500">Registration management overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Pending', value: d.pendingCount ?? pending.length, color: 'bg-yellow-50 text-yellow-700' },
          { label: 'Approved', value: d.approvedCount, color: 'bg-green-50 text-green-700' },
          { label: 'Rejected', value: d.rejectedCount, color: 'bg-red-50 text-red-700' },
          { label: "Today's Registrations", value: d.todayRegistrations, color: 'bg-primary-50 text-primary-700' },
        ].map(s => (

          <div key={s.label} className="stat-card">
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-2`}>
              <ClipboardList className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value ?? 0}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Pending registrations quick list */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="section-title">Pending Registrations {pending.length > 0 && `(${pending.length})`}</h2>
          <Link to="/rm/registrations" className="text-sm text-primary-600 hover:underline">View All</Link>
        </div>
        {pending.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-8">No pending registrations. 🎉</p>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Participant</th>
                  <th>Email</th>
                  <th>Amount</th>
                  <th>UTR</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pending.slice(0, 5).map(reg => (
                  <tr key={reg.id}>
                    <td className="font-medium">{reg.participant?.name}</td>
                    <td className="text-gray-500 text-xs">{reg.participant?.email}</td>
                    <td className="font-semibold">₹{parseFloat(reg.totalAmount || 0).toFixed(2).replace(/\.00$/, '')}</td>

                    <td className="font-mono text-xs text-gray-500">{reg.payment?.utrNumber || '—'}</td>
                    <td className="text-gray-400 text-xs">{new Date(reg.registeredAt).toLocaleDateString()}</td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => handleApprove(reg.id)} className="btn-success text-xs px-2 py-1">
                          <Check className="w-3.5 h-3.5" />Approve
                        </button>
                        <button onClick={() => handleReject(reg.id)} className="btn-danger text-xs px-2 py-1">
                          <X className="w-3.5 h-3.5" />Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
