import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import QRScanner from '../../components/QRScanner'
import QRDisplay from '../../components/QRDisplay'
import api from '../../utils/api'
import { useSocket } from '../../context/SocketContext'
import { QrCode, Scan, Clock, MapPin } from 'lucide-react'

export default function VolunteerDashboard() {
  const [active, setActive] = useState('dashboard')
  const [profile, setProfile] = useState(null)
  const [events, setEvents] = useState([])
  const [stalls, setStalls] = useState([])
  const [assignments, setAssignments] = useState([])
  const [history, setHistory] = useState([])
  const [scanResult, setScanResult] = useState(null)
  const [scanMode, setScanMode] = useState('entry')
  const [selectedZone, setSelectedZone] = useState('')
  const [selectedEvent, setSelectedEvent] = useState('')
  const [selectedStall, setSelectedStall] = useState('')
  const [zones, setZones] = useState([])
  const { emit } = useSocket()

  useEffect(() => { loadProfile(); loadEvents() }, [])

  const loadProfile = async () => {
    try { const { data } = await api.get('/volunteer/profile'); setProfile(data) } catch (_) {}
  }

  const loadEvents = async () => {
    try {
      const [e, a, z, s] = await Promise.all([
        api.get('/volunteer/events'),
        api.get('/volunteer/assignments'),
        api.get('/zones'),
        api.get('/volunteer/stalls'),
      ])
      setEvents(e.data)
      setAssignments(a.data)
      setZones(z.data)
      setStalls(s.data)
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
    try {
      const payload = isFood
        ? { qr_code: code, scan_type: 'food', stall_id: selectedStall }
        : { qr_code: code, scan_type: scanMode, zone_id: selectedZone, event_id: selectedEvent || undefined }

      const { data } = await api.post('/scan', payload)
      setScanResult({ type: data.result === 'success' ? 'success' : data.result === 'already_inside' ? 'warning' : 'error', data })

      // emit socket for real-time updates
      emit('scan_done', { zone_id: selectedZone })
    } catch (err) {
      setScanResult({ type:'error', message: err.response?.data?.message || 'Scan error' })
    }
  }

  const SCAN_MODES = profile?.domain === 'food'
    ? [{ key:'food', label:'Food Redemption' }]
    : [{ key:'entry', label:'Entry' }, { key:'exit', label:'Exit' }, { key:'event', label:'Event Check-in' }]

  const resultColor = { success: 'var(--success)', error: 'var(--danger)', warning: 'var(--warning)', already_redeemed: 'var(--warning)', zone_full: 'var(--danger)' }

  return (
    <DashboardLayout activeKey={active} onNavigate={navigate} title="Volunteer Dashboard">

      {/* DASHBOARD */}
      {active === 'dashboard' && profile && (
        <div>
          <div className="page-header">
            <h1 className="page-title">Welcome, {profile.name?.split(' ')[0]}! 🙋</h1>
            <p className="page-subtitle">{profile.domain} volunteer · {profile.category}</p>
          </div>

          <div className="stats-grid" style={{ marginBottom:24 }}>
            <div className="stat-card">
              <div className="stat-icon indigo"><QrCode size={22}/></div>
              <div><div className="stat-value">{profile.qr_code || '—'}</div><div className="stat-label">Your QR Code</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><MapPin size={22}/></div>
              <div><div className="stat-value">{assignments.length}</div><div className="stat-label">Assignments</div></div>
            </div>
          </div>

          {profile.qr_code && (
            <div className="card" style={{ marginBottom:20, textAlign:'center' }}>
              <h3 style={{ marginBottom:16, fontSize:'1rem' }}>Your Volunteer QR</h3>
              <QRDisplay code={profile.qr_code} size={160} />
            </div>
          )}

          <div className="card">
            <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate('scanner')}>
              <Scan size={20} /> Start Scanning
            </button>
          </div>
        </div>
      )}

      {/* SCANNER — Mobile Optimized */}
      {active === 'scanner' && (
        <div className="scanner-page" style={{ padding:0 }}>
          <div className="scanner-header">
            <QrCode size={22} color="var(--primary)" />
            <div>
              <div style={{ fontWeight:700 }}>QR Scanner</div>
              <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{profile?.domain} volunteer</div>
            </div>
          </div>
          <div className="scanner-container">
            {/* Mode selector */}
            <div className="scan-mode-selector" style={{ marginBottom:16 }}>
              {SCAN_MODES.map(m => (
                <button key={m.key} className={`scan-mode-btn${scanMode === m.key ? ' active' : ''}`}
                  onClick={() => setScanMode(m.key)}>{m.label}</button>
              ))}
            </div>

            {/* Zone/Event selector */}
            {scanMode !== 'food' && (
              <div style={{ marginBottom:16 }}>
                <select className="form-select" value={selectedZone} onChange={e => setSelectedZone(e.target.value)}>
                  <option value="">— Select Zone —</option>
                  {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              </div>
            )}
            {scanMode === 'event' && (
              <div style={{ marginBottom:16 }}>
                <select className="form-select" value={selectedEvent} onChange={e => setSelectedEvent(e.target.value)}>
                  <option value="">— Select Event —</option>
                  {events.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
            )}
            {scanMode === 'food' && (
              <div style={{ marginBottom:16 }}>
                <select className="form-select" value={selectedStall} onChange={e => setSelectedStall(e.target.value)}>
                  <option value="">— Select Stall —</option>
                  {stalls.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}

            <QRScanner onScan={handleScan} />

            {scanResult && (
              <div className={`scan-result ${scanResult.type}`} style={{ marginTop:20 }}>
                {scanResult.type === 'success' ? (
                  <div>
                    <div style={{ fontWeight:700, fontSize:'1.2rem', color:'var(--success)', marginBottom:8 }}>✅ Success</div>
                    {scanResult.data?.user && (
                      <>
                        <div style={{ fontSize:'1.1rem', fontWeight:600 }}>{scanResult.data.user.name}</div>
                        <div style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>{scanResult.data.user.college}</div>
                        <div style={{ marginTop:10, display:'flex', gap:6, flexWrap:'wrap' }}>
                          {scanResult.data.user.events?.map(e => <span key={e} className="badge badge-primary">{e}</span>)}
                          {scanResult.data.user.food_opted && <span className="badge badge-success">🍱 Food</span>}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div>
                    <div style={{ fontWeight:700, fontSize:'1.1rem', color: resultColor[scanResult.data?.result] || 'var(--danger)', marginBottom:6 }}>
                      {scanResult.type === 'warning' ? '⚠️' : '❌'} {scanResult.data?.message || scanResult.message}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* HISTORY */}
      {active === 'history' && (
        <div>
          <div className="page-header"><h1 className="page-title">Scan History</h1></div>
          {history.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No scans yet</h3></div>
          ) : (
            <div className="card">
              <div className="activity-feed">
                {history.map((s, i) => (
                  <div key={i} className={`activity-item ${s.scan_type}`}>
                    <span>{s.scan_type === 'entry' ? '🟢' : s.scan_type === 'exit' ? '🔴' : '🔵'}</span>
                    <div style={{ flex:1, fontSize:'0.85rem' }}>
                      <div><strong>{s.user_name || s.qr_code}</strong> · {s.scan_type}</div>
                      <div style={{ color:'var(--text-muted)' }}>{s.zone_name} · {new Date(s.scanned_at).toLocaleString()}</div>
                    </div>
                    <span className={`badge badge-${s.scan_result === 'success' ? 'success' : 'warning'}`}>{s.scan_result}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  )
}
