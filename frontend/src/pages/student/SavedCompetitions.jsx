import { useState } from "react";
import { Link } from "react-router-dom";
import { FaBookmark } from "react-icons/fa";
import PageHeader from "../../components/PageHeader";
import CompetitionCard from "../../components/CompetitionCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import EmptyState from "../../components/EmptyState";
import useAsyncData from "../../hooks/useAsyncData";
import {
  getSavedCompetitions,
  removeSaved,
} from "../../services/registrationService";

export default function SavedCompetitions() {
  const { data, loading, error, reload, setData } = useAsyncData(
    getSavedCompetitions,
    [],
  );
  const [actionError, setActionError] = useState("");

  const handleRemove = async (id) => {
    setActionError("");
    try {
      await removeSaved(id);
      setData((data || []).filter((c) => c.id !== id));
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Saved Competitions"
        subtitle="Competitions you've bookmarked for later."
      />

      {error && <ErrorAlert message={error} onRetry={reload} />}
      {actionError && <ErrorAlert message={actionError} />}
      {loading && !data && (
        <LoadingSpinner label="Loading saved competitions..." />
      )}

      {data &&
        (data.length === 0 ? (
          <EmptyState
            icon={FaBookmark}
            title="Nothing saved yet"
            message="Tap Save on any competition and it will show up here."
            action={
              <Link to="/student/browse" className="btn btn-primary">
                Browse competitions
              </Link>
            }
          />
        ) : (
          <div className="row g-3">
            {data.map((c) => (
              <div key={c.id} className="col-12 col-md-6 col-xxl-4">
                <CompetitionCard
                  competition={c}
                  isSaved
                  removeLabel="Remove"
                  onToggleSave={handleRemove}
                />
              </div>
            ))}
          </div>
        ))}
    </>
  );
}
