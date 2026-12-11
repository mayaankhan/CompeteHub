import { useState, useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaListUl } from "react-icons/fa";
import PageHeader from "../../components/PageHeader";
import SearchBar from "../../components/SearchBar";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import EmptyState from "../../components/EmptyState";
import Modal from "../../components/Modal";
import useAsyncData from "../../hooks/useAsyncData";
import {
  getMySubmissions,
  deleteSubmission,
} from "../../services/organizerService";
import { formatDate } from "../../utils/dateUtils";
import { USE_MOCK } from "../../config/env";

const TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function MySubmissions() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data, loading, error, reload, setData } = useAsyncData(
    getMySubmissions,
    [],
  );

  const [notice, setNotice] = useState(location.state?.notice || "");
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState(null);
  const [actionError, setActionError] = useState("");

  // Clear the router state so a refresh doesn't show the notice again
  useEffect(() => {
    if (location.state?.notice) {
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const all = useMemo(() => data || [], [data]);
  const count = (status) => all.filter((c) => c.status === status).length;

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return all.filter(
      (c) =>
        (tab === "all" || c.status === tab) &&
        (!term || c.title.toLowerCase().includes(term)),
    );
  }, [all, tab, search]);

  const handleWithdraw = async (c) => {
    if (!window.confirm(`Withdraw "${c.title}"? This cannot be undone.`))
      return;
    setActionError("");
    try {
      await deleteSubmission(c.id);
      setData(all.filter((x) => x.id !== c.id));
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="My Submissions"
        subtitle="Track the review status of every competition you've submitted."
        actions={
          <Link to="/organizer/submit" className="btn btn-primary">
            Submit competition
          </Link>
        }
      />

      {notice && (
        <div className="alert alert-success d-flex justify-content-between align-items-center">
          <span>{notice}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Dismiss"
            onClick={() => setNotice("")}
          />
        </div>
      )}

      <div className="mb-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search your submissions"
        />
      </div>

      <div className="ch-tabs">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`ch-tab ${tab === t.value ? "active" : ""}`}
            onClick={() => setTab(t.value)}
          >
            {t.label} ({t.value === "all" ? all.length : count(t.value)})
          </button>
        ))}
      </div>

      {error && <ErrorAlert message={error} onRetry={reload} />}
      {actionError && <ErrorAlert message={actionError} />}
      {loading && !data && (
        <LoadingSpinner label="Loading your submissions..." />
      )}

      {data &&
        (visible.length === 0 ? (
          <EmptyState
            icon={FaListUl}
            title={
              all.length === 0
                ? "No submissions yet"
                : "No matching submissions"
            }
            message={
              all.length === 0
                ? "Submit your first competition and it will appear here with its review status."
                : "Try a different tab or search term."
            }
            action={
              all.length === 0 && (
                <Link to="/organizer/submit" className="btn btn-primary">
                  Submit a competition
                </Link>
              )
            }
          />
        ) : (
          visible.map((c) => {
            const canEdit =
              c.status === "pending" || (USE_MOCK && c.status === "rejected");
            const canWithdraw =
              c.status === "pending" || c.status === "rejected";
            return (
              <div key={c.id} className="ch-list-item">
                <div className="ch-list-main">
                  <span className="ch-list-title">{c.title}</span>
                  <div className="small text-secondary">
                    {c.category} &middot; {c.mode} &middot; Deadline{" "}
                    {formatDate(c.deadline)}
                  </div>
                  <div className="small text-secondary">
                    Submitted {formatDate(c.submittedAt)}
                  </div>
                  {c.status === "rejected" && (
                    <div className="ch-rejection">
                      <strong>Rejected:</strong>{" "}
                      {c.rejectionReason || "No reason was provided."}
                    </div>
                  )}
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <StatusBadge status={c.status} />
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setViewing(c)}
                  >
                    View
                  </button>
                  {canEdit && (
                    <Link
                      to={`/organizer/submissions/${c.id}/edit`}
                      className={`btn btn-sm ${c.status === "rejected" ? "btn-primary" : "btn-outline-primary"}`}
                    >
                      {c.status === "rejected" ? "Edit and resubmit" : "Edit"}
                    </Link>
                  )}
                  {canWithdraw && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => handleWithdraw(c)}
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ))}

      {viewing && (
        <Modal title={viewing.title} onClose={() => setViewing(null)}>
          <div className="d-flex gap-2 flex-wrap mb-3">
            <StatusBadge status={viewing.status} />
            <span className="ch-chip accent">{viewing.category}</span>
            <span className="ch-chip">{viewing.mode}</span>
          </div>

          {viewing.status === "rejected" && (
            <div className="ch-rejection mb-3">
              <strong>Rejected:</strong>{" "}
              {viewing.rejectionReason || "No reason was provided."}
            </div>
          )}

          <p>{viewing.description}</p>

          <ul className="ch-detail-list mb-3">
            <li>
              <span>Organizer</span>
              <span>{viewing.organizer}</span>
            </li>
            {viewing.prize && (
              <li>
                <span>Prize</span>
                <span>{viewing.prize}</span>
              </li>
            )}
            <li>
              <span>Register by</span>
              <span>{formatDate(viewing.deadline)}</span>
            </li>
            <li>
              <span>Dates</span>
              <span>
                {viewing.startDate === viewing.endDate
                  ? formatDate(viewing.startDate)
                  : `${formatDate(viewing.startDate)} - ${formatDate(viewing.endDate)}`}
              </span>
            </li>
            <li>
              <span>Location</span>
              <span>{viewing.location || (viewing.mode === "Online" ? "Online" : "—")}</span>
            </li>
            <li>
              <span>Eligibility</span>
              <span>{viewing.eligibility}</span>
            </li>
          </ul>

          {(viewing.requiredSkills || []).length > 0 && (
            <div className="d-flex flex-wrap gap-2 mb-3">
              {viewing.requiredSkills.map((s) => (
                <span key={s} className="ch-tag">
                  {s}
                </span>
              ))}
            </div>
          )}

          {viewing.registrationUrl && (
            <a
              href={viewing.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="small"
            >
              {viewing.registrationUrl}
            </a>
          )}
        </Modal>
      )}
    </>
  );
}
