import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaExternalLinkAlt,
  FaBookmark,
  FaRegBookmark,
} from "react-icons/fa";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import StatusBadge from "../../components/StatusBadge";
import useAsyncData from "../../hooks/useAsyncData";
import useSavedIds from "../../hooks/useSavedIds";
import { getCompetitionById } from "../../services/competitionService";
import {
  getRegistrationStatus,
  registerForCompetition,
} from "../../services/registrationService";
import { formatDate, getDeadlineInfo } from "../../utils/dateUtils";

export default function CompetitionDetails() {
  const { id } = useParams();
  const {
    data: competition,
    loading,
    error,
  } = useAsyncData(() => getCompetitionById(id), [id]);
  const { savedIds, toggleSave } = useSavedIds();
  const [registration, setRegistration] = useState(null);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    getRegistrationStatus(id)
      .then(setRegistration)
      .catch(() => {});
  }, [id]);

  const handleRegister = async () => {
    setRegistering(true);
    try {
      setRegistration(await registerForCompetition(id));
    } finally {
      setRegistering(false);
    }
  };

  const backLink = (
    <Link to="/student/browse" className="ch-back-link">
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

  const c = competition;
  const info = getDeadlineInfo(c.deadline);
  const isSaved = savedIds.includes(c.id);
  const dates =
    c.startDate === c.endDate
      ? formatDate(c.startDate)
      : `${formatDate(c.startDate)} - ${formatDate(c.endDate)}`;

  return (
    <>
      {backLink}

      <div className="ch-page-header">
        <div className="d-flex gap-2 flex-wrap mb-2">
          <span className="ch-chip accent">{c.category}</span>
          <span className="ch-chip">{c.mode}</span>
          {registration && <StatusBadge status={registration} />}
        </div>
        <h1>{c.title}</h1>
        <p className="text-secondary mb-0">{c.organizer}</p>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-8">
          <div className="ch-card mb-3">
            <h2 className="ch-section-title">About this competition</h2>
            <p className="mb-0">{c.description}</p>
          </div>
          <div className="ch-card mb-3">
            <h2 className="ch-section-title">Eligibility</h2>
            <p className="mb-0">{c.eligibility}</p>
          </div>
          <div className="ch-card">
            <h2 className="ch-section-title">Required skills</h2>
            {c.requiredSkills.length === 0 ? (
              <p className="text-secondary mb-0">
                No specific skills required.
              </p>
            ) : (
              <div className="d-flex flex-wrap gap-2">
                {c.requiredSkills.map((skill) => (
                  <span key={skill} className="ch-tag">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="ch-card mb-3">
            <h2 className="ch-section-title">Key details</h2>
            <ul className="ch-detail-list">
              <li>
                <span>Prize</span>
                <span>{c.prize}</span>
              </li>
              <li>
                <span>Register by</span>
                <span>
                  {formatDate(c.deadline)}{" "}
                  <span
                    className={`ch-deadline ${info.urgent ? "urgent" : ""} ${info.closed ? "closed" : ""}`}
                  >
                    {info.text}
                  </span>
                </span>
              </li>
              <li>
                <span>Competition dates</span>
                <span>{dates}</span>
              </li>
              <li>
                <span>Mode</span>
                <span>{c.mode}</span>
              </li>
              <li>
                <span>Location</span>
                <span>{c.location}</span>
              </li>
            </ul>
          </div>

          <div className="ch-card mb-3">
            <h2 className="ch-section-title">Organizer</h2>
            <p className="mb-1">{c.organizer}</p>
            <a href={`mailto:${c.organizerEmail}`} className="small">
              {c.organizerEmail}
            </a>
          </div>

          <div className="d-grid gap-2">
            <a
              href={c.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn btn-primary ${info.closed ? "disabled" : ""}`}
              aria-disabled={info.closed}
            >
              {info.closed
                ? "Registration closed"
                : "Register on organizer's site"}{" "}
              {!info.closed && <FaExternalLinkAlt className="ms-1" />}
            </a>

            <button
              type="button"
              className={`btn ${isSaved ? "btn-outline-primary" : "btn-outline-secondary"}`}
              onClick={() => toggleSave(c.id)}
            >
              {isSaved ? (
                <>
                  <FaBookmark className="me-2" />
                  Saved
                </>
              ) : (
                <>
                  <FaRegBookmark className="me-2" />
                  Save for later
                </>
              )}
            </button>

            {!registration && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleRegister}
                disabled={registering}
              >
                {registering ? "Saving..." : "I've registered: mark it"}
              </button>
            )}
          </div>
          <p className="small text-secondary mt-2">
            Registration happens on the organizer's site. Come back and mark it
            here to track it.
          </p>
        </div>
      </div>
    </>
  );
}
