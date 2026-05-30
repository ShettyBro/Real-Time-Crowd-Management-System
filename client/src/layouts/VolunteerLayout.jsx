import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, QrCode, MapPin } from 'lucide-react'

export default function VolunteerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // Get cached volunteer data
  const volunteerRaw = localStorage.getItem('volunteer')
  const volunteer = volunteerRaw ? JSON.parse(volunteerRaw) : null

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
          <QrCode className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">{user?.name}</p>
          {volunteer?.assignment?.zone ? (
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-primary-600" />
              <span className="text-xs text-primary-600 font-medium">
                {volunteer.assignment.zone.name} — {volunteer.assignment.scanType}
              </span>
            </div>
          ) : (
            <p className="text-xs text-gray-400">Volunteer — Awaiting Assignment</p>
          )}
        </div>

        {/* Nav */}
        <button
          onClick={() => navigate('/volunteer/dashboard')}
          className="text-sm text-gray-600 hover:text-gray-900 font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100"
        >
          Home
        </button>
        <button
          onClick={() => navigate('/volunteer/scanner')}
          className="btn-primary text-xs px-3 py-1.5"
        >
          Scanner
        </button>
        <button
          onClick={logout}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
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
