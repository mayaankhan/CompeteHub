import { FaBell } from "react-icons/fa";

export default function NotificationBell({ notifications = [] }) {
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="dropdown">
      <button
        type="button"
        className="ch-icon-btn position-relative"
        data-bs-toggle="dropdown"
        aria-expanded="false"
        aria-label="Notifications"
      >
        <FaBell />
        {unread > 0 && <span className="ch-notif-count">{unread}</span>}
      </button>

      <ul className="dropdown-menu dropdown-menu-end ch-notif-menu">
        <li className="dropdown-header">Notifications</li>
        {notifications.length === 0 && (
          <li>
            <span className="dropdown-item-text text-secondary">
              No new notifications
            </span>
          </li>
        )}
        {notifications.map((n) => (
          <li key={n.id}>
            <div className={`ch-notif-item ${n.read ? "" : "unread"}`}>
              <p className="mb-0">{n.message}</p>
              <small className="text-secondary">{n.time}</small>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
