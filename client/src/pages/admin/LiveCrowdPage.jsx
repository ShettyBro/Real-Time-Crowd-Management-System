import { useQuery } from '@tanstack/react-query'
import { dashboard } from '../../services/api'
import { useState } from 'react'
import { Loader2, AlertTriangle, Activity, Users, Wifi, WifiOff } from 'lucide-react'

const ALERT_CONFIG = {
  RED:    { bg: 'bg-red-500',    bar: 'bg-red-500',    badge: 'bg-red-100 text-red-700',    icon: '🔴', label: 'CRITICAL' },
  YELLOW: { bg: 'bg-yellow-400', bar: 'bg-yellow-400',  badge: 'bg-yellow-100 text-yellow-700', icon: '🟡', label: 'WARNING' },
  GREEN:  { bg: 'bg-green-500',  bar: 'bg-green-400',   badge: 'bg-green-100 text-green-700',  icon: '🟢', label: 'NORMAL' },
}

export default function LiveCrowdPage() {
  const { data: dashData } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => dashboard.admin().then(r => r.data),
    staleTime: 30000,
  })

  const fests = dashData?.festsSummary || []
  const [selectedFestId, setSelectedFestId] = useState(null)

  // Auto-select first fest
  const festId = selectedFestId ?? fests[0]?.festId ?? null

  const { data: crowdData, isLoading, dataUpdatedAt } = useQuery({
    queryKey: ['live-crowd', festId],
    queryFn: () => dashboard.crowd(festId).then(r => r.data),
    refetchInterval: 10000, // Poll every 10s
    enabled: !!festId,
  })

  const zones = crowdData?.crowd || []
  const totalInside = zones.reduce((s, z) => s + z.currentCount, 0)
  const redZones = zones.filter(z => z.alertLevel === 'RED').length
  const yellowZones = zones.filter(z => z.alertLevel === 'YELLOW').length
  const lastUpdated = crowdData?.updatedAt ? new Date(crowdData.updatedAt).toLocaleTimeString('en-IN') : '—'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Live Crowd Monitor</h1>
          <div className="flex items-center gap-2 mt-1">
            {crowdData ? (
              <>
                <Wifi className="w-3 h-3 text-green-500" />
                <span className="text-xs text-green-600">Live · Updated {lastUpdated} · Auto-refreshes every 10s</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3 h-3 text-gray-400" />
                <span className="text-xs text-gray-400">Connecting...</span>
              </>
            )}
          </div>
        </div>

        {/* Fest selector */}
        {fests.length > 1 && (
          <select
            className="input-field w-auto min-w-40"
            value={festId ?? ''}
            onChange={e => setSelectedFestId(parseInt(e.target.value))}
          >
            {fests.map(f => (
              <option key={f.festId} value={f.festId}>{f.festName}</option>
            ))}
          </select>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Live Inside', value: totalInside, icon: Users, color: 'bg-primary-50 text-primary-600' },
          { label: 'Zones Tracked', value: zones.length, icon: Activity, color: 'bg-blue-50 text-blue-600' },
          { label: 'Critical Zones', value: redZones, icon: AlertTriangle, color: 'bg-red-50 text-red-600' },
          { label: 'Warning Zones', value: yellowZones, icon: AlertTriangle, color: 'bg-yellow-50 text-yellow-600' },
        ].map(s => {
          const Icon = s.icon
          return (
            <div key={s.label} className="stat-card">
              <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-2`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          )
        })}
      </div>

      {/* Zone cards */}
      {!festId ? (
        <div className="card p-10 text-center text-gray-400">
          <p>No fests available. Create a fest first.</p>
        </div>
      ) : isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      ) : zones.length === 0 ? (
        <div className="card p-10 text-center">
          <Activity className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No zones assigned to this fest</p>
          <p className="text-sm text-gray-400 mt-1">Assign zones to this fest from the Fests → Zones page.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {zones.map(zone => {
            const cfg = ALERT_CONFIG[zone.alertLevel] || ALERT_CONFIG.GREEN
            return (
              <div key={zone.festZoneId} className={`card p-5 border-l-4 border-${zone.alertLevel === 'RED' ? 'red' : zone.alertLevel === 'YELLOW' ? 'yellow' : 'green'}-400`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-gray-900 text-base">{zone.zoneName}</p>
                    <span className={`badge text-xs ${cfg.badge}`}>{cfg.icon} {cfg.label}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">{zone.currentCount}</p>
                    <p className="text-xs text-gray-400">/ {zone.capacity}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-100 rounded-full h-2.5 mb-1">
                  <div
                    className={`h-2.5 rounded-full transition-all ${cfg.bar}`}
                    style={{ width: `${Math.min(100, zone.percentage)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Occupancy</span>
                  <span className="font-bold text-gray-700">{zone.percentage}%</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Alert levels guide */}
      <div className="card p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Alert Levels</p>
        <div className="grid grid-cols-3 gap-3 text-xs">
          {[
            { icon: '🟢', label: 'NORMAL', desc: '< 80% capacity', color: 'text-green-700' },
            { icon: '🟡', label: 'WARNING', desc: '80–94% capacity', color: 'text-yellow-700' },
            { icon: '🔴', label: 'CRITICAL', desc: '≥ 95% capacity', color: 'text-red-700' },
          ].map(a => (
            <div key={a.label} className="text-center">
              <p className="text-xl mb-1">{a.icon}</p>
              <p className={`font-bold ${a.color}`}>{a.label}</p>
              <p className="text-gray-400">{a.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
