import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { PatientDashboard } from '@/pages/patient/PatientDashboard'
import { BookAppointment } from '@/pages/patient/BookAppointment'
import { PatientAppointments } from '@/pages/patient/PatientAppointments'
import { PatientProfile } from '@/pages/patient/PatientProfile'
import { DoctorDashboard } from '@/pages/doctor/DoctorDashboard'
import { DoctorAppointments } from '@/pages/doctor/DoctorAppointments'
import { AdminDashboard } from '@/pages/admin/AdminDashboard'
import { AdminDoctors } from '@/pages/admin/AdminDoctors'
import { AdminPatients } from '@/pages/admin/AdminPatients'
import { AdminReports } from '@/pages/admin/AdminReports'
import { AdminSettings } from '@/pages/admin/AdminSettings'

function PrivateRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { isAuthenticated, getRole } = useAuth()
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  if (role && getRole() !== role) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RoleRedirect() {
  const { isAuthenticated, getRole } = useAuth()
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  const role = getRole()
  if (role === 'Admin') return <Navigate to="/admin/dashboard" replace />
  if (role === 'Doctor') return <Navigate to="/doctor/dashboard" replace />
  return <Navigate to="/patient/dashboard" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoleRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Patient */}
        <Route element={<PrivateRoute role="Patient"><AppLayout /></PrivateRoute>}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/book" element={<BookAppointment />} />
          <Route path="/patient/appointments" element={<PatientAppointments />} />
          <Route path="/patient/profile" element={<PatientProfile />} />
        </Route>

        {/* Doctor */}
        <Route element={<PrivateRoute role="Doctor"><AppLayout /></PrivateRoute>}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
        </Route>

        {/* Admin */}
        <Route element={<PrivateRoute role="Admin"><AppLayout /></PrivateRoute>}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/patients" element={<AdminPatients />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
