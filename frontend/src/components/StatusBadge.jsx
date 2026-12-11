const LABELS = {
  draft: "Draft",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  registered: "Registered",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function StatusBadge({ status }) {
  const key = (status || "").toLowerCase();
  return <span className={`ch-badge ${key}`}>{LABELS[key] || status}</span>;
}
