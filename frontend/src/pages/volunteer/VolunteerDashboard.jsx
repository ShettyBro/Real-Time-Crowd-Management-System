import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import QRScanner from '../../components/QRScanner'
import api from '../../utils/api'
import { useSocket } from '../../context/SocketContext'
import { QrCode, ScanLine, Clock, MapPin, ShieldCheck, AlertTriangle } from 'lucide-react'

/* ─── derive allowed scan modes from volunteer profile ─────── */
function getAllowedModes(profile) {
  if (!profile) return []
  if (profile.domain === 'food') return [{ key: 'food', label: '🍱 Food Redemption' }]
  // registration domain
  const t = profile.scan_type
  if (t === 'entry') return [{ key: 'entry', label: '🟢 Entry' }]
  if (t === 'exit')  return [{ key: 'exit',  label: '🔴 Exit' }]
  if (t === 'both')  return [{ key: 'entry', label: '🟢 Entry' }, { key: 'exit', label: '🔴 Exit' }]
  // no scan_type set (Floor Management, Helpdesk etc.) → no scanner access
  return []
}

export default function VolunteerDashboard() {
  const [active, setActive]         = useState('dashboard')
  const [profile, setProfile]       = useState(null)
  const [history, setHistory]       = useState([])
  const [stalls, setStalls]         = useState([])
  const [scanResult, setScanResult] = useState(null)
  const [scanMode, setScanMode]     = useState(null)
  const [selectedStall, setSelectedStall] = useState('')
  const { emit } = useSocket()

  useEffect(() => { loadProfile() }, [])

  const loadProfile = async () => {
    try {
      const { data } = await api.get('/volunteer/profile')
      setProfile(data)
      const modes = getAllowedModes(data)
      if (modes.length > 0) setScanMode(modes[0].key)
      // load stalls only for food volunteers
      if (data?.domain === 'food') {
        const s = await api.get('/volunteer/stalls')
        setStalls(s.data)
      }
    } catch (_) {}
  }

  const loadHistory = async () => {
    try { const { data } = await api.get('/volunteer/scan-history'); setHistory(data) } catch (_) {}
  }

  const navigate = (key) => {
    setActive(key); setScanResult(null)
    if (key === 'history') loadHistory()
  }

  const handleScan = async (code) => {
    const isFood = profile?.domain === 'food'
    // enforce: only allowed scan types
    const allowed = getAllowedModes(profile).map(m => m.key)
    if (!allowed.includes(scanMode)) {
      setScanResult({ type: 'error', message: 'You are not authorised to perform this scan type.' })
      return
    }

    try {
      const payload = isFood
        ? { qr_code: code, scan_type: 'food', stall_id: selectedStall }
        : { qr_code: code, scan_type: scanMode, zone_name: profile?.assigned_zone_name }

      const { data } = await api.post('/scan', payload)
      setScanResult({
        type: data.result === 'success' ? 'success' : data.result === 'already_inside' ? 'warning' : 'error',
        data,
      })
      emit('scan_done', { zone_name: profile?.assigned_zone_name })
    } catch (err) {
      setScanResult({ type: 'error', message: err.response?.data?.message || 'Scan error' })
    }
  }

  const allowedModes = getAllowedModes(profile)
  const canScan = allowedModes.length > 0

  return (
    <DashboardLayout activeKey={active} onNavigate={navigate} title="Volunteer Dashboard">

      {/* ── DASHBOARD ── */}
      {active === 'dashboard' && profile && (
        <div>
          <div className="page-header">
            <h1 className="page-title">Welcome, {profile.name?.split(' ')[0]}! 🙋</h1>
            <p className="page-subtitle">IGNITE 2026 · Volunteer Dashboard</p>
          </div>

          {/* Profile card */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginBottom: 24 }}>
            <div className="stat-card">
              <div className="stat-icon indigo"><ShieldCheck size={22} /></div>
              <div>
                <div className="stat-value" style={{ fontSize: '1rem', textTransform: 'capitalize' }}>{profile.domain}</div>
                <div className="stat-label">Domain</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon cyan"><QrCode size={22} /></div>
              <div>
                <div className="stat-value" style={{ fontSize: '0.95rem' }}>{profile.category || '—'}</div>
                <div className="stat-label">Role</div>
              </div>
            </div>
            {profile.assigned_zone_name && (
              <div className="stat-card">
                <div className="stat-icon green"><MapPin size={22} /></div>
                <div>
                  <div className="stat-value" style={{ fontSize: '0.95rem' }}>{profile.assigned_zone_name}</div>
                  <div className="stat-label">Assigned Gate</div>
                </div>
              </div>
            )}
            <div className="stat-card">
              <div className={`stat-icon ${canScan ? 'green' : 'amber'}`}>
                <ScanLine size={22} />
              </div>
              <div>
                <div className="stat-value" style={{ fontSize: '0.95rem' }}>
                  {profile.scan_type === 'entry' ? 'Entry Only'
                    : profile.scan_type === 'exit' ? 'Exit Only'
                    : profile.scan_type === 'both' ? 'Entry + Exit'
                    : profile.scan_type === 'food' ? 'Food Scan'
                    : 'No Scanner'}
                </div>
                <div className="stat-label">Scanner Access</div>
              </div>
            </div>
          </div>

          {/* Scanner access info */}
          {canScan ? (
            <div style={{ background: '#F0FDF4', border: '1.5px solid #BBF7D0', borderRadius: 14, padding: '16px 20px', marginBottom: 20 }}>
              <div style={{ fontWeight: 700, color: '#15803D', marginBottom: 4 }}>✅ You are authorised to scan</div>
              <div style={{ fontSize: '0.85rem', color: '#15803D' }}>
                {profile.domain === 'food' && 'You can redeem food for participants at your assigned stall.'}
                {profile.domain === 'registration' && profile.scan_type === 'entry' && `You can scan participant Entry${profile.assigned_zone_name ? ` at ${profile.assigned_zone_name}` : ''}.`}
                {profile.domain === 'registration' && profile.scan_type === 'exit'  && `You can scan participant Exit${profile.assigned_zone_name ? ` at ${profile.assigned_zone_name}` : ''}.`}
                {profile.domain === 'registration' && profile.scan_type === 'both'  && `You can scan Entry & Exit${profile.assigned_zone_name ? ` at ${profile.assigned_zone_name}` : ''}.`}
              </div>
            </div>
          ) : (
            <div style={{ background: '#FFFBEB', border: '1.5px solid #FDE68A', borderRadius: 14, padding: '16px 20px', marginBottom: 20, display: 'flex', gap: 12 }}>
              <AlertTriangle size={20} color="#92400E" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, color: '#92400E' }}>No Scanner Access</div>
                <div style={{ fontSize: '0.85rem', color: '#92400E' }}>
                  Your role ({profile.category}) does not require QR scanning. You'll be assigned duties separately.
                </div>
              </div>
            </div>
          )}

          {canScan && (
            <div className="card">
              <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate('scanner')}>
                <ScanLine size={20} /> Open Scanner
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── SCANNER ── */}
      {active === 'scanner' && (
        <div className="scanner-page" style={{ padding: 0 }}>
          <div className="scanner-header">
            <QrCode size={22} color="var(--primary)" />
            <div>
              <div style={{ fontWeight: 700 }}>QR Scanner</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {profile?.category} · {profile?.assigned_zone_name || profile?.domain}
              </div>
            </div>
          </div>

          <div className="scanner-container">
            {!canScan ? (
              <div className="alert alert-warning">
                <AlertTriangle size={16} />
                You are not authorised to scan. Contact your admin.
              </div>
            ) : (
              <>
                {/* Mode selector — only show tabs the volunteer is allowed */}
                {allowedModes.length > 1 && (
                  <div className="scan-mode-selector" style={{ marginBottom: 16 }}>
                    {allowedModes.map(m => (
                      <button key={m.key} className={`scan-mode-btn${scanMode === m.key ? ' active' : ''}`}
                        onClick={() => { setScanMode(m.key); setScanResult(null) }}>
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Single mode label if only one */}
                {allowedModes.length === 1 && (
                  <div style={{
                    background: 'var(--primary-bg)', border: '1.5px solid var(--primary-border)',
                    borderRadius: 10, padding: '8px 14px', marginBottom: 14,
                    fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)', textAlign: 'center',
                  }}>
                    {allowedModes[0].label} Scan
                    {profile?.assigned_zone_name && <> · {profile.assigned_zone_name}</>}
                  </div>
                )}

                {/* Stall selector for food volunteers */}
                {profile?.domain === 'food' && (
                  <div style={{ marginBottom: 16 }}>
                    <select className="form-select" value={selectedStall}
                      onChange={e => setSelectedStall(e.target.value)}>
                      <option value="">— Select Food Stall —</option>
                      {stalls.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                )}

                <QRScanner onScan={handleScan} />

                {scanResult && (
                  <div className={`scan-result ${scanResult.type}`} style={{ marginTop: 20 }}>
                    {scanResult.type === 'success' ? (
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--success)', marginBottom: 8 }}>
                          ✅ {scanMode === 'entry' ? 'Entry Allowed' : scanMode === 'exit' ? 'Exit Confirmed' : 'Food Redeemed'}
                        </div>
                        {scanResult.data?.user && (
                          <>
                            <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{scanResult.data.user.name}</div>
                            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              {scanResult.data.user.events?.map(e => <span key={e} className="badge badge-primary">{e}</span>)}
                              {scanResult.data.user.food_opted && <span className="badge badge-success">🍱 Food</span>}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1.1rem', color: scanResult.type === 'warning' ? 'var(--warning)' : 'var(--danger)', marginBottom: 4 }}>
                          {scanResult.type === 'warning' ? '⚠️' : '❌'} {scanResult.data?.message || scanResult.message}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ── HISTORY ── */}
      {active === 'history' && (
        <div>
          <div className="page-header"><h1 className="page-title">Scan History</h1></div>
          {history.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No scans yet</h3></div>
          ) : (
            <div className="card">
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Type</th><th>Name</th><th>Zone</th><th>Result</th><th>Time</th></tr></thead>
                  <tbody>{history.map((s, i) => (
                    <tr key={i}>
                      <td><span className={`badge badge-${s.scan_type === 'entry' ? 'success' : s.scan_type === 'exit' ? 'danger' : 'primary'}`}>{s.scan_type}</span></td>
                      <td style={{ fontWeight: 600 }}>{s.user_name || '—'}</td>
                      <td>{s.zone_name || '—'}</td>
                      <td><span className={`badge badge-${s.scan_result === 'success' ? 'success' : 'warning'}`}>{s.scan_result}</span></td>
                      <td style={{ fontSize: '0.82rem' }}>{new Date(s.scanned_at).toLocaleString()}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  )
}
