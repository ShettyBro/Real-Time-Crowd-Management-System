import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Role-aware 401 redirect
const ROLE_LOGIN_MAP = {
  admin: '/admin-login',
  reg_manager: '/reg-login',
  food_manager: '/food-login',
  volunteer: '/volunteer-login',
  user: '/login',
}

api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401) {
      const role = localStorage.getItem('role')
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('role')
      const redirectTo = ROLE_LOGIN_MAP[role] || '/login'
      window.location.href = redirectTo
    }
    return Promise.reject(error)
  }
)

export default api
