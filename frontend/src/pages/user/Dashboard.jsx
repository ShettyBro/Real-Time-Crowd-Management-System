import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import DashboardLayout from '../../components/DashboardLayout'
import IgniteLogo from '../../components/IgniteLogo'
import { QRCodeSVG } from 'qrcode.react'
import api from '../../utils/api'
import {
  CalendarDays, CheckCircle, Clock, XCircle, ChevronRight,
  Utensils, QrCode, X, MapPin, CreditCard, Copy, AlertCircle, CheckCircle2
} from 'lucide-react'

/* ════════════════════════════════════════════════════════════
   UPI QR MODAL — 10-min countdown + close
   ════════════════════════════════════════════════════════════ */
function UPIModal({ amount, onClose, onPaid }) {
  const DURATION = 10 * 60          // 10 minutes in seconds
  const [secs, setSecs] = useState(DURATION)
  const timerRef = useRef(null)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecs(s => {
        if (s <= 1) { clearInterval(timerRef.current); onClose(); return 0 }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  const mm = String(Math.floor(secs / 60)).padStart(2, '0')
  const ss = String(secs % 60).padStart(2, '0')
  const pct = (secs / DURATION) * 100
  const urgent = secs < 120

  const upiId = 'ignite2026@upi'
  const [copied, setCopied] = useState(false)
  const copyUPI = () => {
    navigator.clipboard.writeText(upiId).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20,
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, width: '100%', maxWidth: 440,
        boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
        animation: 'modalIn 0.25s ease',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg,#4F46E5,#7C3AED)',
          padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Scan & Pay via UPI</div>
            <div style={{ color: '#fff', fontWeight: 800, fontSize: '1.5rem', marginTop: 2 }}>₹{amount}</div>
          </div>
          <button onClick={onClose} style={{
            width: 34, height: 34, borderRadius: 8,
            background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)',
            color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <X size={16} />
          </button>
        </div>

        {/* Countdown bar */}
        <div style={{ height: 4, background: '#E2E8F0' }}>
          <div style={{
            height: '100%', transition: 'width 1s linear, background 0.3s',
            background: urgent ? '#EF4444' : '#4F46E5',
            width: `${pct}%`,
          }} />
        </div>

        <div style={{ padding: '20px 24px' }}>
          {/* Timer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
            <Clock size={14} color={urgent ? '#EF4444' : '#64748B'} />
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: urgent ? '#EF4444' : '#64748B', fontVariantNumeric: 'tabular-nums' }}>
              QR expires in {mm}:{ss}
            </span>
          </div>

          {/* QR image from public/qr.png — replace with your actual UPI QR */}
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{
              display: 'inline-block',
              background: '#fff', border: '2px solid #E2E8F0', borderRadius: 16, padding: 12,
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            }}>
              <img
                src="/qr.png"
                alt="UPI Payment QR"
                style={{ width: 200, height: 200, display: 'block', borderRadius: 8, objectFit: 'contain' }}
              />
            </div>
            <div style={{ marginTop: 10, fontSize: '0.78rem', color: '#94A3B8' }}>
              Scan with any UPI app (GPay, PhonePe, Paytm)
            </div>
          </div>

          {/* UPI ID */}
          <div style={{
            background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10,
            padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 20,
          }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>UPI ID</div>
              <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.92rem' }}>{upiId}</div>
            </div>
            <button onClick={copyUPI} style={{
              display: 'flex', alignItems: 'center', gap: 4,
              background: copied ? '#DCFCE7' : '#EEF2FF', border: 'none',
              borderRadius: 7, padding: '6px 12px', cursor: 'pointer',
              color: copied ? '#15803D' : '#4F46E5', fontWeight: 600, fontSize: '0.8rem',
            }}>
              {copied ? <><CheckCircle2 size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
            </button>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#64748B', textAlign: 'center', marginBottom: 20, lineHeight: 1.6 }}>
            Pay exactly <strong style={{ color: '#0F172A' }}>₹{amount}</strong> · Do not close this page after payment
          </div>

          <button onClick={onPaid} style={{
            width: '100%', padding: '13px', borderRadius: 12,
            background: 'linear-gradient(135deg,#4F46E5,#7C3AED)',
            color: '#fff', fontWeight: 700, fontSize: '0.95rem',
            border: 'none', cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
          }}>
            ✅ I have paid — Enter Reference Number
          </button>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════
   UTR ENTRY MODAL
   ════════════════════════════════════════════════════════════ */
function UTRModal({ amount, onSubmit, onClose, loading }) {
  const [utr, setUtr] = useState('')
  const [err, setErr] = useState('')

  const submit = () => {
    if (!utr.trim() || utr.trim().length < 6) { setErr('Enter a valid UTR/reference number (min 6 digits)'); return }
    setErr('')
    onSubmit(utr.trim())
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, width: '100%', maxWidth: 420,
        boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
        animation: 'modalIn 0.25s ease',
      }}>
        <div style={{ padding: '24px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#0F172A' }}>Enter Payment Reference</div>
            <div style={{ color: '#64748B', fontSize: '0.83rem', marginTop: 2 }}>Paste the UTR/transaction ID from your UPI app</div>
          </div>
          <button onClick={onClose} style={{
            width: 32, height: 32, borderRadius: 8, background: '#F1F5F9',
            border: '1px solid #E2E8F0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B',
          }}><X size={15} /></button>
        </div>

        <div style={{ padding: '20px 24px 24px' }}>
          <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: '0.83rem', color: '#92400E' }}>
            💡 Find the UTR number in your UPI app's transaction history for the payment of <strong>₹{amount}</strong>
          </div>

          {err && <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 8, padding: '10px 14px', marginBottom: 14, fontSize: '0.83rem', color: '#DC2626', display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={14} /> {err}
          </div>}

          <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: '#334155', marginBottom: 6 }}>
            UTR / Transaction Reference Number
          </label>
          <input
            value={utr} onChange={e => setUtr(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="e.g. 412345678912"
            style={{
              width: '100%', padding: '11px 14px', fontSize: '0.95rem', fontFamily: 'monospace',
              letterSpacing: '0.05em', border: '1.5px solid #CBD5E1', borderRadius: 10,
              outline: 'none', marginBottom: 16, boxSizing: 'border-box',
            }}
          />

          <button onClick={submit} disabled={loading} style={{
            width: '100%', padding: '13px', borderRadius: 12,
            background: 'linear-gradient(135deg,#4F46E5,#7C3AED)',
            color: '#fff', fontWeight: 700, fontSize: '0.95rem',
            border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
          }}>
            {loading ? 'Submitting…' : 'Submit for Verification →'}
          </button>
          <button onClick={onClose} style={{
            width: '100%', marginTop: 10, padding: '11px', borderRadius: 12,
            background: '#F8FAFC', border: '1.5px solid #E2E8F0',
            color: '#64748B', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer',
          }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════
   MAIN DASHBOARD
   ════════════════════════════════════════════════════════════ */
export default function UserDashboard() {
  const { user } = useAuth()
  const [active, setActive]       = useState('dashboard')
  const [profile, setProfile]     = useState(null)
  const [events, setEvents]       = useState([])
  const [myRegs, setMyRegs]       = useState([])
  const [payment, setPayment]     = useState(null)
  const [scanHistory, setScanHistory] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')

  // Modal state
  const [showUPI, setShowUPI]     = useState(false)
  const [showUTR, setShowUTR]     = useState(false)
  const [utrLoading, setUtrLoading] = useState(false)
  const [utrMsg, setUtrMsg]       = useState('')

  const loadAll = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [p, e, r, pay, h] = await Promise.all([
        api.get('/user/profile'),
        api.get('/user/events'),
        api.get('/user/registrations'),
        api.get('/user/payment').catch(() => ({ data: null })),
        api.get('/user/scan-history').catch(() => ({ data: [] })),
      ])
      setProfile(p.data)
      setEvents(Array.isArray(e.data) ? e.data : [])
      setMyRegs(Array.isArray(r.data) ? r.data : [])
      setPayment(pay.data)
      setScanHistory(Array.isArray(h.data) ? h.data : [])
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load profile data.')
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadAll() }, [])

  const submitUTR = async (utr) => {
    setUtrLoading(true)
    try {
      await api.post('/user/payment', { utr_number: utr })
      setShowUTR(false)
      setUtrMsg('submitted')
      await loadAll()
    } catch (err) {
      setUtrMsg('error: ' + (err.response?.data?.error || 'Submission failed'))
    }
    setUtrLoading(false)
  }

  const paymentStatus = profile?.payment_status  // 'pending' | 'verified' | 'rejected' | null

  if (loading) return (
    <DashboardLayout activeKey={active} onNavigate={setActive} title="My Dashboard">
      <div className="loading-center"><div className="spinner spinner-lg" /></div>
    </DashboardLayout>
  )
  if (error) return (
    <DashboardLayout activeKey={active} onNavigate={setActive} title="My Dashboard">
      <div className="alert alert-danger">{error}</div>
    </DashboardLayout>
  )

  return (
    <DashboardLayout activeKey={active} onNavigate={setActive} title="Participant Dashboard">

      {/* ── UPI MODAL ── */}
      {showUPI && (
        <UPIModal
          amount={profile?.total_amount || 0}
          onClose={() => setShowUPI(false)}
          onPaid={() => { setShowUPI(false); setShowUTR(true) }}
        />
      )}

      {/* ── UTR MODAL ── */}
      {showUTR && (
        <UTRModal
          amount={profile?.total_amount || 0}
          onSubmit={submitUTR}
          onClose={() => setShowUTR(false)}
          loading={utrLoading}
        />
      )}

      {/* ══ DASHBOARD HOME ══ */}
      {active === 'dashboard' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">Welcome, {profile?.name?.split(' ')[0]} 👋</h1>
            <p className="page-subtitle">IGNITE 2026 · Participant Dashboard</p>
          </div>

          {/* Status banner — only show if user has actually submitted events */}
          {myRegs.length > 0 && (
            <div style={{
              borderRadius: 14, padding: '16px 20px', marginBottom: 24,
              display: 'flex', alignItems: 'flex-start', gap: 12,
              background: paymentStatus === 'verified' ? '#F0FDF4' : paymentStatus === 'rejected' ? '#FEF2F2' : '#FFFBEB',
              border: `1.5px solid ${paymentStatus === 'verified' ? '#BBF7D0' : paymentStatus === 'rejected' ? '#FCA5A5' : '#FDE68A'}`,
            }}>
              <span style={{ fontSize: '1.2rem', marginTop: 2 }}>
                {paymentStatus === 'verified' ? '✅' : paymentStatus === 'rejected' ? '❌' : '⏳'}
              </span>
              <div>
                <div style={{ fontWeight: 700, color: paymentStatus === 'verified' ? '#15803D' : paymentStatus === 'rejected' ? '#DC2626' : '#92400E' }}>
                  {paymentStatus === 'verified' ? 'Payment Verified — Your QR Pass is Ready!'
                    : paymentStatus === 'rejected' ? 'Payment Rejected — Please re-submit with a valid UTR'
                    : payment ? 'Payment Submitted — Awaiting Admin Verification'
                    : 'Events Selected — Complete payment to get your QR pass'}
                </div>
                {paymentStatus === 'verified' && (
                  <div style={{ fontSize: '0.83rem', color: '#15803D', marginTop: 3 }}>Show your QR code at the gate for entry → <button onClick={() => setActive('qr')} style={{ background: 'none', border: 'none', color: '#4F46E5', fontWeight: 700, cursor: 'pointer', fontSize: '0.83rem', padding: 0 }}>View QR Code</button></div>
                )}
                {!payment && paymentStatus !== 'verified' && myRegs.length > 0 && (
                  <button onClick={() => setShowUPI(true)} style={{
                    marginTop: 10, padding: '8px 18px', borderRadius: 8,
                    background: '#4F46E5', color: '#fff', border: 'none',
                    fontWeight: 700, fontSize: '0.83rem', cursor: 'pointer',
                  }}>Pay ₹{profile?.total_amount} Now →</button>
                )}
              </div>
            </div>
          )}

          {/* Stat cards */}
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            <div className="stat-card">
              <div className="stat-icon indigo"><CalendarDays size={22} /></div>
              <div><div className="stat-value">{myRegs.length}</div><div className="stat-label">Events Selected</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><CreditCard size={22} /></div>
              <div><div className="stat-value">₹{profile?.total_amount || 0}</div><div className="stat-label">Total Amount</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon cyan"><Utensils size={22} /></div>
              <div><div className="stat-value">{profile?.food_opted ? 'Yes' : 'No'}</div><div className="stat-label">Food Pack</div></div>
            </div>
            <div className="stat-card" style={{ cursor: paymentStatus === 'verified' ? 'pointer' : 'default' }} onClick={() => paymentStatus === 'verified' && setActive('qr')}>
              <div className="stat-icon indigo"><QrCode size={22} /></div>
              <div>
                <div className="stat-value" style={{ fontSize: paymentStatus === 'verified' ? '1rem' : '1.8rem' }}>
                  {paymentStatus === 'verified' ? profile?.qr_code : '—'}
                </div>
                <div className="stat-label">{paymentStatus === 'verified' ? 'Your QR Code ↗' : 'QR Code'}</div>
              </div>
            </div>
          </div>

          {/* Quick nav cards */}
          <div className="two-col">
            <div className="card" style={{ cursor: 'pointer' }} onClick={() => setActive('events')}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>My Events</div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{myRegs.length > 0 ? `${myRegs.length} event${myRegs.length > 1 ? 's' : ''} selected` : 'Select events →'}</div>
                </div>
                <ChevronRight size={20} color="var(--text-muted)" />
              </div>
            </div>
            <div className="card" style={{ cursor: 'pointer' }} onClick={() => paymentStatus === 'verified' ? setActive('qr') : (myRegs.length > 0 && !payment ? setShowUPI(true) : null)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Payment</div>
                  <div>
                    {paymentStatus === 'verified'
                      ? <span className="badge badge-success">✓ Verified — View QR</span>
                      : payment
                      ? <span className="badge badge-warning">⏳ Awaiting Verification</span>
                      : myRegs.length > 0
                      ? <span className="badge badge-primary">Pay ₹{profile?.total_amount} →</span>
                      : <span className="badge badge-neutral">No events selected</span>
                    }
                  </div>
                </div>
                <ChevronRight size={20} color="var(--text-muted)" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══ EVENTS + PAYMENT FLOW ══ */}
      {active === 'events' && (
        <EventsSection
          events={events}
          myRegs={myRegs}
          profile={profile}
          payment={payment}
          onRefresh={loadAll}
          onPay={() => setShowUPI(true)}
          utrMsg={utrMsg}
        />
      )}

      {/* ══ QR CODE ══ */}
      {active === 'qr' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">My QR Pass</h1>
            <p className="page-subtitle">Show this at the gate for entry</p>
          </div>
          {paymentStatus !== 'verified' ? (
            <div style={{ maxWidth: 480 }}>
              <div style={{ background: '#FFFBEB', border: '1.5px solid #FDE68A', borderRadius: 14, padding: '20px 24px', marginBottom: 16 }}>
                <div style={{ fontWeight: 700, color: '#92400E', marginBottom: 6 }}>QR Not Available Yet</div>
                <p style={{ color: '#92400E', fontSize: '0.87rem', lineHeight: 1.6, margin: 0 }}>
                  Your QR pass will be generated once your payment is verified by the admin.
                  {payment && <><br /><span style={{ fontWeight: 600 }}>Reference submitted: {payment.utr_number}</span></>}
                </p>
              </div>
              {!payment && myRegs.length > 0 && (
                <button onClick={() => setShowUPI(true)} style={{
                  padding: '12px 24px', borderRadius: 10, background: '#4F46E5',
                  color: '#fff', fontWeight: 700, border: 'none', cursor: 'pointer', fontSize: '0.95rem',
                }}>Pay Now → Get QR Pass</button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, marginTop: 16 }}>
              <div style={{ background: '#F0FDF4', border: '1.5px solid #BBF7D0', borderRadius: 14, padding: '12px 20px', textAlign: 'center' }}>
                <div style={{ fontWeight: 700, color: '#15803D', fontSize: '0.9rem' }}>✅ Payment Verified · QR Active</div>
              </div>

              {/* QR Code — renders the actual participant QR code */}
              <div style={{
                background: '#fff', border: '2px solid #E2E8F0', borderRadius: 20,
                padding: 24, boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
              }}>
                <QRCodeSVG
                  value={profile?.qr_code || 'NO-QR'}
                  size={240}
                  bgColor="#ffffff"
                  fgColor="#0F172A"
                  level="H"
                />
                <div style={{
                  fontFamily: 'monospace', fontWeight: 800, fontSize: '1.5rem',
                  letterSpacing: '0.2em', color: '#4F46E5',
                  background: '#EEF2FF', padding: '8px 20px', borderRadius: 10,
                  border: '1.5px solid #C7D2FE',
                }}>
                  {profile?.qr_code}
                </div>
                <div style={{ color: '#64748B', fontSize: '0.82rem', textAlign: 'center' }}>
                  Show this QR at the entry gate · Aug 15–17, 2026
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══ HISTORY ══ */}
      {active === 'history' && (
        <div>
          <div className="page-header"><h1 className="page-title">Entry/Exit History</h1></div>
          {scanHistory.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No scan history yet</h3></div>
          ) : (
            <div className="card"><div className="table-wrap"><table className="table">
              <thead><tr><th>Type</th><th>Zone</th><th>Result</th><th>Time</th></tr></thead>
              <tbody>{scanHistory.map((s, i) => (
                <tr key={i}>
                  <td><span className={`badge badge-${s.scan_type === 'entry' ? 'success' : 'danger'}`}>{s.scan_type}</span></td>
                  <td>{s.zone_name || '—'}</td>
                  <td><span className={`badge badge-${s.scan_result === 'success' ? 'success' : 'danger'}`}>{s.scan_result}</span></td>
                  <td style={{ fontSize: '0.82rem' }}>{new Date(s.scanned_at).toLocaleString()}</td>
                </tr>
              ))}</tbody>
            </table></div></div>
          )}
        </div>
      )}
    </DashboardLayout>
  )
}

/* ════════════════════════════════════════════════════════════
   EVENTS SECTION — side-by-side: events list + sticky total
   ════════════════════════════════════════════════════════════ */
function EventsSection({ events, myRegs, profile, payment, onRefresh, onPay, utrMsg }) {
  const [selected, setSelected] = useState(() =>
    myRegs.map(r => r.event_id ?? r.id).filter(Boolean)
  )
  const [foodOpted, setFoodOpted] = useState(profile?.food_opted || false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [msg, setMsg] = useState('')

  const paymentStatus = profile?.payment_status
  const alreadyPaid   = !!payment || paymentStatus === 'verified'

  const totalFee = events.filter(e => selected.includes(e.id)).reduce((s, e) => s + parseFloat(e.fee || 0), 0)
  const total    = totalFee + (foodOpted ? 100 : 0)

  const toggle = (id) => {
    if (alreadyPaid) return  // lock after payment
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])
    setSaved(false)
  }

  const save = async () => {
    if (selected.length === 0) { setMsg('Select at least one event'); return }
    setSaving(true); setMsg('')
    try {
      await api.post('/user/register-events', { event_ids: selected, food_opted: foodOpted })
      setSaved(true)
      setMsg('')
      await onRefresh()
    } catch (err) { setMsg(err.response?.data?.error || 'Failed to save') }
    setSaving(false)
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Select Your Events</h1>
        <p className="page-subtitle">Choose events to attend · Food pack optional</p>
      </div>

      {alreadyPaid && (
        <div style={{ background: '#EFF6FF', border: '1.5px solid #BFDBFE', borderRadius: 12, padding: '12px 16px', marginBottom: 20, fontSize: '0.87rem', color: '#1E40AF', fontWeight: 600 }}>
          🔒 Your event selection is locked — payment submitted.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'flex-start' }}>

        {/* LEFT — event cards */}
        <div>
          {msg && <div className="alert alert-danger" style={{ marginBottom: 16 }}>{msg}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 14 }}>
            {events.map(event => {
              const isSelected = selected.includes(event.id)
              return (
                <div key={event.id}
                  onClick={() => toggle(event.id)}
                  style={{
                    background: '#fff', borderRadius: 14, padding: '18px 16px',
                    cursor: alreadyPaid ? 'default' : 'pointer',
                    border: isSelected ? '2px solid #4F46E5' : '1.5px solid #E2E8F0',
                    boxShadow: isSelected ? '0 4px 16px rgba(79,70,229,0.15)' : '0 1px 4px rgba(0,0,0,0.04)',
                    position: 'relative', transition: 'all 0.15s',
                    opacity: alreadyPaid && !isSelected ? 0.5 : 1,
                  }}>
                  {isSelected && (
                    <div style={{
                      position: 'absolute', top: 12, right: 12,
                      width: 22, height: 22, background: '#4F46E5', borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontSize: 12, fontWeight: 700,
                    }}>✓</div>
                  )}
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4, color: '#0F172A', paddingRight: 28 }}>{event.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: 10, lineHeight: 1.5 }}>{event.description}</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ background: '#EEF2FF', color: '#4F46E5', padding: '3px 10px', borderRadius: 50, fontSize: '0.78rem', fontWeight: 700 }}>₹{event.fee}</span>
                    {event.zone_name && <span style={{ background: '#F1F5F9', color: '#64748B', padding: '3px 10px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 500 }}>{event.zone_name}</span>}
                    {event.event_date && <span style={{ background: '#F1F5F9', color: '#64748B', padding: '3px 10px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 500 }}>{event.event_date}</span>}
                  </div>
                </div>
              )
            })}
          </div>
          {events.length === 0 && (
            <div className="empty-state"><div className="empty-state-icon">📅</div><h3>No events available yet</h3></div>
          )}
        </div>

        {/* RIGHT — sticky order summary */}
        <div style={{ position: 'sticky', top: 80 }}>
          <div style={{ background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 18, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg,#4F46E5,#7C3AED)', padding: '16px 20px' }}>
              <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Order Summary</div>
              <div style={{ color: '#fff', fontWeight: 800, fontSize: '1.6rem', marginTop: 2 }}>₹{total}</div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.78rem', marginTop: 2 }}>{selected.length} event{selected.length !== 1 ? 's' : ''} selected</div>
            </div>

            <div style={{ padding: '16px 20px' }}>
              {/* Event list */}
              {selected.length === 0 ? (
                <div style={{ color: '#94A3B8', fontSize: '0.85rem', textAlign: 'center', padding: '12px 0' }}>No events selected</div>
              ) : (
                events.filter(e => selected.includes(e.id)).map(e => (
                  <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.87rem', marginBottom: 8, color: '#334155' }}>
                    <span style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.name}</span>
                    <strong>₹{e.fee}</strong>
                  </div>
                ))
              )}

              {/* Divider */}
              <div style={{ borderTop: '1px solid #F1F5F9', margin: '12px 0' }} />

              {/* Food toggle */}
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: alreadyPaid ? 'default' : 'pointer', marginBottom: 12 }}>
                <input type="checkbox" checked={foodOpted}
                  onChange={e => { if (!alreadyPaid) { setFoodOpted(e.target.checked); setSaved(false) } }}
                  disabled={alreadyPaid}
                  style={{ width: 16, height: 16, accentColor: '#4F46E5' }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.87rem', color: '#334155' }}>Food Pack · ₹100</div>
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Meals during the fest</div>
                </div>
                {foodOpted && <strong style={{ marginLeft: 'auto', fontSize: '0.85rem' }}>₹100</strong>}
              </label>

              {/* Total */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem', padding: '12px 0', borderTop: '2px solid #E2E8F0', borderBottom: '2px solid #E2E8F0', marginBottom: 16 }}>
                <span>Total</span>
                <span style={{ color: '#4F46E5' }}>₹{total}</span>
              </div>

              {/* Payment status indicator */}
              {paymentStatus === 'verified' && (
                <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 10, padding: '10px 14px', fontSize: '0.83rem', color: '#15803D', fontWeight: 600, textAlign: 'center', marginBottom: 12 }}>
                  ✅ Payment Verified · QR Ready
                </div>
              )}

              {payment && paymentStatus !== 'verified' && (
                <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '10px 14px', fontSize: '0.83rem', color: '#92400E', textAlign: 'center', marginBottom: 12 }}>
                  ⏳ Payment submitted · Awaiting verification
                </div>
              )}

              {utrMsg === 'submitted' && (
                <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 10, padding: '10px 14px', fontSize: '0.83rem', color: '#15803D', fontWeight: 600, textAlign: 'center', marginBottom: 12 }}>
                  ✅ Reference submitted! Admin will verify soon.
                </div>
              )}

              {/* Action buttons */}
              {!alreadyPaid && (
                <>
                  <button onClick={save} disabled={saving || selected.length === 0} style={{
                    width: '100%', padding: '11px', borderRadius: 10, marginBottom: 8,
                    background: saved ? '#F0FDF4' : '#F8FAFC',
                    border: `1.5px solid ${saved ? '#BBF7D0' : '#E2E8F0'}`,
                    color: saved ? '#15803D' : '#334155', fontWeight: 600,
                    fontSize: '0.87rem', cursor: saving || selected.length === 0 ? 'not-allowed' : 'pointer',
                    opacity: selected.length === 0 ? 0.5 : 1,
                  }}>
                    {saving ? 'Saving…' : saved ? '✓ Saved — Confirm below' : 'Save Selection'}
                  </button>

                  <button onClick={onPay} disabled={selected.length === 0 || !saved && myRegs.length === 0} style={{
                    width: '100%', padding: '13px', borderRadius: 10,
                    background: 'linear-gradient(135deg,#4F46E5,#7C3AED)',
                    color: '#fff', fontWeight: 800, fontSize: '0.95rem',
                    border: 'none', cursor: selected.length === 0 ? 'not-allowed' : 'pointer',
                    opacity: selected.length === 0 ? 0.5 : 1,
                    boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
                  }}>
                    💳 Pay ₹{total}
                  </button>
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8', textAlign: 'center', marginTop: 8 }}>
                    Save first, then click Pay to see UPI QR
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
