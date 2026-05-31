import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fests as festsApi, food as foodApi, registrations as registrationsApi } from '../../services/api'
import {
  Loader2, CheckCircle, AlertCircle, Calendar,
  QrCode, X, ZoomIn, Copy, CheckCircle2
} from 'lucide-react'

const STEPS = ['Select Events', 'Food Package', 'Payment']

// ─── QR Modal ────────────────────────────────────────────────────────────────
function QRModal({ upiId, amount, onClose }) {
  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-6 max-w-xs w-full shadow-2xl text-center"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Scan to Pay</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <img
          src="/upi-qr.png"
          alt="UPI QR Code"
          className="w-56 h-56 mx-auto rounded-xl border border-gray-200 object-cover"
        />

        <div className="mt-4 bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-0.5">UPI ID</p>
          <p className="font-mono font-semibold text-gray-800 text-sm">{upiId}</p>
          <p className="text-xs text-gray-500 mt-2 mb-0.5">Amount to Pay</p>
          <p className="text-2xl font-bold text-primary-700">₹{amount}</p>
        </div>

        <p className="text-xs text-gray-400 mt-3">
          After payment, enter the UTR / reference number in the form below.
        </p>

        <button onClick={onClose} className="btn-secondary w-full justify-center mt-4">
          Close
        </button>
      </div>
    </div>
  )
}

