export const Loader = ({ label = 'Loading…' }) => (
  <div className="loader-wrap">
    <div className="spinner" />
    <p>{label}</p>
  </div>
);

export const ErrorMsg = ({ message, onRetry }) => (
  <div className="alert alert-error">
    <span>{message}</span>
    {onRetry && (
      <button className="btn btn-outline btn-sm" onClick={onRetry}>
        Retry
      </button>
    )}
  </div>
);

export const Empty = ({ message }) => <div className="empty">{message}</div>;