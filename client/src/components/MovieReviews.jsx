import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function MovieReviews({ movieId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [userReview, setUserReview] = useState(null);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [spoilerAlert, setSpoilerAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avgRating, setAvgRating] = useState(0);
  const [sortBy, setSortBy] = useState('recent');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    loadReviews();
  }, [page, sortBy]);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reviews/${movieId}?page=${page}&sortBy=${sortBy}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
        setAvgRating(data.averageRating);
        setPagination(data.pagination || {});
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to submit a review');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          movieId,
          rating: parseInt(rating),
          title,
          comment,
          spoilerAlert,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setUserReview(data.review);
        setTitle('');
        setComment('');
        setRating(5);
        setSpoilerAlert(false);
        loadReviews();
        alert('Review submitted successfully!');
      } else {
        alert('Failed to submit review');
      }
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (reviewId) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (res.ok) {
        setUserReview(null);
        loadReviews();
        alert('Review deleted successfully');
      }
    } catch (err) {
      console.error('Error deleting review:', err);
    }
  };

  const markHelpful = async (reviewId) => {
    try {
      await fetch(`/api/reviews/${reviewId}/helpful`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      loadReviews();
    } catch (err) {
      console.error('Error:', err);
    }
  };

  return (
    <div style={{ marginTop: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '20px' }}>⭐ User Reviews</h2>

      {/* Rating Summary */}
      <div
        style={{
          backgroundColor: '#f5f5f5',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '30px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#E50914' }}>
          {avgRating.toFixed(1)}
        </div>
        <div style={{ color: '#666', marginTop: '5px' }}>
          Based on {pagination.total || 0} reviews
        </div>
      </div>

      {/* Write Review Form */}
      {user && (
        <div
          style={{
            backgroundColor: 'white',
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '20px',
            marginBottom: '30px',
          }}
        >
          <h3>Write a Review</h3>
          <form onSubmit={submitReview}>
            <div style={{ marginBottom: '15px' }}>
              <label>
                Rating:
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  style={{ marginLeft: '10px', padding: '5px' }}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
                    <option key={r} value={r}>
                      {r} - {r <= 3 ? 'Poor' : r <= 6 ? 'Average' : r <= 8 ? 'Good' : 'Excellent'}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <input
                type="text"
                placeholder="Review title (optional)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <textarea
                placeholder="Write your review here (optional)"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={1000}
                rows={4}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label>
                <input
                  type="checkbox"
                  checked={spoilerAlert}
                  onChange={(e) => setSpoilerAlert(e.target.checked)}
                  style={{ marginRight: '8px' }}
                />
                ⚠️ Contains spoilers
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                backgroundColor: '#E50914',
                color: 'white',
                padding: '10px 20px',
                border: 'none',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
              }}
            >
              {loading ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      )}

      {!user && (
        <div
          style={{
            backgroundColor: '#f5f5f5',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '30px',
            textAlign: 'center',
            color: '#666',
          }}
        >
          <a href="/login" style={{ color: '#E50914', textDecoration: 'none', fontWeight: 'bold' }}>
            Log in
          </a>{' '}
          to write a review
        </div>
      )}

      {/* Sort Options */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        {['recent', 'helpful', 'rating-high', 'rating-low'].map((option) => (
          <button
            key={option}
            onClick={() => {
              setSortBy(option);
              setPage(1);
            }}
            style={{
              padding: '8px 12px',
              backgroundColor: sortBy === option ? '#E50914' : '#f5f5f5',
              color: sortBy === option ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            {option === 'recent' && '📅 Recent'}
            {option === 'helpful' && '👍 Helpful'}
            {option === 'rating-high' && '⭐ Highest'}
            {option === 'rating-low' && '⭐ Lowest'}
          </button>
        ))}
      </div>

      {/* Reviews List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>⏳ Loading reviews...</div>
      ) : reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
          No reviews yet. Be the first to review!
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gap: '15px' }}>
            {reviews.map((review) => (
              <div
                key={review._id}
                style={{
                  backgroundColor: 'white',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '15px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', gap: '10px' }}>
                      <span style={{ fontWeight: 'bold' }}>{review.user?.name}</span>
                      <span style={{ color: '#E50914', fontWeight: 'bold' }}>⭐ {review.rating}/10</span>
                      {review.verified && <span style={{ fontSize: '12px', color: '#666' }}>✓ Verified</span>}
                    </div>
                    {review.title && <h4 style={{ margin: '5px 0' }}>{review.title}</h4>}
                    {review.comment && <p style={{ margin: '10px 0', color: '#666', lineHeight: '1.6' }}>{review.comment}</p>}
                    {review.spoilerAlert && (
                      <p style={{ color: '#f00', fontSize: '12px', margin: '8px 0' }}>⚠️ Contains spoilers</p>
                    )}
                    <div style={{ marginTop: '10px', fontSize: '12px', color: '#999' }}>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  {user && String(user.id) === String(review.user._id) && (
                    <button
                      onClick={() => deleteReview(review._id)}
                      style={{
                        padding: '5px 10px',
                        backgroundColor: '#f5f5f5',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>

                {/* Helpful Buttons */}
                <div style={{ marginTop: '10px', display: 'flex', gap: '10px', fontSize: '12px' }}>
                  <button
                    onClick={() => markHelpful(review._id)}
                    style={{
                      backgroundColor: 'transparent',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      cursor: 'pointer',
                    }}
                  >
                    👍 Helpful ({review.helpful})
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                style={{
                  padding: '8px 12px',
                  backgroundColor: page === 1 ? '#ccc' : '#E50914',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: page === 1 ? 'not-allowed' : 'pointer',
                }}
              >
                Previous
              </button>
              <span style={{ padding: '8px 12px' }}>
                Page {page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                disabled={page === pagination.pages}
                style={{
                  padding: '8px 12px',
                  backgroundColor: page === pagination.pages ? '#ccc' : '#E50914',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: page === pagination.pages ? 'not-allowed' : 'pointer',
                }}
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
