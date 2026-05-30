import { useQuery } from '@tanstack/react-query'
import { scan as scanApi } from '../../services/api'
import { Link } from 'react-router-dom'
import { Loader2, MapPin, QrCode, Clock, Scan } from 'lucide-react'

const SCAN_TYPE_COLORS = {
  ENTRY: 'bg-green-100 text-green-700 border-green-300',
  EXIT: 'bg-red-100 text-red-700 border-red-300',
  ATTENDANCE: 'bg-blue-100 text-blue-700 border-blue-300',
  FOOD: 'bg-orange-100 text-orange-700 border-orange-300',
}

export default function VolunteerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['scan-assignment'],
    queryFn: () => scanApi.getAssignment().then(r => r.data),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  const assignment = data?.assignment
  const volunteer = data?.volunteer

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div>
        <h1 className="page-title">My Dashboard</h1>
        <p className="text-sm text-gray-500">Volunteer management panel</p>
      </div>

      {/* Volunteer info card */}
      <div className="card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-700 font-bold text-lg">{volunteer?.user?.name?.[0] || 'V'}</span>
          </div>
          <div>
            <p className="font-semibold text-gray-900">{volunteer?.user?.name}</p>
            <p className="text-xs text-gray-500">{volunteer?.user?.email}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="badge bg-blue-100 text-blue-700">Domain: {volunteer?.domain}</span>
          <span className={`badge ${volunteer?.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
            {volunteer?.status}
          </span>
        </div>
      </div>

      {/* Assignment */}
      {assignment ? (
        <div className="space-y-4">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-primary-600" />
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Assigned Zone</p>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-2">
              {assignment.festZone?.zone?.name}
            </p>
            <p className="text-sm text-gray-500 mb-4">Fest: {assignment.festZone?.fest?.name}</p>

            <div className="flex items-center gap-2 mb-6">
              <span className="text-sm font-medium text-gray-600">Scan Type:</span>
              <span className={`badge border ${SCAN_TYPE_COLORS[assignment.scanType] || 'bg-gray-100 text-gray-700'}`}>
                {assignment.scanType}
              </span>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-4">
              <p className="text-xs text-gray-500 mb-2">What you scan:</p>
              <p className="text-sm text-gray-700 font-medium">
                {assignment.scanType === 'ENTRY' && '✅ Scan QR to record participant entry into the zone.'}
                {assignment.scanType === 'EXIT' && '🚪 Scan QR to record participant exit from the zone.'}
                {assignment.scanType === 'ATTENDANCE' && '📋 Scan QR to mark participant attendance at a sub-event.'}
                {assignment.scanType === 'FOOD' && '🍽️ Scan QR to redeem participant food package for the current meal session.'}
              </p>
            </div>

            <Link to="/volunteer/scanner" className="btn-primary w-full justify-center py-3 text-base">
              <Scan className="w-5 h-5" />
              Open QR Scanner
            </Link>
          </div>

          <div className="card p-4 bg-primary-50 border-primary-200">
            <div className="flex items-center gap-2 text-primary-700 text-sm">
              <Clock className="w-4 h-4 flex-shrink-0" />
              <p>Your assignment is active. Open the scanner to begin scanning QR codes when participants arrive.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-8 text-center">
          <QrCode className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <h2 className="font-semibold text-gray-800 mb-2">Awaiting Assignment</h2>
          <p className="text-gray-500 text-sm">
            {volunteer?.status === 'PENDING'
              ? 'Your volunteer application is still pending approval. Please wait for the Event Manager to approve your application.'
              : 'Your account has been approved! Please wait for the Event Manager to assign you to a zone and scan type.'}
          </p>
          <p className="text-xs text-gray-400 mt-3">Domain: {volunteer?.domain}</p>
        </div>
      )}
    </div>
  )
}
