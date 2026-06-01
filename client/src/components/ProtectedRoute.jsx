import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth()

  // Wait for session restore to finish before making redirect decisions
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary-600" />
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    // Volunteers go to the volunteer login page, everyone else to main login
    // We can't know the role if not authenticated, so check the allowedRoles hint
    const targetLogin =
      allowedRoles?.length === 1 && allowedRoles[0] === 'VOLUNTEER'
        ? '/volunteer-login'
        : '/login'
    return <Navigate to={targetLogin} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8 max-w-sm">
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-500">You don't have permission to view this page.</p>
          <p className="text-sm text-gray-400 mt-1">
            Your role: <strong>{user.role?.replace(/_/g, ' ')}</strong>
          </p>
          <a
            href={
              user.role === 'VOLUNTEER' ? '/volunteer/dashboard' :
              user.role === 'PARTICIPANT' ? '/participant/dashboard' :
              user.role === 'ADMIN' ? '/admin/dashboard' : '/login'
            }
            className="mt-4 inline-block btn-primary text-sm"
          >
            Go to my dashboard →
          </a>
        </div>
      </div>
    )
  }

  return <Outlet />
}
