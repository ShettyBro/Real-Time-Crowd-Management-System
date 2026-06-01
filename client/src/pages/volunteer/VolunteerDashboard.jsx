import { useQuery } from '@tanstack/react-query'
import { scan as scanApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import { Loader2, MapPin, QrCode, Clock, Scan, History, AlertCircle, CheckCircle2, XCircle } from 'lucide-react'

const SCAN_TYPE_COLORS = {
  ENTRY: 'bg-green-100 text-green-700 border-green-300',
  EXIT: 'bg-red-100 text-red-700 border-red-300',
  ATTENDANCE: 'bg-blue-100 text-blue-700 border-blue-300',
  FOOD: 'bg-orange-100 text-orange-700 border-orange-300',
}

export default function VolunteerDashboard() {
  const { user } = useAuth()

  // Use scan.getAssignment which now returns status info for all states
  const { data, isLoading } = useQuery({
    queryKey: ['scan-assignment'],
    queryFn: () => scanApi.getAssignment().then(r => r.data),
    retry: false,
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  const status = data?.status  // 'PENDING' | 'REJECTED' | 'APPROVED_NOT_ASSIGNED' | 'ASSIGNED'
  const assignment = data?.assignment
  const volunteer = data?.volunteer

  // ── PENDING state ──────────────────────────────────────────────────────
  if (status === 'PENDING') {
    return (
      <div className="max-w-md mx-auto space-y-6">
        <div>
          <h1 className="page-title">My Dashboard</h1>
          <p className="text-sm text-gray-500">Volunteer panel</p>
        </div>
        <div className="card p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
          <h2 className="font-bold text-gray-900 text-lg mb-2">Application Pending</h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            Your volunteer application for <strong>{volunteer?.festName}</strong> is pending approval
            by the Event Manager. You'll be able to access the scanner once approved and assigned.
          </p>
          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 text-xs text-yellow-700">
            Domain applied for: <strong>{volunteer?.domain?.replace(/_/g, ' ')}</strong>
          </div>
        </div>
      </div>
    )
  }

  // ── REJECTED state ─────────────────────────────────────────────────────
  if (status === 'REJECTED') {
    return (
      <div className="max-w-md mx-auto space-y-6">
        <div>
          <h1 className="page-title">My Dashboard</h1>
        </div>
        <div className="card p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="font-bold text-gray-900 text-lg mb-2">Application Rejected</h2>
          <p className="text-gray-500 text-sm">
            Your volunteer application was rejected. Please contact the Event Manager for more information.
          </p>
        </div>
      </div>
    )
  }

  // ── APPROVED but not yet assigned ──────────────────────────────────────
  if (status === 'APPROVED_NOT_ASSIGNED') {
    return (
      <div className="max-w-md mx-auto space-y-6">
        <div>
          <h1 className="page-title">My Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome, {user?.name}</p>
        </div>
        <div className="card p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="font-bold text-gray-900 text-lg mb-2">Application Approved! 🎉</h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            You've been approved for <strong>{volunteer?.festName}</strong>.
            The Event Manager will assign you to a zone and scan type soon.
          </p>
          <div className="mt-4 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-xs text-green-700">
            Domain: <strong>{volunteer?.domain?.replace(/_/g, ' ')}</strong>
          </div>
        </div>
      </div>
    )
  }

  // ── FULLY ASSIGNED — main dashboard ───────────────────────────────────
  return (
    <div className="max-w-md mx-auto space-y-6">
      <div>
        <h1 className="page-title">My Dashboard</h1>
        <p className="text-sm text-gray-500">{volunteer?.festName}</p>
      </div>

      {/* Volunteer info card */}
      <div className="card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-700 font-bold text-lg">{volunteer?.name?.[0] || user?.name?.[0] || 'V'}</span>
          </div>
          <div>
            <p className="font-semibold text-gray-900">{volunteer?.name || user?.name}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="badge bg-blue-100 text-blue-700">Domain: {volunteer?.domain?.replace(/_/g, ' ')}</span>
          <span className="badge bg-green-100 text-green-700">✓ Approved & Assigned</span>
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
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {assignment.zone?.name}
            </p>
            <p className="text-sm text-gray-500 mb-4">Capacity: {assignment.zone?.capacity ?? '—'}</p>

            <div className="flex items-center gap-2 mb-6">
              <span className="text-sm font-medium text-gray-600">Scan Type:</span>
              <span className={`badge border ${SCAN_TYPE_COLORS[assignment.scanType] || 'bg-gray-100 text-gray-700'}`}>
                {assignment.scanType}
              </span>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-4">
              <p className="text-xs text-gray-500 mb-2">Your duty:</p>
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

          <Link to="/volunteer/history" className="card p-4 flex items-center gap-3 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <History className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">Scan History</p>
              <p className="text-xs text-gray-400">View your recent scans</p>
            </div>
          </Link>

          <div className="card p-4 bg-primary-50 border-primary-200">
            <div className="flex items-center gap-2 text-primary-700 text-sm">
              <Clock className="w-4 h-4 flex-shrink-0" />
              <p>Your assignment is active. Open the scanner to begin scanning QR codes when participants arrive.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-8 text-center">
          <AlertCircle className="w-14 h-14 text-yellow-300 mx-auto mb-4" />
          <h2 className="font-semibold text-gray-800 mb-2">Awaiting Zone Assignment</h2>
          <p className="text-gray-500 text-sm">
            You've been approved! The Event Manager will assign you to a zone soon.
          </p>
        </div>
      )}
    </div>
  )
}
