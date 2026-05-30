import { useQuery } from '@tanstack/react-query'
import { dashboard } from '../../services/api'
import { Loader2, Coffee, UtensilsCrossed, Flame } from 'lucide-react'

export default function FMDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['fm-dashboard'],
    queryFn: () => dashboard.foodManager().then(r => r.data),
    refetchInterval: 30000,
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  const d = data || {}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">{d.festName || 'Food Manager Dashboard'}</h1>
        <p className="text-sm text-gray-500">Food & meal management overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="stat-card">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-2">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{d.totalRedemptionsToday ?? 0}</p>
          <p className="text-sm text-gray-500">Total Redemptions Today</p>
        </div>
        <div className="stat-card">
          <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mb-2">
            <Flame className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {d.activeMealSession?.name || 'None'}
          </p>
          <p className="text-sm text-gray-500">Active Meal Session</p>
          {d.activeMealSession && (
            <p className="text-xs text-primary-600 mt-1">
              {d.activeMealSession.startTime} – {d.activeMealSession.endTime}
            </p>
          )}
        </div>
      </div>

      {/* Session redemptions */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="section-title">Today's Meal Sessions</h2>
        </div>
        {!d.redemptionsBySession || d.redemptionsBySession.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-8">No meal sessions scheduled today.</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {d.redemptionsBySession.map(session => (
              <div key={session.sessionId} className="px-6 py-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                  <Coffee className="w-4 h-4 text-primary-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{session.sessionName}</p>
                  <p className="text-xs text-gray-400">{session.startTime} – {session.endTime}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-gray-900">{session.count}</p>
                  <p className="text-xs text-gray-400">served</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stall activity */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="section-title">Stall Activity Today</h2>
        </div>
        {!d.stallActivity || d.stallActivity.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-8">No stalls configured.</p>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Stall Name</th>
                  <th>Redemptions Today</th>
                </tr>
              </thead>
              <tbody>
                {d.stallActivity.map(stall => (
                  <tr key={stall.stallId}>
                    <td className="font-medium">{stall.stallName}</td>
                    <td className="font-semibold text-orange-600">{stall.redemptionCount}</td>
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
