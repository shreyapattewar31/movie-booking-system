import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { useAuth } from '../context/AuthContext';

export default function MovieReviews({ movieId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [spoilerAlert, setSpoilerAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [avgRating, setAvgRating] = useState(0);
  const [sortBy, setSortBy] = useState('recent');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    loadReviews();
  }, [movieId, page, sortBy]);

  const loadReviews = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/reviews/${movieId}`, { params: { page, sortBy } });
      setReviews(data.reviews || []);
      setAvgRating(data.averageRating || 0);
      setPagination(data.pagination || {});
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      await api.post('/reviews', {
        movieId,
        rating: parseInt(rating, 10),
        title,
        comment,
        spoilerAlert,
      });
      setTitle('');
      setComment('');
      setRating(5);
      setSpoilerAlert(false);
      await loadReviews();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      await loadReviews();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const markHelpful = async (reviewId) => {
    if (!user) return;
    try {
      await api.post(`/reviews/${reviewId}/helpful`);
      await loadReviews();
    } catch (err) {
      setError(apiError(err));
    }
  };

  return (
    <div className="reviews-section">
      <h2 className="section-title">User Reviews</h2>

      <div className="review-summary-card">
        <div className="review-avg">{Number(avgRating).toFixed(1)}</div>
        <div className="muted small">Based on {pagination.total || 0} reviews</div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {user ? (
        <div className="review-form-card">
          <h3>Write a Review</h3>
          <form onSubmit={submitReview}>
            <label>
              Rating
              <select value={rating} onChange={(e) => setRating(e.target.value)}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
                  <option key={r} value={r}>
                    {r} - {r <= 3 ? 'Poor' : r <= 6 ? 'Average' : r <= 8 ? 'Good' : 'Excellent'}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Title (optional)
              <input
                type="text"
                placeholder="Headline for your review"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
              />
            </label>
            <label>
              Comment (optional)
              <textarea
                placeholder="Share your thoughts on the film"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={1000}
                rows={3}
              />
            </label>
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={spoilerAlert}
                onChange={(e) => setSpoilerAlert(e.target.checked)}
              />
              <span>Contains spoilers</span>
            </label>
            <button type="submit" className="btn btn-sm" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit Review'}
            </button>
          </form>
        </div>
      ) : (
        <div className="review-login-prompt">
          <Link to="/login">Log in</Link> to write a review.
        </div>
      )}

      <div className="tabs" style={{ marginBottom: 16 }}>
        {['recent', 'helpful', 'rating-high', 'rating-low'].map((option) => (
          <button
            key={option}
            type="button"
            className={sortBy === option ? 'tab active' : 'tab'}
            onClick={() => {
              setSortBy(option);
              setPage(1);
            }}
          >
            {option === 'recent' && 'Recent'}
            {option === 'helpful' && 'Helpful'}
            {option === 'rating-high' && 'Highest'}
            {option === 'rating-low' && 'Lowest'}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="muted">Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p className="muted">No reviews yet. Be the first to review!</p>
      ) : (
        <>
          <div className="review-list">
            {reviews.map((review) => (
              <div key={review._id} className="review-card">
                <div className="review-card-head">
                  <div className="review-meta">
                    <strong>{review.user?.name || 'User'}</strong>
                    <span className="badge badge-warning">★ {review.rating}/10</span>
                    {review.verified && <span className="badge badge-success">Verified</span>}
                  </div>
                  {user && String(user.id) === String(review.user?._id) && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => deleteReview(review._id)}>
                      Delete
                    </button>
                  )}
                </div>
                {review.title && <h4 style={{ margin: '6px 0' }}>{review.title}</h4>}
                {review.comment && <p className="muted">{review.comment}</p>}
                {review.spoilerAlert && <p className="field-error">⚠️ Contains spoilers</p>}
                <div className="review-card-foot">
                  <span className="muted small">{new Date(review.createdAt).toLocaleDateString()}</span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={!user}
                    onClick={() => markHelpful(review._id)}
                  >
                    👍 Helpful ({review.helpful || 0})
                  </button>
                </div>
              </div>
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span className="muted small">
                Page {page} of {pagination.pages}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                disabled={page === pagination.pages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
