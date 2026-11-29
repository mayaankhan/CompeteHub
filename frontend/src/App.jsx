import { Routes, Route, Navigate } from "react-router-dom";

import AuthLayout from "./layouts/AuthLayout.jsx";
import StudentLayout from "./layouts/StudentLayout.jsx";
import OrganizerLayout from "./layouts/OrganizerLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicOnlyRoute from "./components/PublicOnlyRoute.jsx";

import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";
import NotFound from "./pages/NotFound.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public pages (logged-in users are redirected to their dashboard) */}
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
      </Route>

      {/* Reset link can be opened by anyone */}
      <Route element={<AuthLayout />}>
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* Student area */}
      <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route
            path="dashboard"
            element={<ComingSoon title="Student Dashboard" />}
          />
          <Route
            path="browse"
            element={<ComingSoon title="Browse Competitions" />}
          />
          <Route
            path="recommended"
            element={<ComingSoon title="Recommended Competitions" />}
          />
          <Route
            path="saved"
            element={<ComingSoon title="Saved Competitions" />}
          />
          <Route
            path="registrations"
            element={<ComingSoon title="My Registrations" />}
          />
          <Route
            path="achievements"
            element={<ComingSoon title="My Portfolio" />}
          />
          <Route
            path="competitions/:id"
            element={<ComingSoon title="Competition Details" />}
          />
        </Route>
      </Route>

      {/* Organizer area */}
      <Route element={<ProtectedRoute allowedRoles={["organizer"]} />}>
        <Route path="/organizer" element={<OrganizerLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route
            path="dashboard"
            element={<ComingSoon title="Organizer Dashboard" />}
          />
          <Route
            path="submit"
            element={<ComingSoon title="Submit Competition" />}
          />
          <Route
            path="submissions"
            element={<ComingSoon title="My Submissions" />}
          />
        </Route>
      </Route>

      {/* Admin area */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route
            path="dashboard"
            element={<ComingSoon title="Admin Dashboard" />}
          />
          <Route
            path="competitions"
            element={<ComingSoon title="Manage Competitions" />}
          />
          <Route
            path="review"
            element={<ComingSoon title="Review Submissions" />}
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
