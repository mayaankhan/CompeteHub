import { FaBars } from "react-icons/fa";
import NotificationBell from "./NotificationBell";
import { USE_MOCK } from "../config/env";

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Navbar({ user, notifications, onMenuClick, onLogout }) {
  return (
    <header className="ch-topbar">
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="ch-icon-btn d-lg-none"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <FaBars />
        </button>
        <span className="text-secondary d-none d-sm-inline">
          Welcome, {user.name.split(" ")[0]}
        </span>
        {USE_MOCK && <span className="ch-chip">Mock data</span>}
      </div>

      <div className="d-flex align-items-center gap-2">
        <NotificationBell notifications={notifications} />

        <div className="dropdown">
          <button
            type="button"
            className="ch-profile-btn"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <span className="ch-avatar">{getInitials(user.name)}</span>
            <span className="d-none d-md-block text-start">
              <span className="ch-profile-name">{user.name}</span>
              <small className="text-secondary text-capitalize">
                {user.role}
              </small>
            </span>
          </button>
          <ul className="dropdown-menu dropdown-menu-end">
            <li>
              <span className="dropdown-item-text text-secondary small text-capitalize">
                Signed in as {user.role}
              </span>
            </li>
            <li>
              <hr className="dropdown-divider" />
            </li>
            <li>
              <button
                type="button"
                className="dropdown-item"
                onClick={onLogout}
              >
                Log out
              </button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}
