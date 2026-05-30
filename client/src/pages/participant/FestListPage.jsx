import { useQuery } from '@tanstack/react-query'
import { fests as festsApi, registrations as registrationsApi } from '../../services/api'
import { Link } from 'react-router-dom'
import { Loader2, Calendar, Building2, ArrowRight, CheckCircle2 } from 'lucide-react'

export default function FestListPage() {
  const { data: festsData, isLoading: festsLoading } = useQuery({
    queryKey: ['public-fests'],
    queryFn: async () => {
      // We'll use the admin endpoint — participants can only see published
      // We'll filter client-side for PUBLISHED
      const res = await festsApi.getAll()
      return res.data.fests?.filter(f => f.status === 'PUBLISHED' || f.status === 'ONGOING') || []
    },
  })

  const { data: myRegs } = useQuery({
    queryKey: ['my-registrations'],
    queryFn: () => registrationsApi.getMy().then(r => r.data.registrations),
  })

  const registeredFestIds = new Set(myRegs?.map(r => r.festId) || [])

  if (festsLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Available Fests</h1>
        <p className="text-sm text-gray-500">Browse and register for college fests</p>
      </div>

      {!festsData || festsData.length === 0 ? (
        <div className="card p-10 text-center">
          <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No published fests available at the moment.</p>
          <p className="text-gray-400 text-sm mt-1">Check back later for upcoming fests!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {festsData.map(fest => {
            const isRegistered = registeredFestIds.has(fest.id)
            return (
              <div key={fest.id} className="card overflow-hidden hover:shadow-lg transition-shadow">
                {/* Color accent bar */}
                <div className="h-2 bg-gradient-to-r from-primary-600 to-indigo-400" />

                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h2 className="font-bold text-gray-900 text-lg">{fest.name}</h2>
                      {fest.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{fest.description}</p>}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    {fest.department && (
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-gray-400" />
                        {fest.department}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {new Date(fest.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {' '}–{' '}
                      {new Date(fest.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                    <div className="text-gray-500">
                      {fest._count?.subEvents ?? 0} sub-events
                    </div>
                  </div>

                  {isRegistered ? (
                    <div className="flex items-center gap-2 text-green-600 font-medium text-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      Already Registered
                    </div>
                  ) : (
                    <Link
                      to={`/participant/register/${fest.slug}`}
                      className="btn-primary w-full justify-center"
                    >
                      Register <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
