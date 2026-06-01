import { useQuery } from '@tanstack/react-query'
import { volunteers as volunteersApi } from '../../services/api'
import { Loader2, CheckCircle, XCircle, Utensils, LogIn, LogOut, ClipboardList } from 'lucide-react'

const SCAN_TYPE_CONFIG = {
  ENTRY:      { Icon: LogIn,        color: 'text-green-600',  bg: 'bg-green-50',  badge: 'bg-green-100 text-green-700',  label: 'Entry' },
  EXIT:       { Icon: LogOut,       color: 'text-red-600',    bg: 'bg-red-50',    badge: 'bg-red-100 text-red-700',    label: 'Exit' },
  ATTENDANCE: { Icon: ClipboardList, color: 'text-blue-600',  bg: 'bg-blue-50',   badge: 'bg-blue-100 text-blue-700',  label: 'Attendance' },
  FOOD:       { Icon: Utensils,     color: 'text-orange-600', bg: 'bg-orange-50', badge: 'bg-orange-100 text-orange-700', label: 'Food' },
}

function fmt(ts) {
  const d = new Date(ts)
  return d.toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

export default function VolunteerHistoryPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['volunteer-scan-history'],
    queryFn: () => volunteersApi.getScanHistory().then(r => r.data.scanHistory),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  if (isError) return (
    <div className="card p-8 text-center max-w-md mx-auto">
      <XCircle className="w-12 h-12 text-red-300 mx-auto mb-3" />
      <p className="text-gray-500 text-sm">Failed to load scan history.</p>
    </div>
  )

  const logs = data || []

  return (
    <div className="max-w-lg mx-auto space-y-6 pb-8">
      <div>
        <h1 className="page-title">Scan History</h1>
        <p className="text-sm text-gray-500">Your last {logs.length} scans</p>
      </div>

      {logs.length === 0 ? (
        <div className="card p-10 text-center">
          <ClipboardList className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="font-medium text-gray-500">No scans yet</p>
          <p className="text-sm text-gray-400 mt-1">Your scan activity will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => {
            const cfg = SCAN_TYPE_CONFIG[log.scanType] || SCAN_TYPE_CONFIG.ATTENDANCE
            const Icon = cfg.Icon
            return (
              <div key={log.id} className="card p-4 flex items-start gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                  <Icon className={`w-4 h-4 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900 text-sm truncate">
                      {log.participant?.name || 'Unknown Participant'}
                    </p>
                    <span className={`badge text-xs ${cfg.badge}`}>{cfg.label}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{log.participant?.email}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {log.zone && (
                      <span className="text-xs text-gray-400">📍 {log.zone}</span>
                    )}
                    {log.fest && (
                      <span className="text-xs text-gray-400">🎪 {log.fest}</span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-400 flex-shrink-0 text-right leading-tight">
                  {fmt(log.timestamp)}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
