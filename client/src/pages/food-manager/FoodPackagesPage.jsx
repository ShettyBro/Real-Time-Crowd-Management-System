import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { food as foodApi, dashboard } from '../../services/api'
import {
  Loader2, Plus, Trash2, AlertCircle, Package,
  IndianRupee, CheckCircle2, Users, X
} from 'lucide-react'

// ── Create Package Modal ──────────────────────────────────────────────────────
function CreatePackageModal({ festId, onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', price: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) { setError('Package name is required'); return }
    if (!form.price || isNaN(parseFloat(form.price)) || parseFloat(form.price) < 0) {
      setError('Valid price is required')
      return
    }
    setLoading(true)
    try {
      await foodApi.createPackage({
        festId,
        name: form.name.trim(),
        price: parseFloat(form.price),
        description: form.description.trim() || undefined,
      })
      onSuccess()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create package')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-gray-900">Add Food Package</h3>
            <p className="text-xs text-gray-400 mt-0.5">Participants will see this during registration</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Package Name <span className="text-red-500">*</span></label>
            <input
              className="input-field"
              placeholder='e.g. Full Day Meals, Lunch Only'
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required
              autoFocus
            />
          </div>

          <div>
            <label className="label">Price (₹) <span className="text-red-500">*</span></label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">₹</span>
              <input
                className="input-field pl-8"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 150"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Description <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea
              className="input-field"
              rows={2}
              placeholder="e.g. Includes breakfast, lunch and dinner"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
            <p className="text-xs text-gray-400 mt-1">Shown to participants during registration to help them choose.</p>
          </div>

          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {loading ? 'Creating...' : 'Create Package'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function FoodPackagesPage() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const { data: dashData } = useQuery({
    queryKey: ['fm-dashboard'],
    queryFn: () => dashboard.foodManager().then(r => r.data),
  })
  const festId = dashData?.festId
  const festName = dashData?.festName

  const { data: packagesData, isLoading } = useQuery({
    queryKey: ['food-packages', festId],
    queryFn: () => foodApi.getPackages(festId).then(r => r.data.foodPackages || r.data.packages || []),
    enabled: !!festId,
  })

  const handleDelete = async (pkg) => {
    if (!window.confirm(`Delete "${pkg.name}"? This cannot be undone.`)) return
    setDeletingId(pkg.id)
    setDeleteError('')
    try {
      await foodApi.deletePackage(pkg.id)
      qc.invalidateQueries({ queryKey: ['food-packages', festId] })
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Failed to delete package')
    } finally {
      setDeletingId(null)
    }
  }

  if (!festId || isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  const packages = packagesData || []

  return (
    <div className="space-y-6">
      {showModal && (
        <CreatePackageModal
          festId={festId}
          onClose={() => setShowModal(false)}
          onSuccess={() => qc.invalidateQueries({ queryKey: ['food-packages', festId] })}
        />
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Food Packages</h1>
          <p className="text-sm text-gray-500 mt-0.5">{festName} — packages visible to participants during registration</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />Add Package
        </button>
      </div>

      {/* Delete error */}
      {deleteError && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />{deleteError}
        </div>
      )}

      {/* Info banner */}
      <div className="bg-primary-50 border border-primary-200 rounded-xl px-5 py-4 flex items-start gap-3">
        <Package className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-primary-800">
          <p className="font-semibold">How food packages work</p>
          <p className="text-primary-600 mt-0.5">
            Packages you create here appear on the <strong>registration form</strong> for participants to optionally select.
            Each package adds its price to the participant's total payment.
          </p>
        </div>
      </div>

      {/* Package cards */}
      {packages.length === 0 ? (
        <div className="card p-12 text-center">
          <Package className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <p className="font-semibold text-gray-500">No food packages yet</p>
          <p className="text-sm text-gray-400 mt-1 mb-5">
            Create packages like "Full Day Meals", "Lunch Only", etc. for participants to choose during registration.
          </p>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" />Create First Package
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {packages.map(pkg => (
            <div key={pkg.id} className="card overflow-hidden hover:shadow-md transition-shadow">
              {/* Accent bar */}
              <div className="h-1.5 bg-gradient-to-r from-orange-400 to-amber-400" />
              <div className="p-5">
                {/* Package header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Package className="w-4 h-4 text-orange-600" />
                      </div>
                      <h3 className="font-bold text-gray-900 leading-tight">{pkg.name}</h3>
                    </div>
                    {pkg.description && (
                      <p className="text-sm text-gray-500 mt-2 leading-relaxed">{pkg.description}</p>
                    )}
                  </div>
                </div>

                {/* Price */}
                <div className="flex items-center gap-1.5 mb-4">
                  <IndianRupee className="w-4 h-4 text-primary-600" />
                  <span className="text-2xl font-bold text-primary-700">{parseFloat(pkg.price)}</span>
                  <span className="text-sm text-gray-400">per person</span>
                </div>

                {/* Stats row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Users className="w-3.5 h-3.5" />
                    <span>{pkg._count?.registrations ?? 0} selected</span>
                  </div>

                  {pkg._count?.registrations > 0 ? (
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">
                      In use — cannot delete
                    </span>
                  ) : (
                    <button
                      onClick={() => handleDelete(pkg)}
                      disabled={deletingId === pkg.id}
                      className="flex items-center gap-1.5 text-xs text-red-600 hover:bg-red-50 px-2 py-1.5 rounded-lg transition-colors"
                    >
                      {deletingId === pkg.id
                        ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        : <Trash2 className="w-3.5 h-3.5" />
                      }
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview note */}
      {packages.length > 0 && (
        <div className="card p-4 border-dashed border-green-300 bg-green-50">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
            <p className="text-sm text-green-700">
              <strong>{packages.length} package{packages.length > 1 ? 's' : ''}</strong> visible to participants on the registration form for {festName}.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
