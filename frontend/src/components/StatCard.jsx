export default function StatCard({
  icon: Icon,
  label,
  value,
  variant = "accent",
}) {
  return (
    <div className="ch-card ch-stat-card">
      <span className={`ch-stat-icon ${variant}`}>
        <Icon />
      </span>
      <div>
        <div className="ch-stat-value">{value}</div>
        <div className="ch-stat-label">{label}</div>
      </div>
    </div>
  );
}
