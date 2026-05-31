import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fests as festsApi } from '../../services/api'
import {
  Loader2, UserPlus, X, AlertCircle, CheckCircle2,
  Link2, Copy, ExternalLink, ChevronDown, RefreshCw,
  Key, Mail, User, Phone, Eye, EyeOff, Shield,
  UserMinus, UserCheck, RotateCcw, Trash2
} from 'lucide-react'

const BASE_URL = window.location.origin

const ROLE_LABELS = {
  EVENT_MANAGER: 'Event Manager',
  REGISTRATION_MANAGER: 'Registration Manager',
  FOOD_MANAGER: 'Food Manager',
}

const ROLE_COLORS = {
  EVENT_MANAGER: {
    card: 'bg-blue-50 border-blue-200',
    badge: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    avatar: 'bg-blue-200 text-blue-800',
    dot: 'bg-blue-500',
  },
  REGISTRATION_MANAGER: {
    card: 'bg-purple-50 border-purple-200',
    badge: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
    avatar: 'bg-purple-200 text-purple-800',
    dot: 'bg-purple-500',
  },
  FOOD_MANAGER: {
    card: 'bg-orange-50 border-orange-200',
    badge: 'bg-orange-100 text-orange-700 hover:bg-orange-200',
    avatar: 'bg-orange-200 text-orange-800',
    dot: 'bg-orange-500',
  },
}

