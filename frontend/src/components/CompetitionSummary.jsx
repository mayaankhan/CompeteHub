import StatusBadge from "./StatusBadge";
import { formatDate } from "../utils/dateUtils";

export default function CompetitionSummary({ competition: c }) {
  const dates =
    c.startDate === c.endDate
      ? formatDate(c.startDate)
      : `${formatDate(c.startDate)} - ${formatDate(c.endDate)}`;

  return (
    <>
      <div className="d-flex gap-2 flex-wrap mb-3">
        <StatusBadge status={c.status} />
        <span className="ch-chip accent">{c.category}</span>
        <span className="ch-chip">{c.mode}</span>
      </div>

      {c.status === "rejected" && (
        <div className="ch-rejection mb-3">
          <strong>Rejected:</strong>{" "}
          {c.rejectionReason || "No reason was provided."}
        </div>
      )}

      <p>{c.description}</p>

      <ul className="ch-detail-list mb-3">
        <li>
          <span>Organizer</span>
          <span>{c.organizer}</span>
        </li>
        <li>
          <span>Contact</span>
          <span>
            <a href={`mailto:${c.organizerEmail}`}>{c.organizerEmail}</a>
          </span>
        </li>
        <li>
          <span>Submitted</span>
          <span>{formatDate(c.submittedAt)}</span>
        </li>
        <li>
          <span>Prize</span>
          <span>{c.prize}</span>
        </li>
        <li>
          <span>Register by</span>
          <span>{formatDate(c.deadline)}</span>
        </li>
        <li>
          <span>Dates</span>
          <span>{dates}</span>
        </li>
        <li>
          <span>Location</span>
          <span>{c.location}</span>
        </li>
        <li>
          <span>Eligibility</span>
          <span>{c.eligibility}</span>
        </li>
      </ul>

      {c.topics.length > 0 && (
        <>
          <div className="small text-secondary mb-2">Related topics</div>
          <div className="d-flex flex-wrap gap-2 mb-3">
            {c.topics.map((t) => (
              <span key={t} className="ch-tag">
                {t}
              </span>
            ))}
          </div>
        </>
      )}

      {c.requiredSkills.length > 0 && (
        <>
          <div className="small text-secondary mb-2">Required skills</div>
          <div className="d-flex flex-wrap gap-2 mb-3">
            {c.requiredSkills.map((s) => (
              <span key={s} className="ch-tag">
                {s}
              </span>
            ))}
          </div>
        </>
      )}

      <div className="small text-secondary mb-1">Registration link</div>
      <a
        href={c.registrationUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="small text-break"
      >
        {c.registrationUrl}
      </a>
    </>
  );
}
