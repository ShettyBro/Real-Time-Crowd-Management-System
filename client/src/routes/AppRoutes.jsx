import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'

// Layouts
import AdminLayout from '../layouts/AdminLayout'
import ManagerLayout from '../layouts/ManagerLayout'
import VolunteerLayout from '../layouts/VolunteerLayout'
import ParticipantLayout from '../layouts/ParticipantLayout'

// Public pages
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import PublicLandingPage from '../pages/public/PublicLandingPage'
import ParticipantRegisterPage from '../pages/public/ParticipantRegisterPage'
import VolunteerApplyPage from '../pages/public/VolunteerApplyPage'
import VolunteerLoginPage from '../pages/auth/VolunteerLoginPage'



// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard'
import FestsPage from '../pages/admin/FestsPage'
import CreateFestPage from '../pages/admin/CreateFestPage'
import EditFestPage from '../pages/admin/EditFestPage'
import ZonesPage from '../pages/admin/ZonesPage'
import ManagersPage from '../pages/admin/ManagersPage'
import FestZonesPage from '../pages/admin/FestZonesPage'
import LiveCrowdPage from '../pages/admin/LiveCrowdPage'

// Event Manager pages
import EMDashboard from '../pages/event-manager/EMDashboard'
import SubEventsPage from '../pages/event-manager/SubEventsPage'
import VolunteersPage from '../pages/event-manager/VolunteersPage'
import AttendancePage from '../pages/event-manager/AttendancePage'

// Registration Manager pages
import RMDashboard from '../pages/registration-manager/RMDashboard'
import RegistrationsPage from '../pages/registration-manager/RegistrationsPage'

// Food Manager pages
import FMDashboard from '../pages/food-manager/FMDashboard'
import FoodPackagesPage from '../pages/food-manager/FoodPackagesPage'
import StallsPage from '../pages/food-manager/StallsPage'
import MealSessionsPage from '../pages/food-manager/MealSessionsPage'
import FoodRedemptionsPage from '../pages/food-manager/FoodRedemptionsPage'


// Volunteer pages
import VolunteerDashboard from '../pages/volunteer/VolunteerDashboard'
import ScannerPage from '../pages/volunteer/ScannerPage'
import VolunteerHistoryPage from '../pages/volunteer/VolunteerHistoryPage'

// Participant pages
import ParticipantDashboard from '../pages/participant/ParticipantDashboard'
import FestListPage from '../pages/participant/FestListPage'
import RegisterFestPage from '../pages/participant/RegisterFestPage'
import MyRegistrationsPage from '../pages/participant/MyRegistrationsPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<PublicLandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/fests" element={<PublicLandingPage />} />
      <Route path="/register/:slug" element={<ParticipantRegisterPage />} />
      <Route path="/volunteer/:slug" element={<VolunteerApplyPage />} />
      <Route path="/volunteer-login" element={<VolunteerLoginPage />} />



      {/* Admin */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/fests" element={<FestsPage />} />
          <Route path="/admin/fests/create" element={<CreateFestPage />} />
          <Route path="/admin/fests/:id/edit" element={<EditFestPage />} />
          <Route path="/admin/fests/:id/zones" element={<FestZonesPage />} />
          <Route path="/admin/zones" element={<ZonesPage />} />
          <Route path="/admin/managers" element={<ManagersPage />} />
          <Route path="/admin/crowd" element={<LiveCrowdPage />} />
        </Route>
      </Route>

      {/* Event Manager */}
      <Route element={<ProtectedRoute allowedRoles={['EVENT_MANAGER']} />}>
        <Route element={<ManagerLayout />}>
          <Route path="/em/dashboard" element={<EMDashboard />} />
          <Route path="/em/sub-events" element={<SubEventsPage />} />
          <Route path="/em/volunteers" element={<VolunteersPage />} />
          <Route path="/em/attendance" element={<AttendancePage />} />
        </Route>
      </Route>

      {/* Registration Manager */}
      <Route element={<ProtectedRoute allowedRoles={['REGISTRATION_MANAGER']} />}>
        <Route element={<ManagerLayout />}>
          <Route path="/rm/dashboard" element={<RMDashboard />} />
          <Route path="/rm/registrations" element={<RegistrationsPage />} />
        </Route>
      </Route>

      {/* Food Manager */}
      <Route element={<ProtectedRoute allowedRoles={['FOOD_MANAGER']} />}>
        <Route element={<ManagerLayout />}>
          <Route path="/fm/dashboard" element={<FMDashboard />} />
          <Route path="/fm/packages" element={<FoodPackagesPage />} />
          <Route path="/fm/stalls" element={<StallsPage />} />
          <Route path="/fm/sessions" element={<MealSessionsPage />} />
          <Route path="/fm/redemptions" element={<FoodRedemptionsPage />} />
        </Route>
      </Route>


      {/* Volunteer */}
      <Route element={<ProtectedRoute allowedRoles={['VOLUNTEER']} />}>
        <Route element={<VolunteerLayout />}>
          <Route path="/volunteer/dashboard" element={<VolunteerDashboard />} />
          <Route path="/volunteer/scanner" element={<ScannerPage />} />
          <Route path="/volunteer/history" element={<VolunteerHistoryPage />} />
        </Route>
      </Route>

      {/* Participant */}
      <Route element={<ProtectedRoute allowedRoles={['PARTICIPANT']} />}>
        <Route element={<ParticipantLayout />}>
          <Route path="/participant/dashboard" element={<ParticipantDashboard />} />
          <Route path="/participant/fests" element={<FestListPage />} />
          <Route path="/participant/register/:slug" element={<RegisterFestPage />} />
          <Route path="/participant/my-registrations" element={<MyRegistrationsPage />} />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
