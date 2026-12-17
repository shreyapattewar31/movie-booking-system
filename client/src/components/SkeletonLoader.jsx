/**
 * SkeletonLoader Component
 * Shows loading placeholders while data is being fetched
 * Improves perceived performance on both local and production
 */

export const SkeletonLoader = ({ variant = 'card', count = 1 }) => {
  const renderSkeleton = () => {
    switch (variant) {
      case 'poster':
        return (
          <div className="skeleton skeleton-poster">
            <div className="skeleton-image"></div>
            <div className="skeleton-title"></div>
            <div className="skeleton-subtitle"></div>
          </div>
        );

      case 'card':
        return (
          <div className="skeleton skeleton-card">
            <div className="skeleton-header"></div>
            <div className="skeleton-line"></div>
            <div className="skeleton-line"></div>
            <div className="skeleton-line short"></div>
          </div>
        );

      case 'button':
        return <div className="skeleton skeleton-button"></div>;

      case 'row':
        return (
          <div className="skeleton skeleton-row">
            <div className="skeleton-avatar"></div>
            <div className="skeleton-content">
              <div className="skeleton-line"></div>
              <div className="skeleton-line short"></div>
            </div>
          </div>
        );

      case 'table':
        return (
          <div className="skeleton skeleton-table">
            <div className="skeleton-row">
              <div className="skeleton-cell"></div>
              <div className="skeleton-cell"></div>
              <div className="skeleton-cell"></div>
            </div>
          </div>
        );

      case 'text':
      default:
        return <div className="skeleton skeleton-text"></div>;
    }
  };

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>{renderSkeleton()}</div>
      ))}
    </>
  );
};

/**
 * Movie Poster Skeleton
 */
export const PosterSkeleton = ({ count = 8 }) => (
  <div className="skeleton-grid">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonLoader key={i} variant="poster" />
    ))}
  </div>
);

/**
 * Movie Details Skeleton
 */
export const MovieDetailSkeleton = () => (
  <div className="skeleton-movie-detail">
    <div className="skeleton-banner"></div>
    <div className="skeleton-content">
      <div className="skeleton-title"></div>
      <div className="skeleton-line"></div>
      <div className="skeleton-line"></div>
    </div>
  </div>
);

/**
 * Showtime List Skeleton
 */
export const ShowtimeSkeleton = ({ count = 5 }) => (
  <div className="skeleton-showtimes">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="skeleton-showtime-row">
        <div className="skeleton-time"></div>
        <div className="skeleton-buttons">
          <div className="skeleton-button"></div>
          <div className="skeleton-button"></div>
        </div>
      </div>
    ))}
  </div>
);

export default SkeletonLoader;
