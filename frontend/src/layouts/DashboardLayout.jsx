import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import useAuth from "../hooks/useAuth";
import useAsyncData from "../hooks/useAsyncData";
import { getNotifications } from "../services/notificationService";

export default function DashboardLayout({ role }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const notifications = useAsyncData(getNotifications, []);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="ch-app">
      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="ch-main">
        <Navbar
          user={user}
          notifications={notifications.data || []}
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />
        <main className="ch-content">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
