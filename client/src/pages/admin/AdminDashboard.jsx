import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { dashboard, fests as festsApi } from '../../services/api'
import CrowdCard from '../../components/CrowdCard'
import {
  Calendar, Users, UserCheck, ClipboardList, CheckCircle2,
  UtensilsCrossed, Loader2, RefreshCw, TrendingUp, MapPin
} from 'lucide-react'

function StatCard({ label, value, icon: Icon, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary-50 text-primary-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    red: 'bg-red-50 text-red-600',
  }
  return (
    <div className="stat-card">
      <div className={`w-10 h-10 rounded-xl ${colors[color]} flex items-center justify-center mb-2`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  )
}

const STATUS_BADGE = {
  DRAFT: 'bg-gray-100 text-gray-600',
  PUBLISHED: 'bg-blue-100 text-blue-700',
  ONGOING: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-purple-100 text-purple-700',
  CANCELLED: 'bg-red-100 text-red-700',
}

export default function AdminDashboard() {
  const { data: dashData, isLoading: dashLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => dashboard.admin().then(r => r.data),
  })

  const { data: allFests } = useQuery({
    queryKey: ['all-fests'],
    queryFn: () => festsApi.getAll().then(r => r.data.fests),
  })

  const [selectedFestId, setSelectedFestId] = useState(null)

  // Auto-select first fest once loaded
  const festId = selectedFestId ?? allFests?.[0]?.id

  const { data: crowdData, isFetching: crowdFetching } = useQuery({
    queryKey: ['crowd', festId],
    queryFn: () => dashboard.crowd(festId).then(r => r.data),
    refetchInterval: 5000,
    enabled: !!festId,
  })

  if (dashLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  const d = dashData || {}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of all fests and platform activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Total Fests" value={d.totalFests} icon={Calendar} />
        <StatCard label="Participants" value={d.totalParticipants} icon={Users} color="green" />
        <StatCard label="Volunteers" value={d.totalVolunteers} icon={UserCheck} color="primary" />
        <StatCard label="Pending Regs" value={d.pendingRegistrations} icon={ClipboardList} color="yellow" />
        <StatCard label="Approved Regs" value={d.approvedRegistrations} icon={CheckCircle2} color="green" />
        <StatCard label="Food Served" value={d.totalFoodRedemptions} icon={UtensilsCrossed} color="primary" />
      </div>

      {/* Fests summary table */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="section-title">Fests Overview</h2>
          <Link to="/admin/fests/create" className="btn-primary text-xs">+ Create Fest</Link>
        </div>
        <div className="table-container">
          {(!d.festsSummary || d.festsSummary.length === 0) ? (
            <p className="text-gray-400 text-sm text-center py-8">No fests created yet.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Fest Name</th>
                  <th>Participants</th>
                  <th>Volunteers</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {d.festsSummary.map(f => (
                  <tr key={f.festId}>
                    <td className="font-medium">{f.festName}</td>
                    <td>{f.participantCount}</td>
                    <td>{f.volunteerCount}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[f.status] || 'bg-gray-100 text-gray-600'}`}>
                        {f.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <Link to={`/admin/fests/${f.festId}/zones`} className="text-xs text-primary-600 hover:underline flex items-center gap-1">
                          <MapPin className="w-3 h-3" />Zones
                        </Link>
                        <Link to={`/admin/fests/${f.festId}/edit`} className="text-xs text-gray-500 hover:underline">Edit</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Live Crowd Section */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-600" />
            <h2 className="section-title">Live Crowd Monitor</h2>
            <div className="flex items-center gap-1 ml-2">
              <span className="w-2 h-2 bg-green-500 rounded-full live-dot" />
              <span className="text-xs text-green-600 font-medium">Live</span>
            </div>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            {allFests && allFests.length > 0 && (
              <select
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={festId || ''}
                onChange={(e) => setSelectedFestId(parseInt(e.target.value))}
              >
                {allFests.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            )}
            {crowdFetching && <RefreshCw className="w-3 h-3 text-gray-400 animate-spin" />}
          </div>
        </div>
        <div className="p-6">
          {!festId ? (
            <p className="text-gray-400 text-sm text-center py-4">No fests available to monitor.</p>
          ) : !crowdData?.crowd || crowdData.crowd.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No zones assigned to this fest.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {crowdData.crowd.map(z => (
                <CrowdCard
                  key={z.festZoneId}
                  zoneName={z.zoneName}
                  capacity={z.capacity}
                  currentCount={z.currentCount}
                  alertLevel={z.alertLevel}
                  percentage={z.percentage}
                />
              ))}
            </div>
          )}
          <p className="text-xs text-gray-400 mt-4 text-right">
            Refreshes every 5 seconds • Last updated: {crowdData?.updatedAt ? new Date(crowdData.updatedAt).toLocaleTimeString() : '—'}
          </p>
        </div>
      </div>
    </div>
  )
}
