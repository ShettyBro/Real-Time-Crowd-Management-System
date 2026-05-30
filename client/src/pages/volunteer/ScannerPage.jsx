import { useState, useEffect, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { scan as scanApi } from '../../services/api'
import QRScanner from '../../components/QRScanner'
import { CheckCircle, XCircle, Loader2, MapPin, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const SCAN_TYPE_STYLES = {
  ENTRY: { bg: 'bg-green-600', badge: 'bg-green-100 text-green-700', label: 'ENTRY SCANNER' },
  EXIT: { bg: 'bg-red-600', badge: 'bg-red-100 text-red-700', label: 'EXIT SCANNER' },
  ATTENDANCE: { bg: 'bg-blue-600', badge: 'bg-blue-100 text-blue-700', label: 'ATTENDANCE SCANNER' },
  FOOD: { bg: 'bg-orange-600', badge: 'bg-orange-100 text-orange-700', label: 'FOOD SCANNER' },
}

export default function ScannerPage() {
  const navigate = useNavigate()
  const [scanResult, setScanResult] = useState(null) // { type: 'success'|'error', message, participant }
  const [scanning, setScanning] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  const { data: assignmentData } = useQuery({
    queryKey: ['scan-assignment'],
    queryFn: () => scanApi.getAssignment().then(r => r.data),
  })

  const assignment = assignmentData?.assignment
  const scanType = assignment?.scanType
  const style = SCAN_TYPE_STYLES[scanType] || SCAN_TYPE_STYLES.ATTENDANCE

  const handleScan = useCallback(async (qrData) => {
    if (scanning) return
    setScanning(true)
    setScanResult(null)

    try {
      const res = await scanApi.scan({ qrData })
      setScanResult({
        type: 'success',
        message: res.data.message,
        participant: res.data.participant,
        scanType: res.data.scanType,
      })
    } catch (err) {
      setScanResult({
        type: 'error',
        message: err.response?.data?.message || 'Scan failed. Please try again.',
      })
    } finally {
      setScanning(false)
    }
  }, [scanning])

  // Auto-dismiss result after 3 seconds
  useEffect(() => {
    if (!scanResult) return
    const timer = setTimeout(() => {
      setScanResult(null)
      setResetKey(k => k + 1) // Reset scanner for next scan
    }, 3000)
    return () => clearTimeout(timer)
  }, [scanResult])

  if (!assignment) {
    return (
      <div className="max-w-sm mx-auto text-center py-16 px-4">
        <XCircle className="w-14 h-14 text-red-300 mx-auto mb-4" />
        <h2 className="font-semibold text-gray-800 mb-2">No Assignment Found</h2>
        <p className="text-gray-500 text-sm mb-4">You haven't been assigned to a zone yet.</p>
        <button onClick={() => navigate('/volunteer/dashboard')} className="btn-secondary">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-sm mx-auto space-y-4 pb-8">
      {/* Header */}
      <div className={`${style.bg} -mx-4 -mt-4 px-4 pt-4 pb-6 text-white rounded-b-3xl`}>
        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={() => navigate('/volunteer/dashboard')}
            className="p-1 rounded-lg bg-white/20 hover:bg-white/30"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <p className="font-bold text-sm">{style.label}</p>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 opacity-80" />
          <p className="text-base font-semibold">{assignment.festZone?.zone?.name}</p>
        </div>
        <p className="text-xs text-white/70 mt-1">{assignmentData?.volunteer?.user?.name}</p>
      </div>

      {/* Scanner */}
      <div className="card p-4">
        <QRScanner key={resetKey} onScan={handleScan} />
      </div>

      {/* Result overlay */}
      {scanning && (
        <div className="card p-6 text-center border-2 border-primary-200">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-2" />
          <p className="text-gray-600 font-medium">Processing scan...</p>
        </div>
      )}

      {scanResult && scanResult.type === 'success' && (
        <div className="card p-5 border-2 border-green-400 bg-green-50 animate-pulse-once">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-7 h-7 text-green-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-green-800 text-base">
                {scanResult.participant?.name || 'Participant'}
              </p>
              <p className="text-green-700 text-sm mt-0.5">{scanResult.message}</p>
              <p className="text-green-500 text-xs mt-2">✓ Auto-dismissing in 3s...</p>
            </div>
          </div>
        </div>
      )}

      {scanResult && scanResult.type === 'error' && (
        <div className="card p-5 border-2 border-red-400 bg-red-50">
          <div className="flex items-start gap-3">
            <XCircle className="w-7 h-7 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-red-800">Scan Failed</p>
              <p className="text-red-700 text-sm mt-0.5">{scanResult.message}</p>
              <p className="text-red-400 text-xs mt-2">Auto-dismissing in 3s...</p>
            </div>
          </div>
        </div>
      )}

      {/* Scan type guidance */}
      <div className="card p-4 bg-gray-50">
        <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Instructions</p>
        <p className="text-sm text-gray-600">
          {scanType === 'ENTRY' && 'Scan participant QR codes as they enter the zone.'}
          {scanType === 'EXIT' && 'Scan participant QR codes as they exit the zone.'}
          {scanType === 'ATTENDANCE' && 'Scan participant QR codes to mark sub-event attendance.'}
          {scanType === 'FOOD' && 'Scan participant QR codes to redeem their food package for the current meal session.'}
        </p>
      </div>
    </div>
  )
}
