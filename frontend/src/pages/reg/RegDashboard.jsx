import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import QRScanner from '../../components/QRScanner'
import api from '../../utils/api'
import { Users, CheckCircle, Clock, XCircle, QrCode } from 'lucide-react'

export default function RegDashboard() {
  const [active, setActive] = useState('dashboard')
  const [registrations, setRegistrations] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [scanResult, setScanResult] = useState(null)
  const [msg, setMsg] = useState('')

  useEffect(() => { loadStats(); loadRegs() }, [])

  const loadStats = async () => {
    try { const { data } = await api.get('/reg/stats'); setStats(data) } catch (_) {}
  }

  const loadRegs = async () => {
    setLoading(true)
    try { const { data } = await api.get('/reg/registrations'); setRegistrations(data) }
    catch (_) {}
    setLoading(false)
  }

  const verify = async (paymentId) => {
    try {
      await api.put(`/reg/payments/${paymentId}/verify`)
      setMsg('✅ Payment verified and QR assigned!')
      loadRegs(); loadStats()
    } catch (err) { setMsg('❌ ' + (err.response?.data?.error || 'Error')) }
  }

  const reject = async (paymentId) => {
    const notes = prompt('Reason for rejection (optional):') || ''
    try {
      await api.put(`/reg/payments/${paymentId}/reject`, { notes })
      setMsg('Payment rejected')
      loadRegs(); loadStats()
    } catch (err) { setMsg('Error: ' + err.response?.data?.error) }
  }

  const handleScan = async (code) => {
    try {
      const { data } = await api.post('/reg/scan', { code })
      setScanResult({ type: 'success', data })
    } catch (err) {
      setScanResult({ type: 'error', message: err.response?.data?.error || 'Scan failed' })
    }
  }

  const navigate = (key) => { setActive(key); setScanResult(null); setMsg('') }

  const statusBadge = (status) => {
    if (status === 'verified') return <span className="badge badge-success">✓ Verified</span>
    if (status === 'rejected') return <span className="badge badge-danger">✗ Rejected</span>
    return <span className="badge badge-warning">⏳ Pending</span>
  }

  return (
    <DashboardLayout activeKey={active} onNavigate={navigate} title="Registration Manager">

      {/* DASHBOARD */}
      {active === 'dashboard' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">Registration Overview</h1>
            <p className="page-subtitle">Manage participant payments and QR assignments</p>
          </div>
          {stats && (
            <div className="stats-grid" style={{ marginBottom:24 }}>
              <div className="stat-card"><div className="stat-icon green"><CheckCircle size={22}/></div><div><div className="stat-value">{stats.verifiedToday}</div><div className="stat-label">Verified Today</div></div></div>
              <div className="stat-card"><div className="stat-icon amber"><Clock size={22}/></div><div><div className="stat-value">{stats.pending}</div><div className="stat-label">Pending</div></div></div>
              <div className="stat-card"><div className="stat-icon red"><XCircle size={22}/></div><div><div className="stat-value">{stats.rejected}</div><div className="stat-label">Rejected</div></div></div>
            </div>
          )}
          <div className="card">
            <div style={{ display:'flex', gap:10 }}>
              <button className="btn btn-primary" onClick={() => navigate('registrations')}>View All Registrations →</button>
              <button className="btn btn-secondary" onClick={() => navigate('scanner')}>📷 Open Gate Scanner</button>
            </div>
          </div>
        </div>
      )}

      {/* REGISTRATIONS */}
      {active === 'registrations' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">All Registrations</h1>
            <button className="btn btn-ghost btn-sm" onClick={loadRegs}>↻ Refresh</button>
          </div>
          {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-danger'}`} style={{ marginBottom:16 }}>{msg}</div>}
          {loading ? <div className="loading-center"><div className="spinner spinner-lg" /></div> : (
            <div className="card">
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Name</th><th>College</th><th>Events</th><th>Food</th><th>Amount</th><th>UTR</th><th>Status</th><th>QR</th><th>Actions</th></tr></thead>
                  <tbody>
                    {registrations.map(r => (
                      <tr key={r.id}>
                        <td>
                          <div style={{ fontWeight:600 }}>{r.name}</div>
                          <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{r.email}</div>
                        </td>
                        <td style={{ fontSize:'0.85rem' }}>{r.college}</td>
                        <td style={{ fontSize:'0.82rem' }}>{Array.isArray(r.events) ? r.events.join(', ') : '—'}</td>
                        <td><span className={`badge badge-${r.food_opted ? 'success' : 'neutral'}`}>{r.food_opted ? '✓' : '✗'}</span></td>
                        <td style={{ fontWeight:600 }}>₹{r.total_amount}</td>
                        <td><code style={{ fontSize:'0.78rem' }}>{r.utr_number || '—'}</code></td>
                        <td>{statusBadge(r.payment_status)}</td>
                        <td><code style={{ fontSize:'0.78rem' }}>{r.qr_code || '—'}</code></td>
                        <td>
                          {r.payment_status === 'pending' && r.utr_number && (
                            <div style={{ display:'flex', gap:6 }}>
                              <button className="btn btn-success btn-sm" onClick={() => verify(r.payment_id)}>✓</button>
                              <button className="btn btn-danger btn-sm" onClick={() => reject(r.payment_id)}>✗</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* GATE SCANNER */}
      {active === 'scanner' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">Gate Scanner</h1>
            <p className="page-subtitle">Scan participant QR codes at entry</p>
          </div>
          <div style={{ maxWidth: 480 }}>
            <div className="scanner-container">
              <QRScanner onScan={handleScan} />
            </div>
            {scanResult && (
              <div className={`scan-result ${scanResult.type === 'success' ? 'success' : 'error'}`}>
                {scanResult.type === 'success' ? (
                  <div>
                    <div style={{ fontWeight:700, fontSize:'1.1rem', marginBottom:8, color:'var(--success)' }}>✅ Valid Participant</div>
                    <div><strong>{scanResult.data.user?.name}</strong></div>
                    <div style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>{scanResult.data.user?.college}</div>
                    <div style={{ marginTop:8, display:'flex', gap:6, flexWrap:'wrap' }}>
                      {scanResult.data.user?.events?.map(e => <span key={e} className="badge badge-primary">{e}</span>)}
                      {scanResult.data.user?.food_opted && <span className="badge badge-success">🍱 Food</span>}
                    </div>
                  </div>
                ) : (
                  <div style={{ color:'var(--danger)', fontWeight:600 }}>❌ {scanResult.message}</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
