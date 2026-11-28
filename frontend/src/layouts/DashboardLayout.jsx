import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { mockNotifications } from "../mock/notifications";

// TEMPORARY: Stage 3 replaces this with the real logged-in user from AuthContext
const demoUsers = {
  student: { name: "Demo Student", role: "student" },
  organizer: { name: "Demo Organizer", role: "organizer" },
  admin: { name: "Demo Admin", role: "admin" },
};

export default function DashboardLayout({ role }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = demoUsers[role];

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
          notifications={mockNotifications}
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={() => console.log("Logout - connected in Stage 3")}
        />
        <main className="ch-content">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
