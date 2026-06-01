import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { food, dashboard } from '../../services/api'
import { Loader2, Utensils, Search, X } from 'lucide-react'

const MEAL_COLORS = {
  Breakfast: 'bg-yellow-100 text-yellow-700',
  Lunch:     'bg-orange-100 text-orange-700',
  Dinner:    'bg-indigo-100 text-indigo-700',
  Snacks:    'bg-green-100 text-green-700',
}

function mealBadge(name) {
  for (const [key, cls] of Object.entries(MEAL_COLORS)) {
    if (name?.toLowerCase().includes(key.toLowerCase())) return cls
  }
  return 'bg-gray-100 text-gray-600'
}

function fmt(ts) {
  return new Date(ts).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

export default function FoodRedemptionsPage() {
  const [search, setSearch] = useState('')

  const { data: dashData } = useQuery({
    queryKey: ['fm-dashboard'],
    queryFn: () => dashboard.foodManager().then(r => r.data),
    staleTime: 30000,
  })
  const festId = dashData?.festId

  const { data: redemptions, isLoading } = useQuery({
    queryKey: ['food-redemptions', festId],
    queryFn: () => food.getRedemptions(festId).then(r => r.data.redemptions),
    enabled: !!festId,
    refetchInterval: 30000,
  })

  const filtered = (redemptions || []).filter(r => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      r.registration?.participant?.name?.toLowerCase().includes(q) ||
      r.registration?.participant?.email?.toLowerCase().includes(q) ||
      r.mealSession?.name?.toLowerCase().includes(q) ||
      r.foodStall?.name?.toLowerCase().includes(q)
    )
  })

  if (!festId || isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Food Redemptions</h1>
          <p className="text-sm text-gray-500">{dashData?.festName} · {redemptions?.length ?? 0} total redemptions</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          className="input-field pl-9 pr-9"
          placeholder="Search by participant name, email, meal or stall…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-gray-100 rounded">
            <X className="w-3.5 h-3.5 text-gray-400" />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-container">
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <Utensils className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">
                {search ? 'No redemptions match your search.' : 'No redemptions yet.'}
              </p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Participant</th>
                  <th>Meal Session</th>
                  <th>Stall</th>
                  <th>Redeemed At</th>
                  <th>Scanned By</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-gray-400 text-xs">{i + 1}</td>
                    <td>
                      <p className="font-medium text-sm">{r.registration?.participant?.name}</p>
                      <p className="text-xs text-gray-400">{r.registration?.participant?.email}</p>
                    </td>
                    <td>
                      <span className={`badge text-xs ${mealBadge(r.mealSession?.name)}`}>
                        {r.mealSession?.name || '—'}
                      </span>
                    </td>
                    <td className="text-gray-600 text-sm">{r.foodStall?.name || '—'}</td>
                    <td className="text-gray-400 text-xs">{fmt(r.redeemedAt)}</td>
                    <td className="text-gray-500 text-xs">{r.redeemedBy?.name || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
