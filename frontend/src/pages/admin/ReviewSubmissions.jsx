import { useState } from "react";
import { FaCheckCircle } from "react-icons/fa";
import PageHeader from "../../components/PageHeader";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import EmptyState from "../../components/EmptyState";
import CompetitionSummary from "../../components/CompetitionSummary";
import useAsyncData from "../../hooks/useAsyncData";
import {
  getPendingSubmissions,
  approveSubmission,
  rejectSubmission,
} from "../../services/adminService";
import { formatDate } from "../../utils/dateUtils";

const MAX_REASON = 500;

export default function ReviewSubmissions() {
  const { data, loading, error, reload, setData } = useAsyncData(
    getPendingSubmissions,
    [],
  );

  const [selectedId, setSelectedId] = useState(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  const list = data || [];
  // If the selected item is gone (just reviewed), fall back to the next one
  const selected = list.find((c) => c.id === selectedId) || list[0] || null;

  const resetReview = () => {
    setRejecting(false);
    setReason("");
    setReasonError("");
    setActionError("");
  };

  const selectSubmission = (id) => {
    setSelectedId(id);
    resetReview();
  };

  const handleApprove = async () => {
    setBusy(true);
    setActionError("");
    try {
      await approveSubmission(selected.id);
      setData(list.filter((c) => c.id !== selected.id));
      setNotice(
        `"${selected.title}" was approved and is now visible to students.`,
      );
      resetReview();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!reason.trim()) {
      setReasonError("Please provide a rejection reason.");
      return;
    }
    if (reason.trim().length > MAX_REASON) {
      setReasonError(`Keep the reason under ${MAX_REASON} characters.`);
      return;
    }
    setBusy(true);
    setActionError("");
    try {
      await rejectSubmission(selected.id, reason);
      setData(list.filter((c) => c.id !== selected.id));
      setNotice(`"${selected.title}" was rejected.`);
      resetReview();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Review Submissions"
        subtitle="Approve or reject competitions submitted by organizers."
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

      {error && <ErrorAlert message={error} onRetry={reload} />}
      {loading && !data && (
        <LoadingSpinner label="Loading pending submissions..." />
      )}

      {data &&
        (list.length === 0 ? (
          <EmptyState
            icon={FaCheckCircle}
            title="All caught up"
            message="There are no submissions waiting for review."
          />
        ) : (
          <div className="row g-3">
            <div className="col-12 col-lg-4">
              <div className="small text-secondary mb-2">
                Pending ({list.length}), oldest first
              </div>
              {list.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={`ch-queue-item ${selected && c.id === selected.id ? "active" : ""}`}
                  onClick={() => selectSubmission(c.id)}
                >
                  <div className="fw-medium">{c.title}</div>
                  <small className="text-secondary">
                    {c.organizer} &middot; {formatDate(c.submittedAt)}
                  </small>
                </button>
              ))}
            </div>

            <div className="col-12 col-lg-8">
              {selected && (
                <div className="ch-card">
                  <h2 className="h4 mb-3">{selected.title}</h2>
                  <CompetitionSummary competition={selected} />

                  <hr className="my-4" />

                  {actionError && <ErrorAlert message={actionError} />}

                  {rejecting ? (
                    <>
                      <FormField
                        label="Reason for rejection"
                        name="reason"
                        as="textarea"
                        value={reason}
                        onChange={(e) => {
                          setReason(e.target.value);
                          setReasonError("");
                        }}
                        error={reasonError}
                        placeholder="Tell the organizer what to fix. They will see this message."
                      />
                      <div className="ch-hint mb-3">
                        {reason.length}/{MAX_REASON} characters
                      </div>
                      <div className="d-flex justify-content-end gap-2">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={resetReview}
                          disabled={busy}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={handleReject}
                          disabled={busy}
                        >
                          {busy ? "Rejecting..." : "Confirm rejection"}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setRejecting(true)}
                        disabled={busy}
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleApprove}
                        disabled={busy}
                      >
                        {busy ? "Approving..." : "Approve"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
    </>
  );
}
