import { useState, useEffect, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { scan as scanApi } from '../../services/api'
import QRScanner from '../../components/QRScanner'
import {
  CheckCircle2, XCircle, AlertTriangle, Loader2,
  MapPin, ArrowLeft, User, Clock, Zap, X,
  LogIn, LogOut, CheckSquare, Utensils, Award,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

// ─── Per scan-type config ────────────────────────────────────────────────────
const SCAN_CONFIG = {
  ENTRY: {
    gradient: 'from-emerald-600 to-green-500',
    accentBg: 'bg-emerald-600',
    light: 'bg-emerald-50 border-emerald-300',
    label: 'ENTRY SCANNER',
    icon: LogIn,
    instruction: 'Point the camera at a participant QR pass to record their entry.',
  },
  EXIT: {
    gradient: 'from-rose-600 to-red-500',
    accentBg: 'bg-rose-600',
    light: 'bg-rose-50 border-rose-300',
    label: 'EXIT SCANNER',
    icon: LogOut,
    instruction: 'Point the camera at a participant QR pass to record their exit.',
  },
  ATTENDANCE: {
    gradient: 'from-blue-600 to-indigo-500',
    accentBg: 'bg-blue-600',
    light: 'bg-blue-50 border-blue-300',
    label: 'ATTENDANCE SCANNER',
    icon: CheckSquare,
    instruction: 'Scan participant QR to mark their sub-event attendance.',
  },
  FOOD: {
    gradient: 'from-orange-500 to-amber-400',
    accentBg: 'bg-orange-500',
    light: 'bg-orange-50 border-orange-300',
    label: 'FOOD SCANNER',
    icon: Utensils,
    instruction: 'Scan participant QR to redeem their food package for the current meal session.',
  },
}

// ─── Result popup type config ─────────────────────────────────────────────────
const RESULT_CONFIG = {
  success: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-400',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    titleColor: 'text-emerald-800',
    textColor: 'text-emerald-700',
    subColor: 'text-emerald-500',
    Icon: CheckCircle2,
    label: 'Scan Successful',
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-amber-400',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    titleColor: 'text-amber-800',
    textColor: 'text-amber-700',
    subColor: 'text-amber-500',
    Icon: AlertTriangle,
    label: 'Already Scanned',
  },
  error: {
    bg: 'bg-red-50',
    border: 'border-red-400',
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    titleColor: 'text-red-800',
    textColor: 'text-red-700',
    subColor: 'text-red-400',
    Icon: XCircle,
    label: 'Scan Failed',
  },
}

// ─── Result Popup ─────────────────────────────────────────────────────────────
function ResultPopup({ result, onClose }) {
  const cfg = RESULT_CONFIG[result.type]
  const { Icon } = cfg

  // Auto-dismiss after 5s (success) or keep open (warning/error)
  useEffect(() => {
    if (result.type !== 'success') return
    const t = setTimeout(onClose, 5000)
    return () => clearTimeout(t)
  }, [result, onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center px-3 pb-6 sm:pb-0 bg-black/30 backdrop-blur-sm">
      <div
        className={`w-full max-w-sm rounded-3xl border-2 ${cfg.border} ${cfg.bg} shadow-2xl overflow-hidden animate-slide-up`}
        style={{ animation: 'slideUp 0.25s cubic-bezier(0.34,1.56,0.64,1)' }}
      >
        {/* Header bar */}
        <div className={`flex items-center justify-between px-5 py-3 ${cfg.iconBg}`}>
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${cfg.iconColor}`} />
            <span className={`text-sm font-bold ${cfg.titleColor}`}>{cfg.label}</span>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-full ${cfg.iconBg} hover:bg-black/10 transition-colors`}
            aria-label="Close"
          >
            <X className={`w-4 h-4 ${cfg.iconColor}`} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4">
          {/* Participant info if available */}
          {result.participantName && (
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${cfg.iconBg} flex-shrink-0`}>
                <User className={`w-5 h-5 ${cfg.iconColor}`} />
              </div>
              <div>
                <p className={`font-bold text-base ${cfg.titleColor}`}>{result.participantName}</p>
                {result.zoneName && (
                  <p className={`text-xs flex items-center gap-1 ${cfg.subColor}`}>
                    <MapPin className="w-3 h-3" />
                    {result.zoneName}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Main message */}
          <p className={`font-semibold text-sm ${cfg.textColor}`}>{result.message}</p>

          {/* Detail text for warnings/errors */}
          {result.detail && (
            <p className={`text-xs mt-1.5 leading-relaxed ${cfg.subColor}`}>{result.detail}</p>
          )}

          {/* Meal info for food scan */}
          {result.mealName && (
            <div className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 ${cfg.iconBg}`}>
              <Utensils className={`w-4 h-4 ${cfg.iconColor}`} />
              <span className={`text-sm font-medium ${cfg.textColor}`}>{result.mealName}</span>
            </div>
          )}

          {/* Certificate badge for attendance */}
          {result.certificatesGenerated > 0 && (
            <div className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 ${cfg.iconBg}`}>
              <Award className={`w-4 h-4 ${cfg.iconColor}`} />
              <span className={`text-xs font-medium ${cfg.textColor}`}>
                {result.certificatesGenerated} certificate{result.certificatesGenerated > 1 ? 's' : ''} generated
              </span>
            </div>
          )}

          {/* Timestamp + auto-dismiss note */}
          <div className="flex items-center justify-between mt-4">
            {result.timestamp && (
              <span className={`text-xs flex items-center gap-1 ${cfg.subColor}`}>
                <Clock className="w-3 h-3" />
                {new Date(result.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
            {result.type === 'success' && (
              <span className={`text-xs ${cfg.subColor} ml-auto`}>Auto-closing in 5s…</span>
            )}
          </div>
        </div>

        {/* Close button for warnings/errors */}
        {result.type !== 'success' && (
          <div className="px-5 pb-5">
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl font-semibold text-sm bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
            >
              Close & Scan Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main ScannerPage ─────────────────────────────────────────────────────────
export default function ScannerPage() {
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [scanCount, setScanCount] = useState(0)

  const { data: assignmentData } = useQuery({
    queryKey: ['scan-assignment'],
    queryFn: () => scanApi.getAssignment().then(r => r.data),
  })

  const assignment = assignmentData?.assignment
  const scanType = assignment?.scanType
  const cfg = SCAN_CONFIG[scanType] || SCAN_CONFIG.ATTENDANCE
  const ScanIcon = cfg.icon

  const handleScan = useCallback(async (qrData) => {
    if (scanning || result) return   // don't scan while popup is open
    setScanning(true)

    try {
      const res = await scanApi.scan({ qrData })
      const data = res.data

      if (data.scanStatus === 'ALREADY_DONE') {
        // Warning — duplicate scan
        setResult({
          type: 'warning',
          message: data.message,
          detail: data.detail,
          participantName: data.participantName,
          zoneName: data.zoneName,
          mealName: data.mealName,
        })
      } else {
        // Full success
        setScanCount(c => c + 1)
        setResult({
          type: 'success',
          message: data.message,
          participantName: data.participantName,
          zoneName: data.zoneName,
          mealName: data.mealName,
          certificatesGenerated: data.certificatesGenerated || 0,
          timestamp: data.timestamp || new Date().toISOString(),
        })
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Scan failed. Please try again.'
      setResult({
        type: 'error',
        message: msg,
        detail: null,
      })
    } finally {
      setScanning(false)
    }
  }, [scanning, result])

  const handleClose = () => {
    setResult(null)
    setResetKey(k => k + 1)
  }

  // ── No assignment state ─────────────────────────────────────────────────────
  if (!assignment) {
    return (
      <div className="max-w-sm mx-auto text-center py-20 px-4">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="font-bold text-gray-800 text-lg mb-2">No Zone Assigned</h2>
        <p className="text-gray-500 text-sm mb-6 leading-relaxed">
          You haven't been assigned to a zone yet. Contact your Event Manager.
        </p>
        <button onClick={() => navigate('/volunteer/dashboard')} className="btn-secondary">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
      </div>
    )
  }

  return (
    <>
      {/* Result popup — renders above everything */}
      {result && <ResultPopup result={result} onClose={handleClose} />}

      <div className="max-w-sm mx-auto pb-10">

        {/* ── Hero header ──────────────────────────────────────────────────── */}
        <div className={`bg-gradient-to-br ${cfg.gradient} -mx-4 -mt-4 px-5 pt-5 pb-8 text-white rounded-b-[2.5rem] shadow-lg mb-4`}>
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate('/volunteer/dashboard')}
              className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Dashboard
            </button>

            {/* Live scan counter */}
            <div className="flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-xl">
              <Zap className="w-3.5 h-3.5 text-yellow-300" />
              <span className="text-xs font-bold">{scanCount} scanned</span>
            </div>
          </div>

          {/* Zone & scan type */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <ScanIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white/70 uppercase tracking-widest">{cfg.label}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-4 h-4 text-white/80" />
                <p className="text-lg font-bold leading-tight">{assignment.zone?.name || assignment.festZone?.zone?.name}</p>
              </div>
            </div>
          </div>

          {/* Volunteer name */}
          {assignmentData?.volunteer?.name && (
            <p className="text-xs text-white/60 mt-2 ml-1 flex items-center gap-1">
              <User className="w-3 h-3" />
              {assignmentData.volunteer.name}
            </p>
          )}
        </div>

        {/* ── Scanner card ─────────────────────────────────────────────────── */}
        <div className="card p-4 shadow-lg">
          {/* Status bar */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Camera</p>
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${scanning ? 'bg-yellow-400 animate-pulse' : 'bg-green-400 animate-pulse'}`} />
              <span className="text-xs text-gray-500">{scanning ? 'Processing…' : 'Live'}</span>
            </div>
          </div>

          {/* Processing overlay */}
          {scanning ? (
            <div className="h-64 flex flex-col items-center justify-center bg-gray-50 rounded-2xl border-2 border-dashed border-primary-200">
              <Loader2 className="w-10 h-10 animate-spin text-primary-500 mb-3" />
              <p className="text-sm font-medium text-gray-500">Verifying QR code…</p>
            </div>
          ) : (
            <QRScanner key={resetKey} onScan={handleScan} />
          )}

          {/* Instruction */}
          <div className={`mt-4 rounded-xl px-4 py-3 border ${cfg.light}`}>
            <p className="text-xs leading-relaxed text-gray-600">{cfg.instruction}</p>
          </div>
        </div>

        {/* ── Quick tips ───────────────────────────────────────────────────── */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[
            { icon: '📶', tip: 'Ensure good lighting' },
            { icon: '📏', tip: 'Hold 15–20cm from QR' },
            { icon: '🔲', tip: 'Center QR in frame' },
            { icon: '⏳', tip: 'Hold steady for 1s' },
          ].map((t, i) => (
            <div key={i} className="bg-gray-50 rounded-xl px-3 py-2.5 flex items-center gap-2 border border-gray-100">
              <span className="text-base">{t.icon}</span>
              <p className="text-xs text-gray-500">{t.tip}</p>
            </div>
          ))}
        </div>

      </div>

      {/* Slide-up animation */}
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(60px); opacity: 0; }
          to   { transform: translateY(0);   opacity: 1; }
        }
        .animate-slide-up { animation: slideUp 0.28s cubic-bezier(0.34,1.56,0.64,1); }
      `}</style>
    </>
  )
}
