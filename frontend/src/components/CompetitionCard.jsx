import { Link } from "react-router-dom";
import { FaTrophy, FaMapMarkerAlt, FaLaptop } from "react-icons/fa";
import { getDeadlineInfo } from "../utils/dateUtils";
import { extractOrganizerName } from "../utils/normalizeBackend";

export default function CompetitionCard({
  competition,
  isSaved = false,
  onToggleSave,
  removeLabel,
}) {
  const {
    id,
    competitionId,
    title,
    organizer,
    category,
    mode,
    prize,
    deadline,
    registrationDeadline,
    match,
    reason,
  } = competition;

  const compId = id || competitionId;
  const organizerName = extractOrganizerName(organizer);
  const info = getDeadlineInfo(deadline || registrationDeadline);

  return (
    <article className="ch-card ch-competition-card">
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <span className="ch-chip accent">{category}</span>
        <span className="ch-chip">
          {mode === "Online" ? <FaLaptop /> : <FaMapMarkerAlt />} {mode}
        </span>
      </div>

      <h3 className="ch-competition-title">{title}</h3>
      <p className="text-secondary mb-3">{organizerName}</p>

      <div className="d-flex justify-content-between align-items-center mb-3">
        {prize ? (
          <span className="ch-prize">
            <FaTrophy className="me-2" />
            {prize}
          </span>
        ) : (
          <span className="small text-secondary">{competition.location || mode}</span>
        )}
        <span
          className={`ch-deadline ${info.urgent ? "urgent" : ""} ${info.closed ? "closed" : ""}`}
        >
          {info.text}
        </span>
      </div>

      {typeof match === "number" && (
        <div className="mb-3">
          <div className="d-flex justify-content-between small text-secondary mb-1">
            <span>Match</span>
            <span className="text-accent">{match}%</span>
          </div>
          <div className="ch-match-bar">
            <div className="ch-match-fill" style={{ width: `${match}%` }} />
          </div>
          {reason && <p className="small text-secondary mt-2 mb-0">{reason}</p>}
        </div>
      )}

      <div className="d-flex gap-2 mt-auto">
        <button
          type="button"
          className={`btn flex-fill ${isSaved ? "btn-outline-primary" : "btn-primary"}`}
          onClick={() => onToggleSave && onToggleSave(compId)}
        >
          {isSaved ? removeLabel || "Saved" : "Save"}
        </button>
        <Link
          to={`/student/competitions/${compId}`}
          className="btn btn-outline-secondary flex-fill"
        >
          Details
        </Link>
      </div>
    </article>
  );
}
