import { Users, AlertTriangle, TrendingUp } from 'lucide-react'

const alertColors = {
  GREEN: {
    border: 'border-green-400',
    bar: 'bg-green-500',
    badge: 'bg-green-100 text-green-700',
    icon: 'text-green-500',
  },
  YELLOW: {
    border: 'border-yellow-400',
    bar: 'bg-yellow-500',
    badge: 'bg-yellow-100 text-yellow-700',
    icon: 'text-yellow-500',
  },
  RED: {
    border: 'border-red-500',
    bar: 'bg-red-500',
    badge: 'bg-red-100 text-red-700',
    icon: 'text-red-500',
  },
}

export default function CrowdCard({ zoneName, capacity, currentCount, alertLevel, percentage }) {
  const colors = alertColors[alertLevel] || alertColors.GREEN
  const pct = percentage ?? (capacity > 0 ? Math.min(100, Math.round((currentCount / capacity) * 100)) : 0)

  const alertText =
    pct >= 100 ? 'Zone Full' :
    pct >= 95 ? 'Critical — 95%+ Capacity' :
    pct >= 80 ? `${pct}% Capacity` :
    `${pct}% Capacity`

  return (
    <div className={`card border-l-4 ${colors.border} p-4 flex flex-col gap-3`}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <Users className={`w-4 h-4 ${colors.icon}`} />
          <h3 className="font-semibold text-gray-800 text-sm">{zoneName}</h3>
        </div>
        <span className={`badge ${colors.badge}`}>{alertLevel}</span>
      </div>

      {/* Count */}
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-gray-900">{currentCount}</span>
        <span className="text-sm text-gray-400">/ {capacity}</span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${colors.bar}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>

      {/* Alert text */}
      <p className={`text-xs font-medium ${colors.icon}`}>{alertText}</p>
    </div>
  )
}
