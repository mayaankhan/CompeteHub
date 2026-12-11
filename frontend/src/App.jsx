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

import StudentDashboard from "./pages/student/StudentDashboard.jsx";
import BrowseCompetitions from "./pages/student/BrowseCompetitions.jsx";
import CompetitionDetails from "./pages/student/CompetitionDetails.jsx";
import Recommended from "./pages/student/Recommended.jsx";
import SavedCompetitions from "./pages/student/SavedCompetitions.jsx";
import MyRegistrations from "./pages/student/MyRegistrations.jsx";
import Achievements from "./pages/student/Achievements.jsx";

import OrganizerDashboard from "./pages/organizer/OrganizerDashboard.jsx";
import SubmitCompetition from "./pages/organizer/SubmitCompetition.jsx";
import MySubmissions from "./pages/organizer/MySubmissions.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import ManageCompetitions from "./pages/admin/ManageCompetitions.jsx";
import ReviewSubmissions from "./pages/admin/ReviewSubmissions.jsx";
import AdminEditCompetition from "./pages/admin/AdminEditCompetition.jsx";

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
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="browse" element={<BrowseCompetitions />} />
          <Route path="competitions/:id" element={<CompetitionDetails />} />
          <Route path="recommended" element={<Recommended />} />
          <Route path="saved" element={<SavedCompetitions />} />
          <Route path="registrations" element={<MyRegistrations />} />
          <Route path="achievements" element={<Achievements />} />
        </Route>
      </Route>

      {/* Organizer area */}
      <Route element={<ProtectedRoute allowedRoles={["organizer"]} />}>
        <Route path="/organizer" element={<OrganizerLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<OrganizerDashboard />} />
          <Route path="submit" element={<SubmitCompetition />} />
          <Route path="submissions" element={<MySubmissions />} />
          <Route path="submissions/:id/edit" element={<SubmitCompetition />} />
        </Route>
      </Route>

      {/* Admin area */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="competitions" element={<ManageCompetitions />} />
          <Route
            path="competitions/:id/edit"
            element={<AdminEditCompetition />}
          />
          <Route path="review" element={<ReviewSubmissions />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
