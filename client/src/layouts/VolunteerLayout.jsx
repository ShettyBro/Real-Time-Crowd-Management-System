import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { scan as scanApi } from '../services/api'
import { LogOut, QrCode, MapPin, History, LayoutDashboard } from 'lucide-react'

export default function VolunteerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // BUG-05 fix: Fetch assignment fresh with React Query — not stale localStorage
  const { data } = useQuery({
    queryKey: ['scan-assignment'],
    queryFn: () => scanApi.getAssignment().then(r => r.data),
    retry: false,
    staleTime: 60000, // 1 min cache — avoid hammering on every render
  })

  const assignment = data?.assignment
  const volunteerName = data?.volunteer?.name || user?.name

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-10 shadow-sm">
        <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <QrCode className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">{volunteerName}</p>
          {assignment?.zone ? (
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-primary-600" />
              <span className="text-xs text-primary-600 font-medium">
                {assignment.zone.name} — {assignment.scanType}
              </span>
            </div>
          ) : (
            <p className="text-xs text-gray-400">
              {data?.status === 'PENDING' ? 'Pending Approval' : 'Volunteer — Awaiting Assignment'}
            </p>
          )}
        </div>

        {/* Nav */}
        <button
          onClick={() => navigate('/volunteer/dashboard')}
          className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          title="Dashboard"
        >
          <LayoutDashboard className="w-4 h-4" />
        </button>
        <button
          onClick={() => navigate('/volunteer/history')}
          className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          title="Scan History"
        >
          <History className="w-4 h-4" />
        </button>
        {assignment && (
          <button
            onClick={() => navigate('/volunteer/scanner')}
            className="btn-primary text-xs px-3 py-1.5"
          >
            Scanner
          </button>
        )}
        <button
          onClick={logout}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      <main className="flex-1 p-4">
        <Outlet />
      </main>
    </div>
  )
}
