export default function ErrorAlert({ message, onRetry }) {
  return (
    <div
      className="alert alert-danger d-flex justify-content-between align-items-center"
      role="alert"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={onRetry}
        >
          Try again
        </button>
      )}
    </div>
  );
}
