import { NavLink, Link } from "react-router-dom";
import { FaTrophy } from "react-icons/fa";
import { navLinksByRole } from "../config/navLinks";

export default function Sidebar({ role, isOpen, onClose }) {
  const links = navLinksByRole[role] || [];

  return (
    <>
      <aside className={`ch-sidebar ${isOpen ? "open" : ""}`}>
        <Link to="/" className="ch-brand ch-sidebar-brand" onClick={onClose}>
          <FaTrophy /> CompeteHub
        </Link>

        <nav className="ch-sidebar-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `ch-sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="ch-sidebar-role text-capitalize">{role} account</div>
      </aside>

      {isOpen && <div className="ch-backdrop" onClick={onClose} />}
    </>
  );
}
