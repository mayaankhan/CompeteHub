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
import CompetitionSummary from "../../components/CompetitionSummary";
import useAsyncData from "../../hooks/useAsyncData";
import {
  getAllCompetitionsAdmin,
  removeCompetitionAsAdmin,
} from "../../services/adminService";
import { formatDate } from "../../utils/dateUtils";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function ManageCompetitions() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data, loading, error, reload, setData } = useAsyncData(
    getAllCompetitionsAdmin,
    [],
  );

  const [notice, setNotice] = useState(location.state?.notice || "");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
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

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return all.filter(
      (c) =>
        (!status || c.status === status) &&
        (!term ||
          (c.title || "").toLowerCase().includes(term) ||
          (typeof c.organizer === "string"
            ? c.organizer
            : c.organizer?.fullName || ""
          )
            .toLowerCase()
            .includes(term)),
    );
  }, [all, search, status]);

  const handleRemove = async (c) => {
    const warning =
      c.status === "approved" ? " Students will no longer see it." : "";
    if (!window.confirm(`Remove "${c.title}" permanently?${warning}`)) return;
    setActionError("");
    try {
      await removeCompetitionAsAdmin(c.id);
      setData(all.filter((x) => x.id !== c.id));
      setNotice(`"${c.title}" was removed.`);
    } catch (err) {
      setActionError(err.message);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("");
  };

  return (
    <>
      <PageHeader
        title="Manage Competitions"
        subtitle="Every competition on the platform, whatever its status."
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

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-8">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name or organizer"
          />
        </div>
        <div className="col-12 col-md-4">
          <select
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={reload} />}
      {actionError && <ErrorAlert message={actionError} />}
      {loading && !data && <LoadingSpinner label="Loading competitions..." />}

      {data && (
        <>
          <p className="text-secondary small">
            Showing {visible.length} of {all.length} competitions
          </p>

          {visible.length === 0 ? (
            <EmptyState
              icon={FaListUl}
              title="No competitions found"
              message="Try a different search or status."
              action={
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetFilters}
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <div className="ch-card p-0">
              <div className="table-responsive">
                <table className="table ch-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Competition</th>
                      <th>Category</th>
                      <th>Deadline</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div className="fw-medium">{c.title}</div>
                          <small className="text-secondary">
                            {c.organizer}
                          </small>
                        </td>
                        <td className="text-nowrap">{c.category}</td>
                        <td className="text-nowrap">
                          {formatDate(c.deadline)}
                        </td>
                        <td>
                          <StatusBadge status={c.status} />
                        </td>
                        <td>
                          <div className="d-flex justify-content-end gap-2 flex-wrap">
                            {c.status === "pending" && (
                              <Link
                                to="/admin/review"
                                className="btn btn-sm btn-primary"
                              >
                                Review
                              </Link>
                            )}
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => setViewing(c)}
                            >
                              View
                            </button>
                            <Link
                              to={`/admin/competitions/${c.id}/edit`}
                              className="btn btn-sm btn-outline-secondary"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => handleRemove(c)}
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {viewing && (
        <Modal title={viewing.title} onClose={() => setViewing(null)}>
          <CompetitionSummary competition={viewing} />
        </Modal>
      )}
    </>
  );
}
