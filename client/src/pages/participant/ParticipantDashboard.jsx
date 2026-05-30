import { useQuery } from '@tanstack/react-query'
import { registrations as registrationsApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import { Loader2, Calendar, CheckCircle2, Clock, XCircle, QrCode, ChevronRight } from 'lucide-react'

const STATUS_CONFIG = {
  PENDING: { label: 'Awaiting Approval', icon: Clock, color: 'bg-yellow-100 text-yellow-700', iconColor: 'text-yellow-500' },
  APPROVED: { label: 'Approved', icon: CheckCircle2, color: 'bg-green-100 text-green-700', iconColor: 'text-green-500' },
  REJECTED: { label: 'Rejected', icon: XCircle, color: 'bg-red-100 text-red-700', iconColor: 'text-red-500' },
}

export default function ParticipantDashboard() {
  const { user } = useAuth()

  const { data: regData, isLoading } = useQuery({
    queryKey: ['my-registrations'],
    queryFn: () => registrationsApi.getMy().then(r => r.data.registrations),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="card p-6 bg-gradient-to-r from-primary-50 to-indigo-50 border-primary-200">
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-500 mt-1">Manage your fest registrations and QR passes here.</p>
        <div className="flex gap-3 mt-4">
          <Link to="/participant/fests" className="btn-primary">
            <Calendar className="w-4 h-4" />Browse Fests
          </Link>
          <Link to="/participant/my-registrations" className="btn-secondary">
            <QrCode className="w-4 h-4" />My Registrations
          </Link>
        </div>
      </div>

      {/* Registration cards */}
      <div>
        <h2 className="section-title mb-4">My Registrations</h2>
        {!regData || regData.length === 0 ? (
          <div className="card p-8 text-center">
            <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No registrations yet</p>
            <p className="text-gray-400 text-sm mt-1">Browse available fests and register to participate!</p>
            <Link to="/participant/fests" className="btn-primary mt-4 inline-flex">Browse Fests</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {regData.map(reg => {
              const cfg = STATUS_CONFIG[reg.status] || STATUS_CONFIG.PENDING
              const StatusIcon = cfg.icon
              return (
                <div key={reg.id} className="card p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{reg.fest?.name}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">{reg.fest?.department}</p>
                    </div>
                    <span className={`badge ${cfg.color} flex items-center gap-1`}>
                      <StatusIcon className="w-3 h-3" />
                      {cfg.label}
                    </span>
                  </div>

                  <div className="text-sm text-gray-600 space-y-1 mb-4">
                    <p>Events: {reg.registrationSubEvents?.map(rse => rse.subEvent?.title).join(', ')}</p>
                    {reg.foodPackage && <p>Food: {reg.foodPackage.name}</p>}
                    <p className="font-semibold text-gray-900">Total: ₹{reg.totalAmount}</p>
                  </div>

                  {reg.status === 'APPROVED' ? (
                    <Link to="/participant/my-registrations" className="btn-primary text-sm w-full justify-center">
                      <QrCode className="w-4 h-4" />View QR Pass
                    </Link>
                  ) : reg.status === 'PENDING' ? (
                    <div className="flex items-center gap-2 text-yellow-600 text-sm">
                      <Clock className="w-4 h-4" />
                      Awaiting Registration Manager approval
                    </div>
                  ) : (
                    <div className="text-red-500 text-sm flex items-center gap-2">
                      <XCircle className="w-4 h-4" />Registration was rejected
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
