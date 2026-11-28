export default function LoadingSpinner({
  label = "Loading...",
  fullPage = false,
}) {
  return (
    <div className={`ch-spinner ${fullPage ? "full-page" : ""}`} role="status">
      <div className="spinner-border" aria-hidden="true"></div>
      <span>{label}</span>
    </div>
  );
}
