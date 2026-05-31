import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import {
  QrCode, Calendar, Building2, ArrowRight, Users,
  Loader2, AlertCircle, Ticket
} from 'lucide-react'

export default function PublicLandingPage() {
  const [fests, setFests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/fests/public')
      .then(res => setFests(res.data.fests || []))
      .catch(() => setError('Unable to load fests.'))
      .finally(() => setLoading(false))
  }, [])


  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-indigo-50">
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
            <QrCode className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg">CrowdMgmt</span>
        </div>
        <Link to="/login" className="btn-secondary text-sm py-2">
          Sign In
        </Link>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-10 pb-14 text-center">
        <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-5">
          <span className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-pulse" />
          Real-Time Crowd Management
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-4">
          Register for Your <br />
          <span className="text-primary-600">College Fest</span>
        </h1>
        <p className="text-gray-500 text-lg max-w-xl mx-auto">
          Browse available fests, register as a participant or volunteer, and track your QR pass — all in one place.
        </p>
      </section>

      {/* Fests */}
      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
          <Ticket className="w-5 h-5 text-primary-500" />
          Available Fests
        </h2>

        {loading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          </div>
        )}

        {error && (
          <div className="card p-8 text-center">
            <AlertCircle className="w-10 h-10 text-yellow-400 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">Fest list unavailable</p>
            <p className="text-sm text-gray-400 mt-1">{error}</p>
            <p className="text-sm text-gray-500 mt-4">
              Use the <strong>registration link</strong> shared by your college/fest team to register directly.
            </p>
            <Link to="/login" className="btn-primary mt-5 inline-flex">Sign In Instead</Link>
          </div>
        )}

        {!loading && !error && fests.length === 0 && (
          <div className="card p-10 text-center">
            <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">No fests available right now</p>
            <p className="text-gray-400 text-sm mt-1">Check back later or use the registration link shared by your college.</p>
            <Link to="/login" className="btn-secondary mt-5 inline-flex">Sign In</Link>
          </div>
        )}

        {!loading && !error && fests.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {fests.map(fest => (
              <div key={fest.id} className="card overflow-hidden hover:shadow-lg transition-all hover:-translate-y-0.5">
                <div className="h-2 bg-gradient-to-r from-primary-500 to-indigo-400" />
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg leading-tight">{fest.name}</h3>
                      {fest.description && (
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{fest.description}</p>
                      )}
                    </div>
                    <span className={`ml-2 badge text-xs flex-shrink-0 ${fest.status === 'ONGOING' ? 'bg-green-100 text-green-700' : 'bg-primary-100 text-primary-700'}`}>
                      {fest.status === 'ONGOING' ? '🔴 Live' : 'Open'}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm text-gray-500 mb-5">
                    {fest.department && (
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-gray-400" />
                        {fest.department}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {new Date(fest.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {' – '}
                      {new Date(fest.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                    {fest._count && (
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-gray-400" />
                        {fest._count.registrations ?? 0} registered
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Link
                      to={`/register/${fest.slug}`}
                      className="btn-primary flex-1 justify-center text-sm"
                    >
                      Register <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to={`/volunteer/${fest.slug}`}
                      className="btn-secondary text-sm px-3"
                      title="Apply as Volunteer"
                    >
                      Volunteer
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer CTA */}
      <div className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        Already have an account?{' '}
        <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in here</Link>
      </div>
    </div>
  )
}
