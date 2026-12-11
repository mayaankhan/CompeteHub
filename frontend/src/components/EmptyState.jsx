export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="ch-empty">
      {Icon && <Icon className="ch-empty-icon" />}
      <h2>{title}</h2>
      {message && <p className="text-secondary">{message}</p>}
      {action}
    </div>
  );
}
