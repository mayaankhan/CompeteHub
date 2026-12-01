import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaMedal, FaPlus, FaFilePdf } from "react-icons/fa";
import PageHeader from "../../components/PageHeader";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import EmptyState from "../../components/EmptyState";
import Modal from "../../components/Modal";
import AchievementForm from "../../components/AchievementForm";
import useAsyncData from "../../hooks/useAsyncData";
import {
  getAchievements,
  addAchievement,
  updateAchievement,
  deleteAchievement,
} from "../../services/achievementService";
import { openInNewTab } from "../../utils/fileUtils";
import { formatDate } from "../../utils/dateUtils";

export default function Achievements() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data, loading, error, reload, setData } = useAsyncData(
    getAchievements,
    [],
  );

  // modal = null | { mode: "add" | "edit", item }
  const [modal, setModal] = useState(() =>
    location.state?.prefill
      ? { mode: "add", item: location.state.prefill }
      : null,
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");

  // Clear the router state so a refresh doesn't reopen the form
  useEffect(() => {
    if (location.state?.prefill) {
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = data || [];

  const closeModal = () => {
    setModal(null);
    setFormError("");
  };

  const handleSave = async (form) => {
    setSaving(true);
    setFormError("");
    try {
      if (modal.mode === "edit") {
        const updated = await updateAchievement(modal.item.id, form);
        setData(list.map((a) => (a.id === updated.id ? updated : a)));
      } else {
        const created = await addAchievement(form);
        setData([created, ...list]);
      }
      closeModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this achievement? This cannot be undone."))
      return;
    setActionError("");
    try {
      await deleteAchievement(id);
      setData(list.filter((a) => a.id !== id));
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="My Portfolio"
        subtitle="Your achievements and certificates in one place."
        actions={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModal({ mode: "add", item: null })}
          >
            <FaPlus className="me-2" />
            Add achievement
          </button>
        }
      />

      {error && <ErrorAlert message={error} onRetry={reload} />}
      {actionError && <ErrorAlert message={actionError} />}
      {loading && !data && (
        <LoadingSpinner label="Loading your achievements..." />
      )}

      {data &&
        (list.length === 0 ? (
          <EmptyState
            icon={FaMedal}
            title="No achievements yet"
            message="Add your first result and upload your certificate to start your portfolio."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModal({ mode: "add", item: null })}
              >
                Add achievement
              </button>
            }
          />
        ) : (
          <div className="row g-3">
            {list.map((a) => (
              <div key={a.id} className="col-12 col-md-6 col-xl-4">
                <article className="ch-card ch-achievement">
                  <div>
                    <span className="ch-chip accent mb-2">{a.result}</span>
                    <h3 className="ch-competition-title">
                      {a.competitionName}
                    </h3>
                    <p className="small text-secondary mb-0">
                      {formatDate(a.date)}
                    </p>
                  </div>

                  {a.description && (
                    <p className="small mb-0">{a.description}</p>
                  )}

                  {a.certificate &&
                    (a.certificate.type.startsWith("image/") ? (
                      <img
                        src={a.certificate.dataUrl}
                        alt={`Certificate for ${a.competitionName}`}
                        className="ch-cert-thumb"
                      />
                    ) : (
                      <div className="ch-cert-file">
                        <FaFilePdf /> {a.certificate.name}
                      </div>
                    ))}

                  <div className="d-flex flex-wrap gap-2 mt-auto">
                    {a.certificate && (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openInNewTab(a.certificate.dataUrl)}
                        >
                          View
                        </button>
                        <a
                          className="btn btn-sm btn-outline-secondary"
                          href={a.certificate.dataUrl}
                          download={a.certificate.name}
                        >
                          Download
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => setModal({ mode: "edit", item: a })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => handleDelete(a.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              </div>
            ))}
          </div>
        ))}

      {modal && (
        <Modal
          title={modal.mode === "edit" ? "Edit achievement" : "Add achievement"}
          onClose={closeModal}
        >
          {formError && (
            <div className="alert alert-danger py-2">{formError}</div>
          )}
          <AchievementForm
            initial={modal.item}
            onSubmit={handleSave}
            onCancel={closeModal}
            saving={saving}
          />
        </Modal>
      )}
    </>
  );
}
