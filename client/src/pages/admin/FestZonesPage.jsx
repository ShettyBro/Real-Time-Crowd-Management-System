import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { fests as festsApi, zones as zonesApi, dashboard } from '../../services/api'
import CrowdCard from '../../components/CrowdCard'
import { Loader2, ArrowLeft, Plus, Trash2, RefreshCw, AlertCircle } from 'lucide-react'

export default function FestZonesPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [zoneId, setZoneId] = useState('')
  const [isShared, setIsShared] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const [assignError, setAssignError] = useState('')

  const { data: allZones } = useQuery({
    queryKey: ['zones'],
    queryFn: () => zonesApi.getAll().then(r => r.data.zones),
  })

  const { data: festZonesData, isLoading, refetch } = useQuery({
    queryKey: ['fest-zones', id],
    queryFn: () => festsApi.getZones(id).then(r => r.data.festZones),
  })

  const { data: crowdData, isFetching: crowdFetching } = useQuery({
    queryKey: ['crowd', parseInt(id)],
    queryFn: () => dashboard.crowd(id).then(r => r.data),
    refetchInterval: 5000,
    enabled: !!id,
  })

  const { data: allFests } = useQuery({
    queryKey: ['fests'],
    queryFn: () => festsApi.getAll().then(r => r.data.fests),
  })
  const currentFest = allFests?.find(f => f.id === parseInt(id))

  // Zones already assigned to this fest
  const assignedZoneIds = new Set(festZonesData?.map(fz => fz.zoneId) || [])
  const availableZones = allZones?.filter(z => !assignedZoneIds.has(z.id) && z.status === 'ACTIVE') || []

  const handleAssign = async () => {
    if (!zoneId) return
    setAssigning(true)
    setAssignError('')
    try {
      await festsApi.assignZone(id, { zoneId: parseInt(zoneId), isShared })
      qc.invalidateQueries({ queryKey: ['fest-zones', id] })
      qc.invalidateQueries({ queryKey: ['crowd', parseInt(id)] })
      setZoneId('')
      setIsShared(false)
    } catch (err) {
      setAssignError(err.response?.data?.message || 'Failed to assign zone')
    } finally {
      setAssigning(false)
    }
  }

  const handleRemove = async (zId) => {
    try {
      await festsApi.removeZone(id, zId)
      qc.invalidateQueries({ queryKey: ['fest-zones', id] })
      qc.invalidateQueries({ queryKey: ['crowd', parseInt(id)] })
    } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/fests')} className="p-1.5 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-4 h-4 text-gray-500" />
        </button>
        <div>
          <h1 className="page-title">Zone Management — {currentFest?.name || 'Fest'}</h1>
          <p className="text-sm text-gray-500">Assign campus zones to this fest</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assigned zones */}
        <div className="lg:col-span-2 card">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="section-title">Assigned Zones ({festZonesData?.length || 0})</h2>
            <button onClick={() => refetch()} className="p-1.5 hover:bg-gray-100 rounded-lg">
              <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
            </button>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
            </div>
          ) : !festZonesData || festZonesData.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-8">No zones assigned yet.</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Zone Name</th>
                    <th>Capacity</th>
                    <th>Shared</th>
                    <th>Current Crowd</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {festZonesData.map(fz => {
                    const crowd = crowdData?.crowd?.find(c => c.festZoneId === fz.id)
                    return (
                      <tr key={fz.id}>
                        <td className="font-medium">{fz.zone?.name}</td>
                        <td>{fz.zone?.capacity}</td>
                        <td>
                          <span className={`badge ${fz.isShared ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'}`}>
                            {fz.isShared ? 'Shared' : 'Exclusive'}
                          </span>
                        </td>
                        <td>
                          {crowd ? (
                            <span className={`font-semibold ${
                              crowd.alertLevel === 'RED' ? 'text-red-600' :
                              crowd.alertLevel === 'YELLOW' ? 'text-yellow-600' :
                              'text-green-600'
                            }`}>
                              {crowd.currentCount} / {crowd.capacity}
                            </span>
                          ) : '—'}
                        </td>
                        <td>
                          <button onClick={() => handleRemove(fz.zoneId)} className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Assign zone panel */}
        <div className="card p-5 h-fit">
          <h2 className="section-title mb-4">Assign Zone</h2>
          {assignError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3 text-xs text-red-700">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              {assignError}
            </div>
          )}
          <div className="space-y-3">
            <div>
              <label className="label">Campus Zone</label>
              <select className="input-field" value={zoneId} onChange={e => setZoneId(e.target.value)}>
                <option value="">Select a zone</option>
                {availableZones.map(z => (
                  <option key={z.id} value={z.id}>{z.name} (cap: {z.capacity})</option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded text-primary-600" checked={isShared} onChange={e => setIsShared(e.target.checked)} />
              <span className="text-sm text-gray-700">Shared zone (Food Court etc.)</span>
            </label>
            <button
              onClick={handleAssign}
              disabled={assigning || !zoneId}
              className="btn-primary w-full justify-center"
            >
              {assigning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Assign Zone
            </button>
          </div>
        </div>
      </div>

      {/* Live crowd cards */}
      {crowdData?.crowd && crowdData.crowd.length > 0 && (
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <h2 className="section-title">Live Crowd</h2>
            <span className="w-2 h-2 bg-green-500 rounded-full live-dot" />
            <span className="text-xs text-green-600">Live</span>
            {crowdFetching && <RefreshCw className="w-3 h-3 text-gray-400 animate-spin ml-auto" />}
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {crowdData.crowd.map(z => (
              <CrowdCard key={z.festZoneId} {...z} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
