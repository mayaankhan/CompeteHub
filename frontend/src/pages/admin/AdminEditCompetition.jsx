import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import PageHeader from "../../components/PageHeader";
import CompetitionForm from "../../components/CompetitionForm";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import useAsyncData from "../../hooks/useAsyncData";
import {
  getCompetitionByIdAdmin,
  updateCompetitionAsAdmin,
} from "../../services/adminService";

export default function AdminEditCompetition() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    data: competition,
    loading,
    error,
  } = useAsyncData(() => getCompetitionByIdAdmin(id), [id]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const backLink = (
    <Link to="/admin/competitions" className="ch-back-link">
      <FaArrowLeft /> Back to competitions
    </Link>
  );

  if (loading && !competition)
    return <LoadingSpinner label="Loading competition..." />;
  if (error) {
    return (
      <>
        {backLink}
        <ErrorAlert message={error} />
      </>
    );
  }

  const handleSubmit = async (form) => {
    setSaving(true);
    setFormError("");
    try {
      await updateCompetitionAsAdmin(id, form);
      navigate("/admin/competitions", {
        state: { notice: `"${form.title.trim()}" was updated.` },
      });
    } catch (err) {
      setFormError(err.message);
      setSaving(false);
    }
  };

  return (
    <>
      {backLink}
      <PageHeader
        title="Edit Competition"
        subtitle="Changes apply immediately. The status stays the same."
        actions={<StatusBadge status={competition.status} />}
      />

      {formError && <ErrorAlert message={formError} />}

      <CompetitionForm
        key={id}
        initial={competition}
        onSubmit={handleSubmit}
        saving={saving}
        submitLabel="Save changes"
        cancelTo="/admin/competitions"
        allowPastDeadline
      />
    </>
  );
}
