import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import PageHeader from "../../components/PageHeader";
import CompetitionForm from "../../components/CompetitionForm";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import useAsyncData from "../../hooks/useAsyncData";
import {
  submitCompetition,
  updateSubmission,
  getSubmissionById,
} from "../../services/organizerService";
import { USE_MOCK } from "../../config/env";

export default function SubmitCompetition() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const {
    data: existing,
    loading,
    error,
  } = useAsyncData(
    () => (isEdit ? getSubmissionById(id) : Promise.resolve(null)),
    [id],
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const backLink = (
    <Link to="/organizer/submissions" className="ch-back-link">
      <FaArrowLeft /> Back to my submissions
    </Link>
  );

  if (isEdit && loading)
    return <LoadingSpinner label="Loading submission..." />;
  if (isEdit && error) {
    return (
      <>
        {backLink}
        <ErrorAlert message={error} />
      </>
    );
  }
  if (isEdit && existing?.status === "approved") {
    return (
      <>
        {backLink}
        <ErrorAlert message="Approved competitions can't be edited here. Please contact an admin to request changes." />
      </>
    );
  }
  if (isEdit && !USE_MOCK && existing?.status === "rejected") {
    return (
      <>
        {backLink}
        <ErrorAlert message="Rejected competitions cannot be edited. Please submit a new competition instead." />
      </>
    );
  }

  const wasRejected = existing?.status === "rejected";

  const handleSubmit = async (form) => {
    setSaving(true);
    setFormError("");
    try {
      if (isEdit) {
        await updateSubmission(id, form);
      } else {
        await submitCompetition(form);
      }
      const notice = !isEdit
        ? "Your competition was submitted and is waiting for admin review."
        : wasRejected
          ? "Your competition was resubmitted and is waiting for admin review."
          : "Your changes were saved.";
      navigate("/organizer/submissions", { state: { notice } });
    } catch (err) {
      setFormError(err.message);
      setSaving(false);
    }
  };

  return (
    <>
      {isEdit && backLink}
      <PageHeader
        title={isEdit ? "Edit Submission" : "Submit a Competition"}
        subtitle={
          isEdit
            ? wasRejected
              ? "Fix the issues below and resubmit for review."
              : "Your changes will be reviewed again by an admin."
            : "Fill in the details. An admin will review it before students can see it."
        }
      />

      {wasRejected && (
        <div className="ch-rejection mb-3">
          <strong>Rejected:</strong>{" "}
          {existing.rejectionReason || "No reason was provided."}
        </div>
      )}
      {formError && <ErrorAlert message={formError} />}

      <CompetitionForm
        key={id || "new"}
        initial={existing}
        onSubmit={handleSubmit}
        saving={saving}
        submitLabel={
          wasRejected
            ? "Resubmit for review"
            : isEdit
              ? "Save changes"
              : "Submit for review"
        }
        cancelTo="/organizer/submissions"
      />
    </>
  );
}