// ─── Masked QR preview ───────────────────────────────────────────────────────
function MaskedQR({ upiId, amount }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {open && <QRModal upiId={upiId} amount={amount} onClose={() => setOpen(false)} />}

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative group w-24 h-24 rounded-xl overflow-hidden border-2 border-primary-200 flex-shrink-0 focus:outline-none"
        title="View QR Code"
      >
        {/* Blurred QR image */}
        <img
          src="/upi-qr.png"
          alt="QR Code"
          className="w-full h-full object-cover blur-sm scale-110"
        />
        {/* Mask overlay */}
        <div className="absolute inset-0 bg-primary-900/60 flex flex-col items-center justify-center gap-1 group-hover:bg-primary-900/70 transition-colors">
          <QrCode className="w-5 h-5 text-white" />
          <span className="text-white text-xs font-semibold leading-tight text-center px-1">
            View<br />QR Code
          </span>
        </div>
      </button>
    </>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function RegisterFestPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [selectedSubEvents, setSelectedSubEvents] = useState([])
  const [selectedFoodPackage, setSelectedFoodPackage] = useState(null)
  const [utrNumber, setUtrNumber] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)

  const { data: festData, isLoading: festLoading } = useQuery({
    queryKey: ['public-fest', slug],
    queryFn: () => festsApi.getPublic(slug).then(r => r.data.fest),
  })

  const festId = festData?.id

  const { data: foodPackages } = useQuery({
    queryKey: ['food-packages', festId],
    queryFn: () => foodApi.getPackages(festId).then(r => r.data.packages),
    enabled: !!festId,
  })

  const { data: myRegs } = useQuery({
    queryKey: ['my-registrations'],
    queryFn: () => registrationsApi.getMy().then(r => r.data.registrations),
  })

  const isAlreadyRegistered = myRegs?.some(r => r.festId === festId)
  const subEvents = festData?.subEvents || []

  const toggleSubEvent = (id) => {
    setSelectedSubEvents(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  // ── FIX: parse fee as number (Prisma returns Decimal as string) ─────────────
  const toNum = (val) => parseFloat(val) || 0

  const eventsTotal = subEvents
    .filter(se => selectedSubEvents.includes(se.id))
    .reduce((sum, se) => sum + toNum(se.fee), 0)

  const foodTotal = selectedFoodPackage
    ? toNum(foodPackages?.find(p => p.id === selectedFoodPackage)?.price)
    : 0

  const total = eventsTotal + foodTotal

  const upiId = `fest${festData?.slug}@upi`

  const handleSubmit = async () => {
    if (!termsAccepted) { setError('Please confirm you have made the payment.'); return }
    if (!utrNumber.trim()) { setError('UTR number is required.'); return }
    setError('')
    setSubmitting(true)
    try {
      const payload = {
        festId,
        subEventIds: selectedSubEvents,
        utrNumber: utrNumber.trim(),
        ...(selectedFoodPackage && { foodPackageId: selectedFoodPackage }),
      }
      const res = await registrationsApi.submit(payload)
      setSuccess(res.data.registration)
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (festLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  if (!festData) return (
    <div className="text-center py-12">
      <p className="text-red-500">Fest not found.</p>
      <Link to="/participant/fests" className="text-primary-600 text-sm mt-2 block">← Back to Fests</Link>
    </div>
  )

  if (isAlreadyRegistered) return (
    <div className="max-w-lg mx-auto card p-8 text-center">
      <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
      <h2 className="text-xl font-bold mb-2">Already Registered!</h2>
      <p className="text-gray-500 mb-4">You have already registered for <strong>{festData.name}</strong>.</p>
      <Link to="/participant/my-registrations" className="btn-primary">View My Registration</Link>
    </div>
  )

  if (success) return (
    <div className="max-w-lg mx-auto card p-8 text-center">
      <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
      <h2 className="text-xl font-bold mb-2">Registration Submitted!</h2>
      <p className="text-gray-500 mb-2">
        Your registration for <strong>{festData.name}</strong> has been submitted.
      </p>
      <p className="text-sm text-gray-400 mb-4">Registration ID: #{success.id}</p>
      <p className="text-sm text-gray-600 mb-6">Awaiting approval from the Registration Manager.</p>
      <Link to="/participant/my-registrations" className="btn-primary w-full justify-center">Go to My Registrations</Link>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Fest header */}
      <div className="card p-5 border-l-4 border-primary-600">
        <h1 className="text-xl font-bold text-gray-900">{festData.name}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{festData.department}</p>
        <p className="text-xs text-gray-400 mt-1">
          {new Date(festData.startDate).toLocaleDateString('en-IN')} – {new Date(festData.endDate).toLocaleDateString('en-IN')}
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center flex-1">
            <div className={`flex items-center gap-2 ${i <= step ? 'text-primary-700' : 'text-gray-400'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                i < step ? 'bg-primary-600 text-white' :
                i === step ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-600' :
                'bg-gray-100 text-gray-400'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className="text-xs font-medium hidden sm:block">{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 ${i < step ? 'bg-primary-600' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* ── Step 1: Select Sub-events ─────────────────────────────────────────── */}
      {step === 0 && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Select Sub-Events</h2>
          {subEvents.length === 0 ? (
            <p className="text-gray-400 text-sm">No sub-events available for this fest.</p>
          ) : (
            <div className="space-y-3">
              {subEvents.map(se => (
                <label
                  key={se.id}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedSubEvents.includes(se.id)
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedSubEvents.includes(se.id)}
                    onChange={() => toggleSubEvent(se.id)}
                    className="mt-0.5 text-primary-600"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{se.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {se.venue} · {new Date(se.date).toLocaleDateString('en-IN')} · {se.startTime}–{se.endTime}
                    </p>
                  </div>
                  <span className="font-semibold text-gray-900">₹{toNum(se.fee)}</span>
                </label>
              ))}
            </div>
          )}

          {selectedSubEvents.length > 0 && (
            <div className="mt-4 bg-primary-50 border border-primary-200 rounded-xl px-4 py-2.5 flex items-center justify-between">
              <span className="text-sm text-primary-700">Running total</span>
              <span className="font-bold text-primary-900 text-lg">₹{eventsTotal}</span>
            </div>
          )}

          <button
            onClick={() => setStep(1)}
            disabled={selectedSubEvents.length === 0}
            className="btn-primary mt-4 w-full justify-center"
          >
            Continue to Food Package →
          </button>
        </div>
      )}

      {/* ── Step 2: Food Package ─────────────────────────────────────────────── */}
      {step === 1 && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Select Food Package</h2>
          <div className="space-y-3">
            <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedFoodPackage === null ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
              <input type="radio" name="food" checked={selectedFoodPackage === null} onChange={() => setSelectedFoodPackage(null)} className="text-primary-600" />
              <div className="flex-1">
                <p className="font-medium text-gray-900">No Food Package</p>
                <p className="text-xs text-gray-500">I will arrange food on my own</p>
              </div>
              <span className="font-semibold text-gray-900">₹0</span>
            </label>

            {foodPackages?.map(pkg => (
              <label key={pkg.id} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedFoodPackage === pkg.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <input type="radio" name="food" checked={selectedFoodPackage === pkg.id} onChange={() => setSelectedFoodPackage(pkg.id)} className="text-primary-600" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{pkg.name}</p>
                  {pkg.description && <p className="text-xs text-gray-500">{pkg.description}</p>}
                </div>
                <span className="font-semibold text-gray-900">₹{toNum(pkg.price)}</span>
              </label>
            ))}
          </div>

          <div className="flex gap-2 mt-4">
            <button onClick={() => setStep(0)} className="btn-secondary">← Back</button>
            <button onClick={() => setStep(2)} className="btn-primary flex-1 justify-center">
              Continue to Payment →
            </button>
          </div>
        </div>
      )}

      {/* ── Step 3: Payment ───────────────────────────────────────────────────── */}
      {step === 2 && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Payment</h2>

          {/* Order summary */}
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Order Summary</h3>
            {subEvents.filter(se => selectedSubEvents.includes(se.id)).map(se => (
              <div key={se.id} className="flex justify-between text-sm text-gray-600 py-1">
                <span>{se.title}</span>
                <span>₹{toNum(se.fee)}</span>
              </div>
            ))}
            {selectedFoodPackage && (
              <div className="flex justify-between text-sm text-gray-600 py-1">
                <span>{foodPackages?.find(p => p.id === selectedFoodPackage)?.name}</span>
                <span>₹{foodTotal}</span>
              </div>
            )}
            <div className="border-t border-gray-200 mt-2 pt-2 flex justify-between font-bold text-gray-900 text-base">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          {/* UPI payment block with QR */}
          <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 mb-4">
            <div className="flex items-start gap-4">
              {/* Masked QR preview */}
              <MaskedQR upiId={upiId} amount={total} />

              {/* UPI details */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-primary-800 mb-2">Pay via UPI</p>
                <div className="space-y-1 text-xs text-primary-700">
                  <p>UPI ID: <strong className="font-mono">{upiId}</strong></p>
                  <p>Amount: <strong className="text-base text-primary-900">₹{total}</strong></p>
                </div>
                <p className="text-xs text-primary-500 mt-3 leading-relaxed">
                  Scan the QR or use the UPI ID to pay. After payment, enter your UTR / reference number below.
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="label">UTR / Reference Number <span className="text-red-500">*</span></label>
              <input
                className="input-field font-mono"
                placeholder="e.g. 123456789012"
                value={utrNumber}
                onChange={e => setUtrNumber(e.target.value)}
                required
              />
            </div>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 text-primary-600"
                checked={termsAccepted}
                onChange={e => setTermsAccepted(e.target.checked)}
              />
              <span className="text-sm text-gray-600">
                I confirm that I have paid <strong>₹{total}</strong> to the UPI ID and the UTR number above is correct.
              </span>
            </label>
          </div>

          <div className="flex gap-2 mt-4">
            <button onClick={() => setStep(1)} className="btn-secondary">← Back</button>
            <button
              onClick={handleSubmit}
              disabled={submitting || !termsAccepted || !utrNumber.trim()}
              className="btn-primary flex-1 justify-center"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {submitting ? 'Submitting...' : 'Submit Registration'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
