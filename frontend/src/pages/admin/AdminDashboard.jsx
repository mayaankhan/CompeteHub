import { Link } from "react-router-dom";
import {
  FaUsers,
  FaTrophy,
  FaHourglassHalf,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import DashboardBanner from "../../components/DashboardBanner";
import StatCard from "../../components/StatCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import useAsyncData from "../../hooks/useAsyncData";
import { getAdminSummary } from "../../services/adminService";
import { formatDate, timeAgo } from "../../utils/dateUtils";

export default function AdminDashboard() {
  const { data, error, reload } = useAsyncData(getAdminSummary, []);

  if (error) return <ErrorAlert message={error} onRetry={reload} />;
  if (!data) return <LoadingSpinner label="Loading platform statistics..." />;

  return (
    <>
      <DashboardBanner
        pill={
          data.pending > 0
            ? `${data.pending} submission${data.pending === 1 ? "" : "s"} waiting for review`
            : undefined
        }
        title="Admin Dashboard"
        subtitle="An overview of everything on CompeteHub."
      >
        <Link to="/admin/review" className="btn btn-primary">
          Review submissions
        </Link>
        <Link to="/admin/competitions" className="btn btn-outline-secondary">
          Manage competitions
        </Link>
      </DashboardBanner>

      <div className="ch-stat-grid mb-4">
        <StatCard
          icon={FaUsers}
          label="Total users"
          value={data.totalUsers ?? "N/A"}
        />
        <StatCard
          icon={FaTrophy}
          label="Total competitions"
          value={data.totalCompetitions}
        />
        <StatCard
          icon={FaHourglassHalf}
          label="Pending submissions"
          value={data.pending}
          variant="warning"
        />
        <StatCard
          icon={FaCheckCircle}
          label="Approved"
          value={data.approved}
          variant="success"
        />
        <StatCard
          icon={FaTimesCircle}
          label="Rejected"
          value={data.rejected}
          variant="danger"
        />
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="ch-card h-100">
            <h2 className="ch-section-title">Recent platform activity</h2>
            {data.recentActivity.length === 0 ? (
              <p className="text-secondary mb-0">
                {data.usersUnavailable
                  ? "Platform activity logs are not provided by the current backend API."
                  : "Activity will appear here as users sign up, organizers submit competitions and you review them."}
              </p>
            ) : (
              <ul className="ch-activity">
                {data.recentActivity.map((a) => (
                  <li key={a.id}>
                    <span>{a.text}</span>
                    <small className="text-secondary text-nowrap">
                      {timeAgo(a.time)}
                    </small>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="ch-card mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="ch-section-title mb-0">Waiting for review</h2>
              <Link to="/admin/review" className="small">
                Open queue
              </Link>
            </div>
            {data.pendingQueue.length === 0 ? (
              <p className="text-secondary mb-0">
                Nothing to review. You're all caught up.
              </p>
            ) : (
              <ul className="ch-activity">
                {data.pendingQueue.map((c) => (
                  <li key={c.id}>
                    <span>
                      {c.title}
                      <small className="d-block text-secondary">
                        {c.organizer} &middot; {formatDate(c.submittedAt)}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="ch-card">
            <h2 className="ch-section-title">Users by role</h2>
            {data.usersUnavailable ? (
              <p className="text-secondary mb-0">
                User directory statistics require an admin users endpoint that is
                not available in the current backend.
              </p>
            ) : (
              <ul className="ch-detail-list">
                <li>
                  <span>Students</span>
                  <span>{data.students}</span>
                </li>
                <li>
                  <span>Organizers</span>
                  <span>{data.organizers}</span>
                </li>
                <li>
                  <span>Admins</span>
                  <span>{data.admins}</span>
                </li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
