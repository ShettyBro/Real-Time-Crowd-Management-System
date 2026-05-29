import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import DashboardLayout from '../../components/DashboardLayout'
import QRDisplay from '../../components/QRDisplay'
import api from '../../utils/api'
import { CalendarDays, CheckCircle, Clock, XCircle, ChevronRight, Utensils, QrCode, MapPin, CreditCard } from 'lucide-react'

const SECTIONS = { dashboard:'dashboard', events:'events', payment:'payment', qr:'qr', history:'history' }

export default function UserDashboard() {
  const { user } = useAuth()
  const [active, setActive] = useState('dashboard')
  const [profile, setProfile] = useState(null)
  const [events, setEvents] = useState([])
  const [myRegs, setMyRegs] = useState([])
  const [payment, setPayment] = useState(null)
  const [scanHistory, setScanHistory] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAll()
  }, [])

  async function loadAll() {
    setLoading(true)
    setError('')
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
  }

  const statusBadge = (status) => {
    if (status === 'verified') return <span className="badge badge-success">✓ Verified</span>
    if (status === 'rejected') return <span className="badge badge-danger">✗ Rejected</span>
    return <span className="badge badge-warning">⏳ Pending</span>
  }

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
      {/* DASHBOARD HOME */}
      {active === 'dashboard' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">Welcome, {profile?.name?.split(' ')[0]} 👋</h1>
            <p className="page-subtitle">Your registration dashboard — events, payment & QR code</p>
          </div>

          {/* Status Banner */}
          <div className={`alert ${profile?.payment_status === 'verified' ? 'alert-success' : profile?.payment_status === 'rejected' ? 'alert-danger' : 'alert-warning'}`} style={{ marginBottom:24 }}>
            {profile?.payment_status === 'verified'
              ? '✅ Payment verified! Your QR code is ready. Show it at the gate.'
              : profile?.payment_status === 'rejected'
              ? '❌ Payment was rejected. Please re-submit with a valid UTR number.'
              : '⏳ Payment pending verification. You will receive your QR once verified.'}
          </div>

          <div className="stats-grid" style={{ marginBottom:24 }}>
            <div className="stat-card">
              <div className="stat-icon indigo"><CalendarDays size={22} /></div>
              <div>
                <div className="stat-value">{myRegs.length}</div>
                <div className="stat-label">Events Registered</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><CheckCircle size={22} /></div>
              <div>
                <div className="stat-value">₹{profile?.total_amount || 0}</div>
                <div className="stat-label">Total Amount</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon cyan"><Utensils size={22} /></div>
              <div>
                <div className="stat-value">{profile?.food_opted ? 'Yes' : 'No'}</div>
                <div className="stat-label">Food Add-on</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon indigo"><QrCode size={22} /></div>
              <div>
                <div className="stat-value">{profile?.qr_code || '—'}</div>
                <div className="stat-label">QR Code</div>
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="two-col">
            <div className="card" style={{ cursor:'pointer' }} onClick={() => setActive('events')}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:4 }}>MY EVENTS</div>
                  <div style={{ fontWeight:700, fontSize:'1.1rem' }}>{myRegs.length} registered</div>
                </div>
                <ChevronRight size={20} color="var(--text-muted)" />
              </div>
            </div>
            <div className="card" style={{ cursor:'pointer' }} onClick={() => setActive('payment')}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:4 }}>PAYMENT</div>
                  <div>{statusBadge(profile?.payment_status)}</div>
                </div>
                <ChevronRight size={20} color="var(--text-muted)" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EVENTS */}
      {active === 'events' && (
        <EventsSection events={events} myRegs={myRegs} profile={profile} onRefresh={loadAll} />
      )}

      {/* PAYMENT */}
      {active === 'payment' && (
        <PaymentSection profile={profile} payment={payment} onRefresh={loadAll} />
      )}

      {/* QR CODE */}
      {active === 'qr' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">My QR Code</h1>
            <p className="page-subtitle">Show this at the gate for entry</p>
          </div>
          {profile?.payment_status !== 'verified' ? (
            <div className="alert alert-warning">Your QR code will appear here after payment verification.</div>
          ) : (
            <div style={{ display:'flex', justifyContent:'center', marginTop:24 }}>
              <QRDisplay code={profile?.qr_code} size={220} />
            </div>
          )}
        </div>
      )}

      {/* HISTORY */}
      {active === 'history' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">Entry/Exit History</h1>
          </div>
          {scanHistory.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <h3>No scan history yet</h3>
            </div>
          ) : (
            <div className="card">
              <div className="table-wrap">
                <table className="table">
                  <thead><tr>
                    <th>Type</th><th>Zone</th><th>Result</th><th>Time</th>
                  </tr></thead>
                  <tbody>
                    {scanHistory.map((s, i) => (
                      <tr key={i}>
                        <td><span className={`badge badge-${s.scan_type === 'entry' ? 'success' : s.scan_type === 'exit' ? 'danger' : 'primary'}`}>{s.scan_type}</span></td>
                        <td>{s.zone_name || '—'}</td>
                        <td><span className={`badge badge-${s.scan_result === 'success' ? 'success' : 'danger'}`}>{s.scan_result}</span></td>
                        <td>{new Date(s.scanned_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  )
}

// ── EVENTS SECTION ────────────────────────────────────────────────
function EventsSection({ events, myRegs, profile, onRefresh }) {
  // Guard: registrations may return event_id or id depending on backend join
  const [selected, setSelected] = useState(() =>
    myRegs.map(r => r.event_id ?? r.id).filter(Boolean)
  )
  const [foodOpted, setFoodOpted] = useState(profile?.food_opted || false)
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const totalFee = events.filter(e => selected.includes(e.id)).reduce((s, e) => s + parseFloat(e.fee), 0)
  const total = totalFee + (foodOpted ? 100 : 0)

  const toggle = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])

  const save = async () => {
    setLoading(true)
    setMsg('')
    try {
      await api.post('/user/register-events', { event_ids: selected, food_opted: foodOpted })
      setMsg('Saved! Proceed to payment.')
      onRefresh()
    } catch (err) { setMsg(err.response?.data?.error || 'Error') }
    setLoading(false)
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Select Events</h1>
        <p className="page-subtitle">Choose the events you want to attend</p>
      </div>
      {msg && <div className="alert alert-success">{msg}</div>}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:16, marginBottom:24 }}>
        {events.map(event => (
          <div key={event.id} className="card" style={{ cursor:'pointer', border: selected.includes(event.id) ? '2px solid var(--primary)' : '1px solid var(--border)', position:'relative' }}
            onClick={() => toggle(event.id)}>
            {selected.includes(event.id) && (
              <div style={{ position:'absolute', top:12, right:12, width:24, height:24, background:'var(--primary)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:14 }}>✓</div>
            )}
            <div style={{ marginBottom:8 }}>
              <h3 style={{ fontSize:'1rem', marginBottom:4 }}>{event.name}</h3>
              <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:8 }}>{event.description}</p>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                <span className="badge badge-primary">₹{event.fee}</span>
                <span className="badge badge-neutral">{event.zone_name}</span>
                <span className="badge badge-neutral">{event.event_date}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ maxWidth:460 }}>
        <h3 style={{ marginBottom:16, fontSize:'1rem' }}>Order Summary</h3>
        {selected.length === 0 && <p style={{ color:'var(--text-muted)', marginBottom:12 }}>No events selected</p>}
        {events.filter(e => selected.includes(e.id)).map(e => (
          <div key={e.id} style={{ display:'flex', justifyContent:'space-between', marginBottom:8, fontSize:'0.9rem' }}>
            <span>{e.name}</span><strong>₹{e.fee}</strong>
          </div>
        ))}
        <div style={{ marginTop:16, padding:'12px 0', borderTop:'1px solid var(--border)' }}>
          <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}>
            <input type="checkbox" checked={foodOpted} onChange={e => setFoodOpted(e.target.checked)}
              style={{ width:18, height:18, accentColor:'var(--primary)' }} />
            <div>
              <div style={{ fontWeight:600 }}>Add Food Pack — ₹100</div>
              <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>Includes meals during the fest</div>
            </div>
          </label>
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', fontWeight:700, fontSize:'1.1rem', marginTop:16, paddingTop:12, borderTop:'1px solid var(--border)' }}>
          <span>Total</span><span style={{ color:'var(--primary)' }}>₹{total}</span>
        </div>
        <button className="btn btn-primary btn-full" style={{ marginTop:16 }} onClick={save} disabled={loading || selected.length === 0}>
          {loading ? 'Saving...' : 'Save & Proceed to Payment'}
        </button>
      </div>
    </div>
  )
}

// ── PAYMENT SECTION ────────────────────────────────────────────────
function PaymentSection({ profile, payment, onRefresh }) {
  const [utr, setUtr] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [showUPI, setShowUPI] = useState(false)

  const submitPayment = async () => {
    if (!utr.trim()) return setMsg('Enter UTR number')
    setLoading(true)
    setMsg('')
    try {
      await api.post('/user/payment', { utr_number: utr })
      setMsg('Payment submitted! Awaiting verification.')
      onRefresh()
    } catch (err) { setMsg(err.response?.data?.error || 'Error') }
    setLoading(false)
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Payment</h1>
        <p className="page-subtitle">Complete your fest registration payment</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, maxWidth:800 }}>
        <div className="card">
          <h3 style={{ marginBottom:16, fontSize:'1rem' }}>Payment Details</h3>
          <div style={{ fontSize:'2rem', fontWeight:800, color:'var(--primary)', marginBottom:4 }}>₹{profile?.total_amount || 0}</div>
          <p style={{ color:'var(--text-muted)', fontSize:'0.85rem', marginBottom:20 }}>Total amount due</p>

          <button className="btn btn-secondary btn-full" onClick={() => setShowUPI(v => !v)}>
            📱 View UPI Payment QR
          </button>

          {showUPI && (
            <div className="upi-qr-wrapper" style={{ marginTop:16 }}>
              <div style={{ fontSize:'1.2rem', fontWeight:700, color:'#065F46', marginBottom:8 }}>Scan & Pay</div>
              <div style={{ background:'#fff', padding:16, borderRadius:12, display:'inline-block', margin:'0 auto', border:'1px solid var(--success-border)' }}>
                {/* Static UPI QR placeholder */}
                <div style={{ width:160, height:160, background:'linear-gradient(135deg,#4F46E5,#06B6D4)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:'0.7rem', textAlign:'center', padding:8 }}>
                  UPI QR<br/>Place your UPI QR image here
                </div>
              </div>
              <p style={{ marginTop:10, fontSize:'0.8rem', color:'var(--text-muted)' }}>
                 UPI ID: ignite2026@upi · Pay exactly ₹{profile?.total_amount}
              </p>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom:8, fontSize:'1rem' }}>Submit UTR / Reference</h3>
          <p style={{ color:'var(--text-muted)', fontSize:'0.85rem', marginBottom:16 }}>
            After payment, enter the UTR/transaction reference number from your bank app.
          </p>
          {msg && <div className={`alert ${msg.includes('submitted') ? 'alert-success' : 'alert-danger'}`}>{msg}</div>}
          {payment?.status === 'verified' ? (
            <div className="alert alert-success">
              ✅ Payment verified! <strong>{payment.utr_number}</strong>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label">UTR / Reference Number</label>
                <input className="form-input" value={utr} onChange={e => setUtr(e.target.value)}
                  placeholder="e.g. 123456789012" />
              </div>
              {payment && <div className="alert alert-warning" style={{ marginBottom:12 }}>Previous: <strong>{payment.utr_number}</strong> — {payment.status}</div>}
              <button className="btn btn-primary btn-full" onClick={submitPayment} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Payment Proof'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
