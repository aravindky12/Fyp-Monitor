import { BrowserRouter, Routes, Route } from "react-router-dom";

/* COMPONENTS */
import LandingPage from "./components/LandingPage";

/* LOGIN PAGES */
import StudentLogin from "./pages/StudentLogin";
import FacultyLogin from "./pages/FacultyLogin";
import HodLogin from "./pages/HodLogin";
import AdminLogin from "./pages/AdminLogin";

import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import VerifyOtp from "./pages/VerifyOtp";
/* REGISTER */
import StudentRegister from "./pages/StudentRegister";

/* DASHBOARDS */
import StudentDashboard from "./pages/StudentDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import HodDashboard from "./pages/HodDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* LANDING */}
        <Route path="/" element={<LandingPage />} />

        {/* STUDENT */}
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/student/register" element={<StudentRegister />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />

        {/* FACULTY */}
        <Route path="/faculty/login" element={<FacultyLogin />} />
        <Route path="/faculty/dashboard" element={<FacultyDashboard />} />

        {/* HOD */}
        <Route path="/hod/login" element={<HodLogin />} />
        <Route path="/hod/dashboard" element={<HodDashboard />} />

        {/* ADMIN */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

<Route path="/student/verify-otp" element={<VerifyOtp />} />

<Route path="/student/forgot-password" element={<ForgotPassword />} />
<Route path="/student/reset-password" element={<ResetPassword />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
