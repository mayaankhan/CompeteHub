import { FaStar } from "react-icons/fa";
import PageHeader from "../../components/PageHeader";
import CompetitionCard from "../../components/CompetitionCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import EmptyState from "../../components/EmptyState";
import useAuth from "../../hooks/useAuth";
import useAsyncData from "../../hooks/useAsyncData";
import useSavedIds from "../../hooks/useSavedIds";
import { getRecommendedCompetitions } from "../../services/competitionService";

export default function Recommended() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsyncData(
    getRecommendedCompetitions,
    [],
  );
  const { savedIds, toggleSave } = useSavedIds();

  const interests = user?.interests || [];
  const skills = user?.skills || [];

  return (
    <>
      <PageHeader
        title="Recommended for You"
        subtitle="Competitions that match your interests and skills."
      />

      <div className="ch-card mb-4">
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <div className="small text-secondary mb-2">Your interests</div>
            <div className="d-flex flex-wrap gap-2">
              {interests.length ? (
                interests.map((i) => (
                  <span key={i} className="ch-tag">
                    {i}
                  </span>
                ))
              ) : (
                <span className="text-secondary small">None selected</span>
              )}
            </div>
          </div>
          <div className="col-12 col-md-6">
            <div className="small text-secondary mb-2">Your skills</div>
            <div className="d-flex flex-wrap gap-2">
              {skills.length ? (
                skills.map((s) => (
                  <span key={s} className="ch-tag">
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-secondary small">None selected</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={reload} />}
      {loading && !data && <LoadingSpinner label="Finding your matches..." />}

      {data &&
        (data.length === 0 ? (
          <EmptyState
            icon={FaStar}
            title="No recommendations yet"
            message="We couldn't find open competitions matching your interests and skills right now. Check back soon or browse all competitions."
          />
        ) : (
          <div className="row g-3">
            {data.map((c) => (
              <div key={c.id} className="col-12 col-md-6 col-xxl-4">
                <CompetitionCard
                  competition={c}
                  isSaved={savedIds.includes(c.id)}
                  onToggleSave={toggleSave}
                />
              </div>
            ))}
          </div>
        ))}
    </>
  );
}
