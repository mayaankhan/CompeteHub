import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaClipboardList } from "react-icons/fa";
import PageHeader from "../../components/PageHeader";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";
import useAsyncData from "../../hooks/useAsyncData";
import {
  getRegistrations,
  getDeadlineReminders,
  markCompleted,
  unregister,
} from "../../services/registrationService";
import { addDays, formatDate, getDeadlineInfo } from "../../utils/dateUtils";
import { extractOrganizerName } from "../../utils/normalizeBackend";
import { USE_MOCK } from "../../config/env";

export default function MyRegistrations() {
  const navigate = useNavigate();
  const { data, loading, error, reload, setData } = useAsyncData(
    getRegistrations,
    [],
  );
  const reminders = useAsyncData(getDeadlineReminders, []);
  const [tab, setTab] = useState("registered");
  const [actionError, setActionError] = useState("");

  const all = data || [];
  const visible = all.filter((r) => (r.status || "").toLowerCase() === tab);
  const count = (status) =>
    all.filter((r) => (r.status || "").toLowerCase() === status).length;

  const handleComplete = async (id) => {
    setActionError("");
    try {
      await markCompleted(id);
      setData(
        all.map((r) =>
          r.competitionId === id
            ? {
                ...r,
                status: "completed",
                completedAt: new Date().toISOString(),
              }
            : r,
        ),
      );
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleUnregister = async (id) => {
    const promptText = USE_MOCK
      ? "Remove this registration from your list?"
      : "Cancel this registration?";
    if (!window.confirm(promptText)) return;
    setActionError("");
    try {
      await unregister(id);
      if (USE_MOCK) {
        setData(all.filter((r) => r.competitionId !== id));
      } else {
        setData(
          all.map((r) =>
            r.competitionId === id ? { ...r, status: "cancelled" } : r,
          ),
        );
      }
    } catch (err) {
      setActionError(err.message);
    }
  };

  const addToPortfolio = (competition) => {
    navigate("/student/achievements", {
      state: {
        prefill: {
          competitionName: competition?.title || "",
          date: addDays(0),
        },
      },
    });
  };

  return (
    <>
      <PageHeader
        title="My Registrations"
        subtitle="Track competitions you've registered for and the ones you've finished."
      />

      {reminders.data && reminders.data.length > 0 && (
        <div className="ch-card ch-reminder mb-4">
          <h2 className="ch-section-title">Deadline reminders</h2>
          <p className="small text-secondary">
            Saved or registered competitions closing within a week:
          </p>
          <ul className="ch-activity">
            {reminders.data.map((c) => {
              const compId = c.id || c.competitionId;
              const info = getDeadlineInfo(c.deadline || c.registrationDeadline);
              return (
                <li key={compId}>
                  <Link to={`/student/competitions/${compId}`}>{c.title}</Link>
                  <span className="ch-deadline urgent">{info.text}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="ch-tabs">
        <button
          type="button"
          className={`ch-tab ${tab === "registered" ? "active" : ""}`}
          onClick={() => setTab("registered")}
        >
          Registered ({count("registered")})
        </button>
        <button
          type="button"
          className={`ch-tab ${tab === "completed" ? "active" : ""}`}
          onClick={() => setTab("completed")}
        >
          Completed ({count("completed")})
        </button>
        {!USE_MOCK && (
          <button
            type="button"
            className={`ch-tab ${tab === "cancelled" ? "active" : ""}`}
            onClick={() => setTab("cancelled")}
          >
            Cancelled ({count("cancelled")})
          </button>
        )}
      </div>

      {error && <ErrorAlert message={error} onRetry={reload} />}
      {actionError && <ErrorAlert message={actionError} />}
      {loading && !data && <LoadingSpinner label="Loading registrations..." />}

      {data &&
        (visible.length === 0 ? (
          <EmptyState
            icon={FaClipboardList}
            title={
              tab === "registered"
                ? "No active registrations"
                : tab === "completed"
                  ? "No completed competitions yet"
                  : "No cancelled registrations"
            }
            message={
              tab === "registered"
                ? "When you register for a competition, mark it on its details page and it will appear here."
                : tab === "completed"
                  ? "Mark a registered competition as completed once it's over."
                  : "Cancelled registrations will appear here."
            }
            action={
              tab === "registered" && (
                <Link to="/student/browse" className="btn btn-primary">
                  Browse competitions
                </Link>
              )
            }
          />
        ) : (
          visible.map((r) => {
            const c = r.competition;
            const status = (r.status || "").toLowerCase();
            return (
              <div key={r.competitionId} className="ch-list-item">
                <div>
                  {c ? (
                    <Link
                      to={`/student/competitions/${c.id || r.competitionId}`}
                      className="ch-list-title"
                    >
                      {c.title}
                    </Link>
                  ) : (
                    <span className="ch-list-title text-secondary">
                      Competition no longer available
                    </span>
                  )}
                  {c && (
                    <div className="small text-secondary">
                      {extractOrganizerName(c.organizer)} &middot; {c.mode}
                    </div>
                  )}
                  <div className="small text-secondary mt-1">
                    {status === "completed"
                      ? `Completed on ${formatDate(r.completedAt)}`
                      : status === "cancelled"
                        ? `Cancelled on ${formatDate(r.cancelledAt || r.updatedAt)}`
                        : c
                          ? `Starts ${formatDate(c.startDate)}`
                          : `Registered on ${formatDate(r.registeredAt)}`}
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <StatusBadge status={status} />
                  {status === "registered" ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => handleComplete(r.competitionId)}
                      >
                        Mark completed
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => handleUnregister(r.competitionId)}
                      >
                        {USE_MOCK ? "Remove" : "Cancel"}
                      </button>
                    </>
                  ) : status === "completed" && c ? (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => addToPortfolio(c)}
                    >
                      Add to portfolio
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })
        ))}
    </>
  );
}
