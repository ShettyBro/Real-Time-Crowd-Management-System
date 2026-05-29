import { useState, useEffect, useCallback } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import { useSocket } from '../../context/SocketContext'
import api from '../../utils/api'
import { Users, CalendarDays, MapPin, Shield, Bell, AlertTriangle, CheckCircle, Zap, Plus, Edit2, Trash2, UserCheck, X } from 'lucide-react'

export default function AdminDashboard() {
  const [active, setActive] = useState('dashboard')
  const [stats, setStats] = useState(null)
  const [zones, setZones] = useState([])
  const [events, setEvents] = useState([])
  const [users, setUsers] = useState([])
  const [volunteers, setVolunteers] = useState([])
  const [regManagers, setRegManagers] = useState([])
  const [foodManagers, setFoodManagers] = useState([])
  const [scanLogs, setScanLogs] = useState([])
  const [alerts, setAlerts] = useState([])
  const [liveZones, setLiveZones] = useState([])
  const [scanFeed, setScanFeed] = useState([])
  const [qrStats, setQrStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const { on, off, emit } = useSocket()

  useEffect(() => {
    loadStats()
    loadZones()
  }, [])

  // Live socket updates
  useEffect(() => {
    const zoneUpdate = (data) => setLiveZones(z => z.map(zone => zone.id === data.id ? { ...zone, ...data } : zone))
    const scanActivity = (data) => setScanFeed(f => [data, ...f].slice(0, 20))
    const zoneAlert = (data) => setAlerts(a => [{ id: Date.now(), ...data, created_at: new Date() }, ...a].slice(0, 20))
    on('zone_update', zoneUpdate)
    on('scan_activity', scanActivity)
    on('zone_alert', zoneAlert)
    return () => { off('zone_update', zoneUpdate); off('scan_activity', scanActivity); off('zone_alert', zoneAlert) }
  }, [on, off])

  const loadStats = async () => {
    try { const { data } = await api.get('/admin/dashboard'); setStats(data) } catch (_) {}
  }

  const loadZones = async () => {
    try {
      const [z, live] = await Promise.all([
        api.get('/admin/zones'),
        api.get('/admin/crowd/live'),
      ])
      setZones(z.data)
      setLiveZones(live.data)
    } catch (_) {}
  }

  const navigate = (key) => {
    setActive(key)
    if (key === 'crowd') { emit('get_crowd_live'); emit('get_recent_scans') }
    if (key === 'participants') loadData('users')
    if (key === 'volunteers') loadData('volunteers')
    if (key === 'events') loadData('events')
    if (key === 'reg-managers') loadData('regManagers')
    if (key === 'food-managers') loadData('foodManagers')
    if (key === 'scan-logs') loadData('scanLogs')
    if (key === 'qr-pool') loadData('qrPool')
  }

  const loadData = async (type) => {
    setLoading(true)
    try {
      if (type === 'users')       { const {data} = await api.get('/admin/users');        setUsers(data) }
      if (type === 'volunteers')  { const {data} = await api.get('/admin/volunteers');   setVolunteers(data) }
      if (type === 'events')      { const {data} = await api.get('/admin/events');       setEvents(data) }
      if (type === 'regManagers') { const {data} = await api.get('/admin/reg-managers'); setRegManagers(data) }
      if (type === 'foodManagers'){ const {data} = await api.get('/admin/food-managers'); setFoodManagers(data) }
      if (type === 'scanLogs')    { const {data} = await api.get('/admin/scan-logs');    setScanLogs(data) }
      if (type === 'qrPool')      { const {data} = await api.get('/admin/qr-pool');      setQrStats(data) }
    } catch (_) {}
    setLoading(false)
  }

  const approveVol = async (id) => {
    try { await api.put(`/admin/volunteers/${id}/approve`); loadData('volunteers') } catch (err) { alert(err.response?.data?.error || 'Error') }
  }
  const rejectVol = async (id) => {
    try { await api.put(`/admin/volunteers/${id}/reject`); loadData('volunteers') } catch (_) {}
  }

  const statusBadge = (status) => {
    if (status === 'approved' || status === 'verified') return <span className="badge badge-success">{status}</span>
    if (status === 'rejected') return <span className="badge badge-danger">{status}</span>
    return <span className="badge badge-warning">{status}</span>
  }

  return (
    <DashboardLayout activeKey={active} onNavigate={navigate} title="Admin Dashboard">

      {/* DASHBOARD */}
      {active === 'dashboard' && stats && (
        <div>
          <div className="page-header">
            <h1 className="page-title">System Overview</h1>
            <p className="page-subtitle">IGNITE 2026 · Live event management dashboard</p>
          </div>
          <div className="stats-grid" style={{ marginBottom:24 }}>
            <div className="stat-card"><div className="stat-icon indigo"><Users size={22}/></div><div><div className="stat-value">{stats.totalUsers}</div><div className="stat-label">Participants</div></div></div>
            <div className="stat-card"><div className="stat-icon cyan"><UserCheck size={22}/></div><div><div className="stat-value">{stats.totalVolunteers}</div><div className="stat-label">Volunteers</div></div></div>
            <div className="stat-card"><div className="stat-icon amber"><Bell size={22}/></div><div><div className="stat-value">{stats.pendingPayments}</div><div className="stat-label">Pending Payments</div></div></div>
            <div className="stat-card"><div className="stat-icon green"><CalendarDays size={22}/></div><div><div className="stat-value">{stats.activeEvents}</div><div className="stat-label">Active Events</div></div></div>
          </div>

          {/* Zone live preview */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><Zap size={18} color="var(--primary)" /> Live Zones</div>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('crowd')}>Full View →</button>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:12 }}>
              {liveZones.map(z => {
                const pct = z.percentage || 0
                const cls = pct >= 100 ? 'red' : pct >= 80 ? 'yellow' : 'green'
                return (
                  <div key={z.id} className={`zone-card${pct >= 100 ? ' zone-danger' : pct >= 80 ? ' zone-warning' : ''}`}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                      <strong style={{ fontSize:'0.9rem' }}>{z.name}</strong>
                      <span className={`badge badge-${pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : 'success'}`}>{pct}%</span>
                    </div>
                    <div className="capacity-bar"><div className={`capacity-fill ${cls}`} style={{ width:`${Math.min(pct,100)}%` }} /></div>
                    <div style={{ marginTop:6, fontSize:'0.78rem', color:'var(--text-muted)' }}>{z.current_count} / {z.max_capacity}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* LIVE CROWD */}
      {active === 'crowd' && (
        <LiveCrowdView liveZones={liveZones} scanFeed={scanFeed} alerts={alerts} onRefresh={() => { emit('get_crowd_live'); loadZones() }} />
      )}

      {/* EVENTS */}
      {active === 'events' && (
        <EventsManager events={events} zones={zones} onRefresh={() => loadData('events')} />
      )}

      {/* ZONES */}
      {active === 'zones' && (
        <ZonesManager zones={zones} onRefresh={loadZones} />
      )}

      {/* PARTICIPANTS */}
      {active === 'participants' && (
        <div>
          <div className="page-header"><h1 className="page-title">All Participants</h1></div>
          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Name</th><th>Email</th><th>College</th><th>Events</th><th>Payment</th><th>QR</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td style={{ color:'var(--text-muted)' }}>{u.email}</td>
                      <td>{u.college}</td>
                      <td>—</td>
                      <td>{statusBadge(u.payment_status)}</td>
                      <td><code style={{ fontSize:'0.8rem' }}>{u.qr_code || '—'}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REG MANAGERS */}
      {active === 'reg-managers' && (
        <ManagerManager type="reg" managers={regManagers} onRefresh={() => loadData('regManagers')} />
      )}

      {/* FOOD MANAGERS */}
      {active === 'food-managers' && (
        <ManagerManager type="food" managers={foodManagers} onRefresh={() => loadData('foodManagers')} />
      )}

      {/* VOLUNTEERS */}
      {active === 'volunteers' && (
        <VolunteersManager
          volunteers={volunteers}
          onRefresh={() => loadData('volunteers')}
        />
      )}

      {/* SCAN LOGS */}
      {active === 'scan-logs' && (
        <div>
          <div className="page-header"><h1 className="page-title">Scan Logs</h1></div>
          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>QR</th><th>User</th><th>Zone</th><th>Type</th><th>Result</th><th>Time</th></tr></thead>
                <tbody>
                  {scanLogs.map(s => (
                    <tr key={s.id}>
                      <td><code>{s.qr_code}</code></td>
                      <td>{s.user_name || '—'}</td>
                      <td>{s.zone_name || '—'}</td>
                      <td><span className={`badge badge-${s.scan_type === 'entry' ? 'success' : s.scan_type === 'exit' ? 'danger' : 'primary'}`}>{s.scan_type}</span></td>
                      <td><span className={`badge badge-${s.scan_result === 'success' ? 'success' : 'warning'}`}>{s.scan_result}</span></td>
                      <td style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>{new Date(s.scanned_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* QR POOL */}
      {active === 'qr-pool' && qrStats && (
        <div>
          <div className="page-header"><h1 className="page-title">QR Code Pool</h1></div>
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-icon green"><Shield size={22}/></div><div><div className="stat-value">{qrStats.total}</div><div className="stat-label">Total QR Codes</div></div></div>
            <div className="stat-card"><div className="stat-icon cyan"><Shield size={22}/></div><div><div className="stat-value">{qrStats.unassigned}</div><div className="stat-label">Available</div></div></div>
            <div className="stat-card"><div className="stat-icon indigo"><Shield size={22}/></div><div><div className="stat-value">{qrStats.assigned}</div><div className="stat-label">Assigned</div></div></div>
            <div className="stat-card"><div className="stat-icon amber"><Shield size={22}/></div><div><div className="stat-value">{qrStats.used}</div><div className="stat-label">Used</div></div></div>
          </div>
          <div className="card" style={{ marginTop:24 }}>
            <div className="capacity-bar" style={{ height:20 }}>
              <div className="capacity-fill green" style={{ width:`${(qrStats.unassigned/qrStats.total)*100}%`, background:'var(--success)' }} />
            </div>
            <p style={{ marginTop:12, color:'var(--text-muted)', fontSize:'0.9rem' }}>
              {qrStats.unassigned} codes available of {qrStats.total} total
            </p>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

// ── VOLUNTEERS MANAGER (full CRUD) ───────────────────────────────
const GATE_ZONES = ['Main Gate','North Gate','South Gate','East Gate','VIP Gate','Stage Gate']
const SCAN_TYPE_OPTIONS = [
  { value: '',      label: 'None (no scanner)' },
  { value: 'entry', label: '🟢 Entry Only' },
  { value: 'exit',  label: '🔴 Exit Only' },
  { value: 'both',  label: '🔵 Entry + Exit' },
  { value: 'food',  label: '🍱 Food Redemption' },
]

function ScanBadge({ type }) {
  if (type === 'entry') return <span className="badge badge-success">🟢 Entry Only</span>
  if (type === 'exit')  return <span className="badge badge-danger">🔴 Exit Only</span>
  if (type === 'both')  return <span className="badge badge-primary">🔵 Entry + Exit</span>
  if (type === 'food')  return <span className="badge badge-warning">🍱 Food</span>
  return <span className="badge badge-neutral">No scan</span>
}

function VolunteersManager({ volunteers, onRefresh }) {
  const [editTarget, setEditTarget] = useState(null)    // volunteer being edited
  const [editForm, setEditForm]     = useState({})
  const [editLoading, setEditLoading] = useState(false)
  const [editMsg, setEditMsg]       = useState('')

  const statusBadge = (s) => {
    if (s === 'approved') return <span className="badge badge-success">Approved</span>
    if (s === 'rejected') return <span className="badge badge-danger">Rejected</span>
    return <span className="badge badge-warning">Pending</span>
  }

  const approve = async (id) => {
    try { await api.put(`/admin/volunteers/${id}/approve`); onRefresh() }
    catch (err) { alert(err.response?.data?.error || 'Approve failed') }
  }
  const reject = async (id) => {
    try { await api.put(`/admin/volunteers/${id}/reject`); onRefresh() } catch (_) {}
  }
  const remove = async (id, name) => {
    if (!window.confirm(`Remove volunteer "${name}"? This cannot be undone.`)) return
    try { await api.delete(`/admin/volunteers/${id}`); onRefresh() }
    catch (err) { alert(err.response?.data?.error || 'Delete failed') }
  }

  const openEdit = (v) => {
    setEditTarget(v)
    setEditForm({ domain: v.domain, category: v.category || '', scan_type: v.scan_type || '', assigned_zone_name: v.assigned_zone_name || '' })
    setEditMsg('')
  }

  const saveEdit = async () => {
    setEditLoading(true); setEditMsg('')
    try {
      await api.put(`/admin/volunteers/${editTarget.id}`, editForm)
      setEditMsg('Saved!')
      onRefresh()
      setTimeout(() => setEditTarget(null), 800)
    } catch (err) { setEditMsg(err.response?.data?.error || 'Save failed') }
    setEditLoading(false)
  }

  const needsZone = ['entry','exit','both'].includes(editForm.scan_type)

  return (
    <div>
      {/* Edit Modal */}
      {editTarget && (
        <div style={{
          position:'fixed', inset:0, zIndex:2000,
          background:'rgba(15,23,42,0.65)', backdropFilter:'blur(4px)',
          display:'flex', alignItems:'center', justifyContent:'center', padding:20,
        }}>
          <div style={{ background:'#fff', borderRadius:18, width:'100%', maxWidth:440, boxShadow:'0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ padding:'20px 24px 0', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div>
                <div style={{ fontWeight:800, fontSize:'1.05rem' }}>Edit Volunteer Access</div>
                <div style={{ color:'var(--text-muted)', fontSize:'0.82rem', marginTop:2 }}>{editTarget.name} · {editTarget.email}</div>
              </div>
              <button onClick={() => setEditTarget(null)} style={{ background:'#F1F5F9', border:'none', borderRadius:8, width:32, height:32, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <X size={15} />
              </button>
            </div>

            <div style={{ padding:'18px 24px 24px' }}>
              {editMsg && <div className={`alert ${editMsg === 'Saved!' ? 'alert-success' : 'alert-danger'}`} style={{ marginBottom:14 }}>{editMsg}</div>}

              <div className="two-col" style={{ marginBottom:14 }}>
                <div className="form-group">
                  <label className="form-label">Domain</label>
                  <select className="form-select" value={editForm.domain}
                    onChange={e => setEditForm(f => ({ ...f, domain: e.target.value }))}>
                    <option value="registration">Registration</option>
                    <option value="food">Food</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input className="form-input" value={editForm.category}
                    onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}
                    placeholder="e.g. Gate Duty" />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom:14 }}>
                <label className="form-label">Scan Access</label>
                <select className="form-select" value={editForm.scan_type}
                  onChange={e => setEditForm(f => ({ ...f, scan_type: e.target.value, assigned_zone_name: '' }))}>
                  {SCAN_TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              {needsZone && (
                <div className="form-group" style={{ marginBottom:14 }}>
                  <label className="form-label">Assigned Gate</label>
                  <select className="form-select" value={editForm.assigned_zone_name}
                    onChange={e => setEditForm(f => ({ ...f, assigned_zone_name: e.target.value }))}>
                    <option value="">— Select Gate —</option>
                    {GATE_ZONES.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              )}

              <div style={{ display:'flex', gap:10, marginTop:4 }}>
                <button onClick={saveEdit} disabled={editLoading} className="btn btn-primary" style={{ flex:1 }}>
                  {editLoading ? 'Saving…' : 'Save Changes'}
                </button>
                <button onClick={() => setEditTarget(null)} className="btn btn-ghost" style={{ flex:1 }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="page-header">
        <h1 className="page-title">Volunteer Applications</h1>
        <p className="page-subtitle">{volunteers.length} total · {volunteers.filter(v => v.status === 'pending').length} pending approval</p>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead><tr>
              <th>Name</th>
              <th>Email</th>
              <th>Domain / Role</th>
              <th>Scan Access</th>
              <th>Gate</th>
              <th>Status</th>
              <th style={{ minWidth:220 }}>Actions</th>
            </tr></thead>
            <tbody>
              {volunteers.map(v => (
                <tr key={v.id}>
                  <td>
                    <strong>{v.name}</strong>
                    {v.phone && <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{v.phone}</div>}
                  </td>
                  <td style={{ color:'var(--text-muted)', fontSize:'0.83rem' }}>{v.email}</td>
                  <td>
                    <span className="badge badge-primary" style={{ textTransform:'capitalize', marginBottom:4, display:'block', width:'fit-content' }}>{v.domain}</span>
                    <span style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{v.category || '—'}</span>
                  </td>
                  <td><ScanBadge type={v.scan_type} /></td>
                  <td style={{ fontSize:'0.83rem' }}>{v.assigned_zone_name || '—'}</td>
                  <td>{statusBadge(v.status)}</td>
                  <td>
                    <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                      {v.status === 'pending' && <>
                        <button className="btn btn-success btn-sm" onClick={() => approve(v.id)}>✓ Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => reject(v.id)}>✗ Reject</button>
                      </>}
                      <button
                        onClick={() => openEdit(v)}
                        style={{ padding:'4px 10px', fontSize:'0.78rem', borderRadius:6, border:'1.5px solid #C7D2FE', background:'#EEF2FF', color:'#4F46E5', fontWeight:600, cursor:'pointer' }}>
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => remove(v.id, v.name)}
                        style={{ padding:'4px 10px', fontSize:'0.78rem', borderRadius:6, border:'1.5px solid #FCA5A5', background:'#FEF2F2', color:'#DC2626', fontWeight:600, cursor:'pointer' }}>
                        🗑 Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {volunteers.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text-muted)', padding:32 }}>
                  No volunteer applications yet
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── LIVE CROWD VIEW ────────────────────────────────────────────────
function LiveCrowdView({ liveZones, scanFeed, alerts, onRefresh }) {
  const totalCount = liveZones.reduce((s, z) => s + parseInt(z.current_count || 0), 0)

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <h1 className="page-title">Live Crowd Dashboard</h1>
          <p className="page-subtitle">Real-time headcount across all zones</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onRefresh}>↻ Refresh</button>
      </div>

      {/* Alerts */}
      {alerts.slice(0, 3).map((a, i) => (
        <div key={i} className={`alert ${a.type === 'capacity_100' ? 'alert-danger' : 'alert-warning'}`}>
          <AlertTriangle size={16} /> {a.message || a.zone?.name + ' needs attention'}
        </div>
      ))}

      {/* Total count */}
      <div className="card" style={{ marginBottom:20, background:'linear-gradient(135deg,var(--primary),var(--secondary))', border:'none' }}>
        <div style={{ color:'rgba(255,255,255,0.8)', fontSize:'0.85rem', marginBottom:4 }}>TOTAL VENUE HEADCOUNT</div>
        <div style={{ color:'#fff', fontSize:'3rem', fontWeight:800, lineHeight:1 }}>{totalCount}</div>
        <div style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.85rem', marginTop:4 }}>across {liveZones.length} zones</div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:20 }}>
        <div>
          <div style={{ display:'grid', gap:12 }}>
            {liveZones.map(z => {
              const pct = z.percentage || 0
              const cls = pct >= 100 ? 'red' : pct >= 80 ? 'yellow' : 'green'
              const statusBg = pct >= 100 ? 'var(--danger)' : pct >= 80 ? 'var(--warning)' : 'var(--success)'
              return (
                <div key={z.id} className="zone-card" style={{ border: pct >= 100 ? '2px solid var(--danger)' : pct >= 80 ? '2px solid var(--warning)' : '1px solid var(--border)' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:'1rem' }}>{z.name}</div>
                      <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>{z.current_count} / {z.max_capacity} people</div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontSize:'2rem', fontWeight:800, color:statusBg, lineHeight:1 }}>{pct}%</div>
                      <div style={{ fontSize:'0.72rem', color:statusBg, fontWeight:600 }}>
                        {pct >= 100 ? '🔴 FULL' : pct >= 80 ? '🟡 HIGH' : '🟢 OK'}
                      </div>
                    </div>
                  </div>
                  <div className="capacity-bar"><div className={`capacity-fill ${cls}`} style={{ width:`${Math.min(pct,100)}%` }} /></div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="card" style={{ height:'fit-content' }}>
          <div className="card-header">
            <div className="card-title"><Zap size={16} color="var(--primary)" /> Live Scan Feed</div>
          </div>
          <div className="scroll-list">
            {scanFeed.length === 0 && <div className="empty-state" style={{ padding:24 }}><div>No scans yet</div></div>}
            <div className="activity-feed">
              {scanFeed.map((s, i) => (
                <div key={i} className={`activity-item ${s.scan_type}`}>
                  <span>{s.scan_type === 'entry' ? '🟢' : s.scan_type === 'exit' ? '🔴' : '🔵'}</span>
                  <div style={{ flex:1, fontSize:'0.82rem' }}>
                    <div><strong>{s.user || s.qr_code}</strong></div>
                    <div style={{ color:'var(--text-muted)' }}>{s.scan_type} · {new Date(s.scanned_at).toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── EVENTS MANAGER ────────────────────────────────────────────────
function EventsManager({ events, zones, onRefresh }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name:'', description:'', fee:0, max_capacity:500, zone_id:'', event_date:'', start_time:'', end_time:'' })
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (ev) => {
    ev.preventDefault()
    setLoading(true)
    try { await api.post('/admin/events', form); setShowForm(false); onRefresh() }
    catch (err) { alert(err.response?.data?.error || 'Error') }
    setLoading(false)
  }

  const deactivate = async (id) => {
    if (!confirm('Deactivate this event?')) return
    await api.delete(`/admin/events/${id}`)
    onRefresh()
  }

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div><h1 className="page-title">Events</h1></div>
        <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}><Plus size={16} /> Add Event</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:24 }}>
          <h3 style={{ marginBottom:16 }}>New Event</h3>
          <form onSubmit={submit}>
            <div className="two-col">
              <div className="form-group">
                <label className="form-label">Event Name</label>
                <input name="name" value={form.name} onChange={handle} required className="form-input" placeholder="Event name" />
              </div>
              <div className="form-group">
                <label className="form-label">Zone</label>
                <select name="zone_id" value={form.zone_id} onChange={handle} className="form-select">
                  <option value="">Select zone</option>
                  {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea name="description" value={form.description} onChange={handle} className="form-textarea" placeholder="Event description" />
            </div>
            <div className="three-col">
              <div className="form-group">
                <label className="form-label">Fee (₹)</label>
                <input name="fee" type="number" value={form.fee} onChange={handle} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Max Capacity</label>
                <input name="max_capacity" type="number" value={form.max_capacity} onChange={handle} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input name="event_date" type="date" value={form.event_date} onChange={handle} className="form-input" />
              </div>
            </div>
            <div className="two-col">
              <div className="form-group">
                <label className="form-label">Start Time</label>
                <input name="start_time" type="time" value={form.start_time} onChange={handle} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">End Time</label>
                <input name="end_time" type="time" value={form.end_time} onChange={handle} className="form-input" />
              </div>
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button type="submit" disabled={loading} className="btn btn-primary">Save Event</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:16 }}>
        {events.map(e => (
          <div key={e.id} className="card">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
              <h3 style={{ fontSize:'1rem' }}>{e.name}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => deactivate(e.id)} style={{ color:'var(--danger)', padding:'4px 8px' }}><Trash2 size={14}/></button>
            </div>
            <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:12 }}>{e.description}</p>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              <span className="badge badge-primary">₹{e.fee}</span>
              <span className="badge badge-neutral">{e.zone_name || 'No zone'}</span>
              <span className="badge badge-neutral">{e.event_date}</span>
              <span className={`badge badge-${e.is_active ? 'success' : 'danger'}`}>{e.is_active ? 'Active' : 'Inactive'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── ZONES MANAGER ────────────────────────────────────────────────
function ZonesManager({ zones, onRefresh }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name:'', max_capacity:500, description:'' })
  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (ev) => {
    ev.preventDefault()
    try { await api.post('/admin/zones', form); setShowForm(false); onRefresh() }
    catch (err) { alert(err.response?.data?.error || 'Error') }
  }

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div><h1 className="page-title">Zones</h1></div>
        <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}><Plus size={16} /> Add Zone</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:24, maxWidth:500 }}>
          <h3 style={{ marginBottom:16 }}>New Zone</h3>
          <form onSubmit={submit}>
            <div className="form-group"><label className="form-label">Zone Name</label><input name="name" value={form.name} onChange={handle} required className="form-input" /></div>
            <div className="form-group"><label className="form-label">Max Capacity</label><input name="max_capacity" type="number" value={form.max_capacity} onChange={handle} className="form-input" /></div>
            <div className="form-group"><label className="form-label">Description</label><textarea name="description" value={form.description} onChange={handle} className="form-textarea" /></div>
            <div style={{ display:'flex', gap:10 }}>
              <button type="submit" className="btn btn-primary">Save Zone</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:16 }}>
        {zones.map(z => (
          <div key={z.id} className="zone-card">
            <div style={{ fontWeight:700, marginBottom:4 }}>{z.name}</div>
            <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:12 }}>{z.description}</div>
            <div style={{ display:'flex', gap:8 }}>
              <span className="badge badge-neutral">Max: {z.max_capacity}</span>
              <span className={`badge badge-${z.is_active ? 'success' : 'danger'}`}>{z.is_active ? 'Active' : 'Inactive'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── MANAGER MANAGER ────────────────────────────────────────────────
function ManagerManager({ type, managers, onRefresh }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ username:'', email:'', full_name:'', password:'' })
  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (ev) => {
    ev.preventDefault()
    try {
      await api.post(`/admin/${type === 'reg' ? 'reg' : 'food'}-managers`, form)
      setShowForm(false); setForm({ username:'', email:'', full_name:'', password:'' }); onRefresh()
    } catch (err) { alert(err.response?.data?.error || 'Error') }
  }

  const deactivate = async (id) => {
    if (!confirm('Deactivate this manager?')) return
    await api.delete(`/admin/${type === 'reg' ? 'reg' : 'food'}-managers/${id}`)
    onRefresh()
  }

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div><h1 className="page-title">{type === 'reg' ? 'Registration' : 'Food'} Managers</h1></div>
        <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}><Plus size={16} /> Add Manager</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:24, maxWidth:480 }}>
          <h3 style={{ marginBottom:16 }}>Create Manager Account</h3>
          <form onSubmit={submit}>
            <div className="two-col">
              <div className="form-group"><label className="form-label">Username</label><input name="username" value={form.username} onChange={handle} required className="form-input" /></div>
              <div className="form-group"><label className="form-label">Full Name</label><input name="full_name" value={form.full_name} onChange={handle} className="form-input" /></div>
            </div>
            <div className="form-group"><label className="form-label">Email</label><input name="email" type="email" value={form.email} onChange={handle} required className="form-input" /></div>
            <div className="form-group"><label className="form-label">Password</label><input name="password" type="password" value={form.password} onChange={handle} required className="form-input" /></div>
            <div style={{ display:'flex', gap:10 }}>
              <button type="submit" className="btn btn-primary">Create Account</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Username</th><th>Full Name</th><th>Email</th><th>Status</th><th>Created</th><th>Action</th></tr></thead>
            <tbody>
              {managers.map(m => (
                <tr key={m.id}>
                  <td><strong>{m.username}</strong></td>
                  <td>{m.full_name}</td>
                  <td style={{ color:'var(--text-muted)' }}>{m.email}</td>
                  <td><span className={`badge badge-${m.is_active ? 'success' : 'danger'}`}>{m.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>{new Date(m.created_at).toLocaleDateString()}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => deactivate(m.id)}>Deactivate</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
