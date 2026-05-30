import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { dashboard, fests as festsApi } from '../../services/api'
import CrowdCard from '../../components/CrowdCard'
import { Loader2, Calendar, Users, UserCheck, ClipboardList, RefreshCw, TrendingUp } from 'lucide-react'

function StatCard({ label, value, icon: Icon, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary-50 text-primary-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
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

export default function EMDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['em-dashboard'],
    queryFn: () => dashboard.eventManager().then(r => r.data),
  })

  const { data: crowdData, isFetching: crowdFetching } = useQuery({
    queryKey: ['crowd', data?.festId],
    queryFn: () => dashboard.crowd(data.festId).then(r => r.data),
    refetchInterval: 5000,
    enabled: !!data?.festId,
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">{data?.festName || 'Event Manager Dashboard'}</h1>
        <p className="text-sm text-gray-500">Event management overview</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Sub-Events" value={data?.totalSubEvents} icon={Calendar} />
        <StatCard label="Volunteers" value={data?.totalVolunteers} icon={UserCheck} color="green" />
        <StatCard label="Pending Volunteers" value={data?.pendingVolunteers} icon={Users} color="yellow" />
        <StatCard label="Registrations" value={data?.totalRegistrations} icon={ClipboardList} />
      </div>

      {/* Sub-events summary */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="section-title">Sub-Events Overview</h2>
        </div>
        <div className="table-container">
          {!data?.subEventsSummary || data.subEventsSummary.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-8">No sub-events yet. Create your first sub-event!</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Venue</th>
                  <th>Registrations</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.subEventsSummary.map(se => (
                  <tr key={se.id}>
                    <td className="font-medium">{se.title}</td>
                    <td className="text-gray-500 text-xs">{new Date(se.date).toLocaleDateString('en-IN')}</td>
                    <td className="text-gray-500">{se.venue || '—'}</td>
                    <td>{se.registrationCount}</td>
                    <td>
                      <span className={`badge ${se.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {se.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Live crowd */}
      {data?.festId && (
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-600" />
            <h2 className="section-title">Live Crowd — {data?.festName}</h2>
            <span className="w-2 h-2 bg-green-500 rounded-full live-dot ml-1" />
            <span className="text-xs text-green-600">Live</span>
            {crowdFetching && <RefreshCw className="w-3 h-3 text-gray-400 animate-spin ml-auto" />}
          </div>
          <div className="p-6">
            {!crowdData?.crowd || crowdData.crowd.length === 0 ? (
              <p className="text-gray-400 text-sm text-center">No zones assigned to this fest.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {crowdData.crowd.map(z => <CrowdCard key={z.festZoneId} {...z} />)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