// ── Credentials Success Card ──────────────────────────────────────────────────
function CredentialsCard({ credentials, festName, onClose }) {
  const [show, setShow] = useState(false)
  const [copied, setCopied] = useState(null)

  const copy = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  const shareText = `🎪 ${festName} — Manager Login Credentials\n\nName: ${credentials.name}\nEmail: ${credentials.email}\nPassword: ${credentials.password || '(unchanged — existing account)'}\nRole: ${ROLE_LABELS[credentials.role] || credentials.role}\n\nLogin at: ${BASE_URL}/login`

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-md">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-green-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Manager Assigned!</h3>
            <p className="text-xs text-gray-400">Share these credentials with the manager</p>
          </div>
          <button onClick={onClose} className="ml-auto p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="space-y-3 mb-4">
          {[
            { icon: User, label: 'Full Name', value: credentials.name, key: 'name' },
            { icon: Mail, label: 'Email (Username)', value: credentials.email, key: 'email' },
            { icon: Shield, label: 'Role', value: ROLE_LABELS[credentials.role] || credentials.role, key: 'role', noCopy: true },
            { icon: Key, label: 'Login URL', value: `${BASE_URL}/login`, key: 'url' },
          ].map(field => (
            <div key={field.key} className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
              <field.icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400">{field.label}</p>
                <p className="font-medium text-gray-900 text-sm truncate">{field.value}</p>
              </div>
              {!field.noCopy && (
                <button onClick={() => copy(field.value, field.key)} className="p-1.5 hover:bg-gray-200 rounded-lg">
                  {copied === field.key ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
                </button>
              )}
            </div>
          ))}

          {credentials.password && (
            <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-300 rounded-xl px-4 py-3">
              <Key className="w-4 h-4 text-yellow-600 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-yellow-600">Password — share once & keep safe</p>
                <p className="font-mono font-bold text-gray-900 text-sm tracking-widest mt-0.5">
                  {show ? credentials.password : '••••••••••'}
                </p>
              </div>
              <button onClick={() => setShow(s => !s)} className="p-1.5 hover:bg-yellow-100 rounded-lg mr-1">
                {show ? <EyeOff className="w-3.5 h-3.5 text-yellow-600" /> : <Eye className="w-3.5 h-3.5 text-yellow-600" />}
              </button>
              <button onClick={() => copy(credentials.password, 'pw')} className="p-1.5 hover:bg-yellow-100 rounded-lg">
                {copied === 'pw' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-yellow-600" />}
              </button>
            </div>
          )}
        </div>

        <button onClick={() => copy(shareText, 'all')} className="w-full btn-secondary justify-center mb-3 text-sm">
          {copied === 'all' ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          {copied === 'all' ? 'Copied!' : 'Copy All Credentials'}
        </button>

        {credentials.password && (
          <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-center mb-3">
            ⚠️ This password will not be shown again. Copy it before closing.
          </p>
        )}

        <button onClick={onClose} className="btn-primary w-full justify-center">Done</button>
      </div>
    </div>
  )
}

// ── Create & Assign Modal (also used for Replace) ─────────────────────────────
function CreateAssignModal({ fest, defaultRole, isReplacing, onClose, onSuccess }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: defaultRole })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [credentials, setCredentials] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      // Pass replace:true so the backend removes the old manager first
      const res = await festsApi.createAndAssignManager(fest.id, { ...form, replace: isReplacing })
      setCredentials(res.data.credentials)
      qc.invalidateQueries({ queryKey: ['fests'] })
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign manager')
    } finally {
      setLoading(false)
    }
  }

  if (credentials) {
    return <CredentialsCard credentials={credentials} festName={fest.name} onClose={onClose} />
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="flex items-center gap-2">
              {isReplacing
                ? <RotateCcw className="w-4 h-4 text-orange-500" />
                : <UserPlus className="w-4 h-4 text-primary-500" />
              }
              <h3 className="font-bold text-gray-900">
                {isReplacing ? 'Replace Manager' : 'Create & Assign Manager'}
              </h3>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">{fest.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {isReplacing && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 mb-4 text-sm text-orange-700">
            <p className="font-semibold mb-0.5">⚠️ Replacing existing manager</p>
            <p className="text-xs">The current manager will be unassigned. Their account will remain, but they will no longer have access to this fest.</p>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 mb-4 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Manager Role <span className="text-red-500">*</span></label>
            <select className="input-field" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} required>
              {Object.entries(ROLE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Full Name <span className="text-red-500">*</span></label>
            <input className="input-field" placeholder="e.g. Priya Sharma" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required autoFocus />
          </div>
          <div>
            <label className="label">Email Address <span className="text-red-500">*</span></label>
            <input className="input-field" type="email" placeholder="e.g. priya@college.edu" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Phone <span className="text-gray-400 font-normal">(optional)</span></label>
            <input className="input-field" placeholder="e.g. 9876543210" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>

          <div className="bg-primary-50 border border-primary-200 rounded-xl px-4 py-3 text-xs text-primary-700">
            <p className="font-semibold mb-0.5">🔐 Auto-generated password</p>
            <p>A secure password will be generated and shown to you after assignment. Share it with the manager.</p>
          </div>

          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={loading} className={`flex-1 justify-center ${isReplacing ? 'btn-secondary border-orange-300 text-orange-700 hover:bg-orange-50' : 'btn-primary'} flex items-center gap-2`}>
              {loading
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : isReplacing ? <RotateCcw className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />
              }
              {loading ? 'Processing...' : isReplacing ? 'Replace Manager' : 'Create & Assign'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Confirm Remove Modal ──────────────────────────────────────────────────────
function ConfirmRemoveModal({ fest, role, managerName, onConfirm, onClose, loading }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-sm text-center">
        <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <UserMinus className="w-7 h-7 text-red-600" />
        </div>
        <h3 className="font-bold text-gray-900 mb-1">Remove Manager?</h3>
        <p className="text-sm text-gray-500 mb-1">
          Remove <strong>{managerName}</strong> as <strong>{ROLE_LABELS[role]}</strong> from <strong>{fest.name}</strong>?
        </p>
        <p className="text-xs text-gray-400 mb-6">
          Their account will remain active but they will no longer have access to this fest.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            {loading ? 'Removing...' : 'Remove'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Fest Links Panel ──────────────────────────────────────────────────────────
function FestLinksPanel({ fest }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(null)

  const copy = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  const links = [
    { label: 'Participant Registration', url: `${BASE_URL}/register/${fest.slug}`, key: 'reg', color: 'text-green-800 bg-green-50 border-green-200' },
    { label: 'Volunteer Application', url: `${BASE_URL}/volunteer/${fest.slug}`, key: 'vol', color: 'text-blue-800 bg-blue-50 border-blue-200' },
    { label: 'Login Page', url: `${BASE_URL}/login`, key: 'login', color: 'text-gray-700 bg-gray-50 border-gray-200' },
  ]

  return (
    <div className="mt-4 border border-dashed border-gray-200 rounded-xl overflow-hidden">
      <button className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-500 hover:bg-gray-50 transition-colors" onClick={() => setOpen(o => !o)}>
        <span className="flex items-center gap-2 font-medium"><Link2 className="w-4 h-4 text-primary-400" />Fest Links</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="border-t border-gray-100 p-3 space-y-2 bg-gray-50">
          {links.map(link => (
            <div key={link.key} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${link.color}`}>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold">{link.label}</p>
                <p className="font-mono text-xs truncate opacity-70 mt-0.5">{link.url}</p>
              </div>
              <button onClick={() => copy(link.url, link.key)} className="p-1.5 rounded-lg hover:bg-black/10" title="Copy">
                {copied === link.key ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg hover:bg-black/10" title="Open">
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ManagersPage() {
  const qc = useQueryClient()
  const [modal, setModal] = useState(null)       // { fest, role, isReplacing }
  const [removeModal, setRemoveModal] = useState(null) // { fest, role, managerName }
  const [removing, setRemoving] = useState(false)
  const [removeError, setRemoveError] = useState('')

  const { data: festsData, isLoading } = useQuery({
    queryKey: ['fests'],
    queryFn: () => festsApi.getAll().then(r => r.data.fests),
  })

  const handleRemove = async () => {
    if (!removeModal) return
    setRemoving(true)
    setRemoveError('')
    try {
      await festsApi.removeManager(removeModal.fest.id, removeModal.role)
      qc.invalidateQueries({ queryKey: ['fests'] })
      setRemoveModal(null)
    } catch (err) {
      setRemoveError(err.response?.data?.message || 'Failed to remove manager')
    } finally {
      setRemoving(false)
    }
  }

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Modals */}
      {modal && (
        <CreateAssignModal
          fest={modal.fest}
          defaultRole={modal.role}
          isReplacing={modal.isReplacing}
          onClose={() => setModal(null)}
          onSuccess={() => qc.invalidateQueries({ queryKey: ['fests'] })}
        />
      )}
      {removeModal && (
        <ConfirmRemoveModal
          fest={removeModal.fest}
          role={removeModal.role}
          managerName={removeModal.managerName}
          loading={removing}
          onConfirm={handleRemove}
          onClose={() => setRemoveModal(null)}
        />
      )}

      <div>
        <h1 className="page-title">Manager Assignments</h1>
        <p className="text-sm text-gray-500 mt-1">Create, assign, replace or remove managers for each fest</p>
      </div>

      {removeError && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />{removeError}
        </div>
      )}

      <div className="space-y-5">
        {!festsData || festsData.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No fests available.</p>
        ) : festsData.map(fest => {
          const managersByRole = {}
          fest.festManagers?.forEach(fm => { managersByRole[fm.role] = fm })

          return (
            <div key={fest.id} className="card p-5">
              {/* Fest header */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-bold text-gray-900 text-lg">{fest.name}</h2>
                    <span className={`badge text-xs ${fest.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : fest.status === 'ONGOING' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                      {fest.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {fest.department && `${fest.department} · `}
                    <span className="font-mono">{fest.slug}</span>
                  </p>
                </div>
                <button onClick={() => qc.invalidateQueries({ queryKey: ['fests'] })} className="btn-secondary text-xs py-1.5 px-3">
                  <RefreshCw className="w-3 h-3" />Refresh
                </button>
              </div>

              {/* Role cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {Object.entries(ROLE_LABELS).map(([role, label]) => {
                  const manager = managersByRole[role]
                  const colors = ROLE_COLORS[role]

                  return (
                    <div key={role} className={`rounded-xl p-4 border ${manager ? 'bg-white border-gray-200' : colors.card}`}>
                      {/* Role label */}
                      <div className="flex items-center gap-1.5 mb-3">
                        <span className={`w-2 h-2 rounded-full ${manager ? 'bg-green-500' : colors.dot}`} />
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
                      </div>

                      {manager ? (
                        // ── Assigned state ─────────────────────────────────
                        <div>
                          <div className="flex items-start gap-2 mb-3">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm ${colors.avatar}`}>
                              {manager.user?.name?.[0]?.toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-gray-900 text-sm leading-tight truncate">{manager.user?.name}</p>
                              <p className="text-xs text-gray-500 truncate">{manager.user?.email}</p>
                              <span className="inline-flex items-center gap-1 text-xs text-green-600 mt-1">
                                <UserCheck className="w-3 h-3" />Assigned
                              </span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2 mt-1">
                            <button
                              onClick={() => setModal({ fest, role, isReplacing: true })}
                              className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 px-2 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors"
                              title="Replace with a different manager"
                            >
                              <RotateCcw className="w-3 h-3" />Replace
                            </button>
                            <button
                              onClick={() => setRemoveModal({ fest, role, managerName: manager.user?.name })}
                              className="flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 px-2 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors"
                              title="Remove this manager"
                            >
                              <UserMinus className="w-3 h-3" />Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        // ── Unassigned state ────────────────────────────────
                        <div>
                          <p className="text-xs text-gray-400 mb-3 leading-relaxed">
                            No manager assigned. Create a new account and assign instantly.
                          </p>
                          <button
                            onClick={() => setModal({ fest, role, isReplacing: false })}
                            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors border ${colors.badge} border-current/20`}
                          >
                            <UserPlus className="w-3.5 h-3.5" />Create & Assign
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Links */}
              <FestLinksPanel fest={fest} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
