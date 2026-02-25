import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";

import StudentDashboard from "./pages/StudentDashboard";
import LostFound from "./pages/LostFound";
import AuditoriumBooking from "./pages/AuditoriumBooking";
import CampusMap from "./pages/CampusMap";
import BloodSearch from "./pages/BloodSearch";
import AdminDashboard from "./pages/AdminDashboard";
import ProfileSettings from "./pages/ProfileSettings";
import BloodDonorChat from "./pages/BloodDonorChat";
import UnifiedChat from "./pages/UnifiedChat";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing/Public Pages */}
        <Route index element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />


        {/* Admin Dashboard */}
        <Route element={<PrivateRoute allowedRoles={['admin']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>


        {/* Student Dashboard (Layout Route)
            Sub-routes will render inside the StudentDashboard component 
            wherever you place the <Outlet /> tag.
        */}
        {/* Protected Student Dashboard Routes */}
        <Route element={<PrivateRoute />}>
          <Route path="/student/dashboard" element={<StudentDashboard />}>
            <Route path="lost-found" element={<LostFound />} />
            <Route path="auditorium" element={<AuditoriumBooking />} />
            <Route path="map" element={<CampusMap />} />
            <Route path="blood" element={<BloodSearch />} />
            <Route path="profile" element={<ProfileSettings />} />
            <Route path="blood-chat" element={<BloodDonorChat />} />
            <Route path="messages" element={<UnifiedChat />} />
          </Route>
        </Route>

        {/* Fallback - Redirects any unknown URL to the landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;