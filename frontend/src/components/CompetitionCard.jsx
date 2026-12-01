import { Link } from "react-router-dom";
import { FaTrophy, FaMapMarkerAlt, FaLaptop } from "react-icons/fa";
import { getDaysLeft } from "../utils/dateUtils";

export default function CompetitionCard({
  competition,
  isSaved = false,
  onToggleSave,
  removeLabel,
}) {
  const {
    id,
    title,
    organizer,
    category,
    mode,
    prize,
    deadline,
    match,
    reason,
  } = competition;
  const daysLeft = getDaysLeft(deadline);

  let deadlineText = `${daysLeft} days left`;
  if (daysLeft < 0) deadlineText = "Closed";
  else if (daysLeft === 0) deadlineText = "Last day";
  else if (daysLeft === 1) deadlineText = "1 day left";

  const urgent = daysLeft >= 0 && daysLeft <= 7;

  return (
    <article className="ch-card ch-competition-card">
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <span className="ch-chip accent">{category}</span>
        <span className="ch-chip">
          {mode === "Online" ? <FaLaptop /> : <FaMapMarkerAlt />} {mode}
        </span>
      </div>

      <h3 className="ch-competition-title">{title}</h3>
      <p className="text-secondary mb-3">{organizer}</p>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="ch-prize">
          <FaTrophy className="me-2" />
          {prize}
        </span>
        <span
          className={`ch-deadline ${urgent ? "urgent" : ""} ${daysLeft < 0 ? "closed" : ""}`}
        >
          {deadlineText}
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
          onClick={() => onToggleSave && onToggleSave(id)}
        >
          {isSaved ? removeLabel || "Saved" : "Save"}
        </button>
        <Link
          to={`/student/competitions/${id}`}
          className="btn btn-outline-secondary flex-fill"
        >
          Details
        </Link>
      </div>
    </article>
  );
}
