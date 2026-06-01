import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'https://real-time-crowd-management-system-m.vercel.app/api'


// ─── Axios Instance ──────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — handle 401 (token expired / invalid)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Determine where to send the user based on their role
      let redirectTo = '/login'
      try {
        const storedUser = JSON.parse(localStorage.getItem('user') || 'null')
        if (storedUser?.role === 'VOLUNTEER') {
          redirectTo = '/volunteer-login'
        }
      } catch (_) {
        // ignore parse errors
      }
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('festManager')
      localStorage.removeItem('volunteer')
      window.location.href = redirectTo
    }
    return Promise.reject(error)
  }
)

export default api

// ─── Auth ────────────────────────────────────────────────────────────────────

export const auth = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  volunteerRegister: (data) => api.post('/auth/volunteer-register', data),
  me: () => api.get('/auth/me'),
}

// ─── Users (admin) ───────────────────────────────────────────────────────────

export const users = {
  getByRole: (role) => api.get('/auth/users', { params: { role } }),
}

// ─── Fests ───────────────────────────────────────────────────────────────────

export const fests = {
  getAll: () => api.get('/fests'),
  getPublic: (slug) => api.get(`/fests/${slug}/public`),
  create: (data) => api.post('/fests', data),
  update: (id, data) => api.put(`/fests/${id}`, data),
  delete: (id) => api.delete(`/fests/${id}`),
  assignZone: (id, data) => api.post(`/fests/${id}/assign-zone`, data),
  removeZone: (festId, zoneId) => api.delete(`/fests/${festId}/zones/${zoneId}`),
  assignManager: (id, data) => api.post(`/fests/${id}/assign-manager`, data),
  removeManager: (festId, role) => api.delete(`/fests/${festId}/managers/${role}`),
  createAndAssignManager: (id, data) => api.post(`/fests/${id}/create-assign-manager`, data),
  getZones: (id) => api.get(`/fests/${id}/zones`),
}

// ─── Sub-events ──────────────────────────────────────────────────────────────

export const subEvents = {
  getAll: (festId) => api.get(`/fests/${festId}/sub-events`),
  create: (festId, data) => api.post(`/fests/${festId}/sub-events`, data),
  update: (id, data) => api.put(`/sub-events/${id}`, data),
  delete: (id) => api.delete(`/sub-events/${id}`),
}

// ─── Zones ───────────────────────────────────────────────────────────────────

export const zones = {
  getAll: () => api.get('/zones'),
  create: (data) => api.post('/zones', data),
  update: (id, data) => api.put(`/zones/${id}`, data),
  delete: (id) => api.delete(`/zones/${id}`),
}

// ─── Registrations ───────────────────────────────────────────────────────────

export const registrations = {
  submit: (data) => api.post('/registrations', data),
  getMy: () => api.get('/registrations/my'),
  getFestRegistrations: (festId, params) => api.get(`/registrations/fest/${festId}`, { params }),
  approve: (id) => api.put(`/registrations/${id}/approve`),
  reject: (id) => api.put(`/registrations/${id}/reject`),
  getQR: (id) => api.get(`/registrations/${id}/qr`),
}

// ─── Volunteers ──────────────────────────────────────────────────────────────

export const volunteers = {
  getMyAssignment: () => api.get('/volunteers/my-assignment'),
  getScanHistory: () => api.get('/volunteers/scan-history'),
  getFestVolunteers: (festId) => api.get(`/volunteers/fest/${festId}`),
  approve: (id) => api.put(`/volunteers/${id}/approve`),
  reject: (id) => api.put(`/volunteers/${id}/reject`),
  assign: (id, data) => api.post(`/volunteers/${id}/assign`, data),
  delete: (id) => api.delete(`/volunteers/${id}`),
}

// ─── Food ────────────────────────────────────────────────────────────────────

export const food = {
  createPackage: (data) => api.post('/food/packages', data),
  getPackages: (festId) => api.get(`/food/packages/fest/${festId}`),
  deletePackage: (id) => api.delete(`/food/packages/${id}`),
  createStall: (data) => api.post('/food/stalls', data),
  getStalls: (festId) => api.get(`/food/stalls/fest/${festId}`),
  createSession: (data) => api.post('/food/sessions', data),
  getSessions: (festId) => api.get(`/food/sessions/fest/${festId}`),
  getRedemptions: (festId) => api.get(`/food/redemptions/fest/${festId}`),
}

// ─── Scan ─────────────────────────────────────────────────────────────────────

export const scan = {
  scan: (data) => api.post('/scan', data),
  getAssignment: () => api.get('/scan/assignment'),
}

// ─── Certificates ─────────────────────────────────────────────────────────────

export const certificates = {
  getMy: () => api.get('/certificates/my'),
  downloadUrl: (id) => `${API_BASE}/certificates/${id}/download`,
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export const dashboard = {
  admin: () => api.get('/dashboard/admin'),
  eventManager: () => api.get('/dashboard/event-manager'),
  registrationManager: () => api.get('/dashboard/registration-manager'),
  foodManager: () => api.get('/dashboard/food-manager'),
  crowd: (festId) => api.get(`/dashboard/crowd/${festId}`),
}
