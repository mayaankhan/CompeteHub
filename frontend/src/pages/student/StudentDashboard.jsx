import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaTrophy,
  FaBookmark,
  FaClipboardList,
  FaCheckCircle,
} from "react-icons/fa";
import DashboardBanner from "../../components/DashboardBanner";
import StatCard from "../../components/StatCard";
import CompetitionCard from "../../components/CompetitionCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import useAuth from "../../hooks/useAuth";
import useAsyncData from "../../hooks/useAsyncData";
import useSavedIds from "../../hooks/useSavedIds";
import {
  getDashboardSummary,
  getReminderStatus,
  subscribeToReminders,
  unsubscribeFromReminders,
} from "../../services/registrationService";
import { getRecommendedCompetitions } from "../../services/competitionService";
import { getDeadlineInfo, timeAgo } from "../../utils/dateUtils";

export default function StudentDashboard() {
  const { user } = useAuth();
  const summary = useAsyncData(getDashboardSummary, []);
  const recommended = useAsyncData(getRecommendedCompetitions, []);
  const { savedIds, toggleSave } = useSavedIds();

  const [reminderStatus, setReminderStatus] = useState(null);
  const [reminderLoading, setReminderLoading] = useState(true);
  const [reminderActionLoading, setReminderActionLoading] = useState(false);
  const [reminderMessage, setReminderMessage] = useState("");
  const [reminderError, setReminderError] = useState("");

  useEffect(() => {
    const loadReminderStatus = async () => {
      try {
        const status = await getReminderStatus();
        setReminderStatus(status);
      } catch (error) {
        setReminderError(error.message);
      } finally {
        setReminderLoading(false);
      }
    };

    loadReminderStatus();
  }, []);

  if (summary.error)
    return <ErrorAlert message={summary.error} onRetry={summary.reload} />;
  if (!summary.data)
    return <LoadingSpinner label="Loading your dashboard..." />;

  const s = summary.data;
  const preview = (recommended.data || []).slice(0, 3);
  const firstName = (user?.name || user?.fullName || "Student").split(" ")[0];

  const handleToggle = async (id) => {
    await toggleSave(id);
    summary.reload(); // keep the Saved count up to date
  };

  const handleSubscribe = async () => {
    setReminderActionLoading(true);
    setReminderMessage("");
    setReminderError("");

    try {
      const response = await subscribeToReminders();
      setReminderStatus(response.data);
      setReminderMessage(response.message);
    } catch (error) {
      setReminderError(error.message);
    } finally {
      setReminderActionLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setReminderActionLoading(true);
    setReminderMessage("");
    setReminderError("");

    try {
      await unsubscribeFromReminders();
      setReminderStatus({
        subscribed: false,
        pendingConfirmation: false,
      });
      setReminderMessage("You have unsubscribed from email notifications.");
    } catch (error) {
      setReminderError(error.message);
    } finally {
      setReminderActionLoading(false);
    }
  };


  return (
    <>
      <DashboardBanner
        pill={
          s.upcomingDeadlines.length > 0
            ? `${s.upcomingDeadlines.length} competition${s.upcomingDeadlines.length === 1 ? "" : "s"} closing soon`
            : undefined
        }
        title={`Welcome back, ${firstName}`}
        subtitle="Here's what's happening with your competitions."
      >
        <Link to="/student/browse" className="btn btn-primary">
          Browse competitions
        </Link>
        <Link to="/student/recommended" className="btn btn-outline-secondary">
          View matches
        </Link>
      </DashboardBanner>

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaTrophy}
            label="Open competitions"
            value={s.availableCount}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaBookmark}
            label="Saved"
            value={s.savedCount}
            variant="success"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaClipboardList}
            label="Registered"
            value={s.registeredCount}
            variant="warning"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaCheckCircle}
            label="Completed"
            value={s.completedCount}
            variant="danger"
          />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-7">
          <div className="ch-card h-100">
            <h2 className="ch-section-title">Upcoming deadlines</h2>
            {s.upcomingDeadlines.length === 0 ? (
              <p className="text-secondary mb-0">
                No saved competitions are closing in the next 14 days.
              </p>
            ) : (
              <ul className="ch-activity">
                {s.upcomingDeadlines.map((c) => {
                  const info = getDeadlineInfo(c.deadline);
                  return (
                    <li key={c.id}>
                      <Link to={`/student/competitions/${c.id}`}>
                        {c.title}
                      </Link>
                      <span
                        className={`ch-deadline ${info.urgent ? "urgent" : ""}`}
                      >
                        {info.text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="ch-card h-100">
            <h2 className="ch-section-title">Recent activity</h2>
            {s.recentActivity.length === 0 ? (
              <p className="text-secondary mb-0">
                Nothing yet. Save or register for a competition to see it here.
              </p>
            ) : (
              <ul className="ch-activity">
                {s.recentActivity.map((a) => (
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
      </div>

      <div className="ch-card mb-4">
        <h2 className="ch-section-title">Deadline Email Notifications</h2>

        <p className="text-secondary">
          Receive email reminders about upcoming competition deadlines.
        </p>

        {reminderLoading ? (
          <p className="text-secondary mb-0">Checking subscription status...</p>
        ) : (
          <>
            <p>
              <strong>Subscription status: </strong>
              {reminderStatus?.subscribed
                ? "Active"
                : reminderStatus?.pendingConfirmation
                  ? "Pending Confirmation"
                  : "Not Subscribed"}
            </p>

            {reminderStatus?.pendingConfirmation && (
              <p className="text-info">
                Check Your Email: AWS SNS has sent a confirmation email.
                Click the confirmation link in that email to activate
                notifications.
              </p>
            )}

            {!reminderStatus?.subscribed &&
              !reminderStatus?.pendingConfirmation && (
                <button
                  className="btn btn-primary"
                  onClick={handleSubscribe}
                  disabled={reminderActionLoading}
                >
                  {reminderActionLoading
                    ? "Please wait..."
                    : "Enable Email Notifications"}
                </button>
              )}

            {reminderStatus?.subscribed && (
              <button
                className="btn btn-outline-danger"
                onClick={handleUnsubscribe}
                disabled={reminderActionLoading}
              >
                {reminderActionLoading
                  ? "Please wait..."
                  : "Unsubscribe from Notifications"}
              </button>
            )}
          </>
        )}

        {reminderMessage && (
          <p className="text-success mt-3 mb-0">{reminderMessage}</p>
        )}

        {reminderError && (
          <p className="text-danger mt-3 mb-0">{reminderError}</p>
        )}
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="ch-section-title mb-0">Recommended for you</h2>
        <Link to="/student/recommended" className="small">
          See all
        </Link>
      </div>

      {recommended.loading && !recommended.data ? (
        <LoadingSpinner label="Finding matches..." />
      ) : preview.length === 0 ? (
        <p className="text-secondary">
          No matches yet. Add interests and skills to your profile.
        </p>
      ) : (
        <div className="row g-3">
          {preview.map((c) => (
            <div key={c.id} className="col-12 col-md-6 col-xl-4">
              <CompetitionCard
                competition={c}
                isSaved={savedIds.includes(c.id)}
                onToggleSave={handleToggle}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
