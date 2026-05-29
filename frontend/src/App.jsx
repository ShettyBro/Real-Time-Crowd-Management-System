import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'

// Pages
import UserLogin    from './pages/user/Login'
import UserRegister from './pages/user/Register'
import UserDashboard from './pages/user/Dashboard'
import { AdminLogin, RegLogin, FoodLogin, VolLogin } from './pages/auth/RoleLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import RegDashboard   from './pages/reg/RegDashboard'
import FoodDashboard  from './pages/food/FoodDashboard'
import VolunteerRegister  from './pages/volunteer/VolunteerRegister'
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard'
import Landing from './pages/Landing'

// Protected route wrapper
function Protected({ children, allowedRole }) {
  const { isAuthenticated, role } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (allowedRole && role !== allowedRole) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      {/* Landing */}
      <Route path="/"                  element={<Landing />} />

      {/* Participant */}
      <Route path="/login"             element={<UserLogin />} />
      <Route path="/register"          element={<UserRegister />} />
      <Route path="/dashboard"         element={<Protected allowedRole="user"><UserDashboard /></Protected>} />

      {/* Admin */}
      <Route path="/admin-login"       element={<AdminLogin />} />
      <Route path="/admin"             element={<Protected allowedRole="admin"><AdminDashboard /></Protected>} />

      {/* Reg Manager */}
      <Route path="/reg-login"         element={<RegLogin />} />
      <Route path="/reg"               element={<Protected allowedRole="reg_manager"><RegDashboard /></Protected>} />

      {/* Food Manager */}
      <Route path="/food-login"        element={<FoodLogin />} />
      <Route path="/food"              element={<Protected allowedRole="food_manager"><FoodDashboard /></Protected>} />

      {/* Volunteer */}
      <Route path="/volunteer-register" element={<VolunteerRegister />} />
      <Route path="/volunteer-login"    element={<VolLogin />} />
      <Route path="/volunteer"          element={<Protected allowedRole="volunteer"><VolunteerDashboard /></Protected>} />

      {/* Fallback */}
      <Route path="*"                  element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  )
}
