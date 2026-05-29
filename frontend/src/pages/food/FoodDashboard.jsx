import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import QRScanner from '../../components/QRScanner'
import api from '../../utils/api'
import { ShoppingBag, CheckCircle, Users, Plus, Trash2 } from 'lucide-react'

export default function FoodDashboard() {
  const [active, setActive] = useState('dashboard')
  const [stalls, setStalls] = useState([])
  const [zones, setZones] = useState([])
  const [volunteers, setVolunteers] = useState([])
  const [scanResult, setScanResult] = useState(null)
  const [selectedStall, setSelectedStall] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name:'', items:'', capacity:200, zone_id:'' })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => { loadStalls(); loadZones() }, [])

  const loadStalls = async () => {
    try { const { data } = await api.get('/food/stalls'); setStalls(data) } catch (_) {}
  }

  const loadZones = async () => {
    try { const { data } = await api.get('/food/zones'); setZones(data) } catch (_) {}
  }

  const loadVolunteers = async () => {
    try { const { data } = await api.get('/food/volunteers'); setVolunteers(data) } catch (_) {}
  }

  const navigate = (key) => {
    setActive(key); setScanResult(null); setMsg('')
    if (key === 'volunteers') loadVolunteers()
  }

  const handleScan = async (code) => {
    if (!selectedStall) { setScanResult({ type:'error', message:'Please select a stall first' }); return }
    try {
      const { data } = await api.post('/food/redeem', { qr_code: code, stall_id: selectedStall })
      setScanResult({ type:'success', data })
    } catch (err) {
      setScanResult({ type: err.response?.data?.result === 'already_redeemed' ? 'warning' : 'error', message: err.response?.data?.error || 'Scan failed' })
    }
  }

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const createStall = async (e) => {
    e.preventDefault()
    try { await api.post('/food/stalls', form); setShowForm(false); loadStalls() }
    catch (err) { alert(err.response?.data?.error || 'Error') }
  }

  const deleteStall = async (id) => {
    if (!confirm('Deactivate this stall?')) return
    await api.delete(`/food/stalls/${id}`)
    loadStalls()
  }

  const totalServed = stalls.reduce((s, st) => s + parseInt(st.served_count || 0), 0)

  return (
    <DashboardLayout activeKey={active} onNavigate={navigate} title="Food Manager">

      {/* DASHBOARD */}
      {active === 'dashboard' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">Food Management</h1>
            <p className="page-subtitle">Stall management and food redemption tracking</p>
          </div>
          <div className="stats-grid" style={{ marginBottom:24 }}>
            <div className="stat-card"><div className="stat-icon indigo"><ShoppingBag size={22}/></div><div><div className="stat-value">{stalls.length}</div><div className="stat-label">Active Stalls</div></div></div>
            <div className="stat-card"><div className="stat-icon green"><CheckCircle size={22}/></div><div><div className="stat-value">{totalServed}</div><div className="stat-label">Meals Served</div></div></div>
          </div>
          <div className="card">
            <div style={{ display:'flex', gap:10 }}>
              <button className="btn btn-primary" onClick={() => navigate('stalls')}>Manage Stalls →</button>
              <button className="btn btn-secondary" onClick={() => navigate('scanner')}>🍱 Food Scanner</button>
            </div>
          </div>
        </div>
      )}

      {/* STALLS */}
      {active === 'stalls' && (
        <div>
          <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h1 className="page-title">Food Stalls</h1>
            <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}><Plus size={16}/> Add Stall</button>
          </div>

          {showForm && (
            <div className="card" style={{ marginBottom:24, maxWidth:480 }}>
              <h3 style={{ marginBottom:16 }}>New Food Stall</h3>
              <form onSubmit={createStall}>
                <div className="form-group"><label className="form-label">Stall Name</label><input name="name" value={form.name} onChange={handle} required className="form-input" /></div>
                <div className="form-group"><label className="form-label">Menu Items</label><textarea name="items" value={form.items} onChange={handle} className="form-textarea" placeholder="Rice, Dal, Roti..." /></div>
                <div className="two-col">
                  <div className="form-group"><label className="form-label">Capacity</label><input name="capacity" type="number" value={form.capacity} onChange={handle} className="form-input" /></div>
                  <div className="form-group">
                    <label className="form-label">Zone</label>
                    <select name="zone_id" value={form.zone_id} onChange={handle} className="form-select">
                      <option value="">Select zone</option>
                      {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display:'flex', gap:10 }}>
                  <button type="submit" className="btn btn-primary">Create Stall</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:16 }}>
            {stalls.map(s => (
              <div key={s.id} className="card">
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                  <h3 style={{ fontSize:'1rem' }}>{s.name}</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => deleteStall(s.id)} style={{ color:'var(--danger)', padding:'4px 8px' }}><Trash2 size={14}/></button>
                </div>
                <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:12 }}>{s.items}</p>
                <div className="capacity-bar" style={{ marginBottom:8 }}>
                  <div className="capacity-fill green" style={{ width:`${Math.min((s.served_count/s.capacity)*100, 100)}%` }} />
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.82rem', color:'var(--text-muted)' }}>
                  <span>{s.served_count} served</span>
                  <span>{s.capacity} capacity</span>
                </div>
                <div style={{ marginTop:8 }}>
                  <span className="badge badge-neutral">{s.zone_name || 'No zone'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FOOD SCANNER */}
      {active === 'scanner' && (
        <div>
          <div className="page-header">
            <h1 className="page-title">Food Redemption Scanner</h1>
            <p className="page-subtitle">Scan participant QR to mark meal redeemed</p>
          </div>
          <div style={{ maxWidth:480 }}>
            <div className="form-group">
              <label className="form-label">Select Stall</label>
              <select className="form-select" value={selectedStall} onChange={e => setSelectedStall(e.target.value)}>
                <option value="">— Select stall —</option>
                {stalls.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            {!selectedStall && <div className="alert alert-warning">Select a stall before scanning</div>}
            <div className="scanner-container">
              <QRScanner onScan={handleScan} />
            </div>
            {scanResult && (
              <div className={`scan-result ${scanResult.type}`}>
                {scanResult.type === 'success' ? (
                  <div>
                    <div style={{ fontWeight:700, color:'var(--success)', marginBottom:6 }}>✅ Meal Redeemed!</div>
                    <div><strong>{scanResult.data.user?.name}</strong></div>
                    <div style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>{scanResult.data.user?.college}</div>
                  </div>
                ) : scanResult.type === 'warning' ? (
                  <div style={{ fontWeight:600, color:'var(--warning)' }}>⚠️ {scanResult.message}</div>
                ) : (
                  <div style={{ fontWeight:600, color:'var(--danger)' }}>❌ {scanResult.message}</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VOLUNTEERS */}
      {active === 'volunteers' && (
        <div>
          <div className="page-header"><h1 className="page-title">Food Volunteers</h1></div>
          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Name</th><th>Email</th><th>Category</th><th>Stall</th></tr></thead>
                <tbody>
                  {volunteers.map(v => (
                    <tr key={v.id}>
                      <td><strong>{v.name}</strong></td>
                      <td style={{ color:'var(--text-muted)' }}>{v.email}</td>
                      <td>{v.category}</td>
                      <td>{v.stall_name || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
