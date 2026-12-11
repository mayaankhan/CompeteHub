import { Link } from "react-router-dom";
import {
  FaListUl,
  FaHourglassHalf,
  FaCheckCircle,
  FaTimesCircle,
  FaPlus,
} from "react-icons/fa";
import DashboardBanner from "../../components/DashboardBanner";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import useAuth from "../../hooks/useAuth";
import useAsyncData from "../../hooks/useAsyncData";
import { getOrganizerSummary } from "../../services/organizerService";
import { formatDate } from "../../utils/dateUtils";
import { USE_MOCK } from "../../config/env";

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const { data, error, reload } = useAsyncData(getOrganizerSummary, []);

  if (error) return <ErrorAlert message={error} onRetry={reload} />;
  if (!data) return <LoadingSpinner label="Loading your dashboard..." />;

  const firstName = (user?.name || user?.fullName || "Organizer").split(" ")[0];

  return (
    <>
      <DashboardBanner
        pill={
          data.pending > 0
            ? `${data.pending} submission${data.pending === 1 ? "" : "s"} waiting for review`
            : undefined
        }
        title={`Welcome, ${firstName}`}
        subtitle="Manage the competitions you've submitted to CompeteHub."
      >
        <Link to="/organizer/submit" className="btn btn-primary">
          <FaPlus className="me-2" />
          Submit competition
        </Link>
        <Link to="/organizer/submissions" className="btn btn-outline-secondary">
          My submissions
        </Link>
      </DashboardBanner>

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaListUl}
            label="Total submitted"
            value={data.total}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaHourglassHalf}
            label="Pending review"
            value={data.pending}
            variant="warning"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaCheckCircle}
            label="Approved"
            value={data.approved}
            variant="success"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaTimesCircle}
            label="Rejected"
            value={data.rejected}
            variant="danger"
          />
        </div>
      </div>

      {data.needsAttention.length > 0 && (
        <div className="ch-card ch-reminder mb-4">
          <h2 className="ch-section-title">Needs your attention</h2>
          <p className="small text-secondary">
            These submissions were rejected. Fix the issues and resubmit them.
          </p>
          <ul className="ch-activity">
            {data.needsAttention.map((c) => (
              <li key={c.id}>
                <span>
                  {c.title}
                  <small className="d-block text-secondary">
                    {c.rejectionReason || "No reason was provided."}
                  </small>
                </span>
                <Link
                  to={
                    USE_MOCK
                      ? `/organizer/submissions/${c.id}/edit`
                      : "/organizer/submissions"
                  }
                  className="btn btn-sm btn-outline-primary"
                >
                  {USE_MOCK ? "Edit and resubmit" : "View submission"}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="ch-card">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h2 className="ch-section-title mb-0">Recent submissions</h2>
          <Link to="/organizer/submissions" className="small">
            See all
          </Link>
        </div>

        {data.recent.length === 0 ? (
          <p className="text-secondary mb-0">
            You haven't submitted anything yet. Use the button above to submit
            your first competition.
          </p>
        ) : (
          <ul className="ch-activity">
            {data.recent.map((c) => (
              <li key={c.id}>
                <span>
                  {c.title}
                  <small className="d-block text-secondary">
                    Submitted {formatDate(c.submittedAt)}
                  </small>
                </span>
                <StatusBadge status={c.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
