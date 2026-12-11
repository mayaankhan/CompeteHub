import { Outlet, Link } from "react-router-dom";
import { FaTrophy } from "react-icons/fa";

export default function AuthLayout() {
  return (
    <div className="ch-auth">
      <div className="ch-auth-card">
        <Link to="/" className="ch-brand ch-auth-brand">
          <FaTrophy /> CompeteHub
        </Link>
        <Outlet />
      </div>
      <p className="ch-auth-tagline">
        Hackathons, contests and case battles from every university in one
        place.
      </p>
    </div>
  );
}
