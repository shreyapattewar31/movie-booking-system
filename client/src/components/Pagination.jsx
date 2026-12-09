export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total, hasPrev, hasNext } = pagination;

  return (
    <div className="pagination">
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={!hasPrev}
        onClick={() => onPageChange(page - 1)}
      >
        ← Previous
      </button>
      <span className="muted small">
        Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} total)
      </span>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={!hasNext}
        onClick={() => onPageChange(page + 1)}
      >
        Next →
      </button>
    </div>
  );
}
