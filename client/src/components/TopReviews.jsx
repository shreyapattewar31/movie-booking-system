import { useState, useEffect } from 'react';
import { Star, User } from 'lucide-react';
import api from '../api';
import './TopReviews.css';

export default function TopReviews({ movieId }) {
  const [reviews, setReviews] = useState([]);
  const [trendingHashtags, setTrendingHashtags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReviewsData = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch trending hashtags
        const hashtagRes = await api.get(`/reviews/movie/${movieId}/trending-hashtags`);
        setTrendingHashtags(hashtagRes.data.trendingHashtags || []);

        // Fetch reviews
        const reviewRes = await api.get(`/reviews/${movieId}?limit=5&sortBy=helpful`);
        setReviews(reviewRes.data.reviews || []);
      } catch (err) {
        console.error('Error fetching reviews:', err);
        setError('Failed to load reviews');
      } finally {
        setLoading(false);
      }
    };

    if (movieId) {
      fetchReviewsData();
    }
  }, [movieId]);

  if (loading) {
    return <div className="top-reviews-loading">Loading reviews...</div>;
  }

  if (!reviews.length && !trendingHashtags.length) {
    return (
      <div className="top-reviews-empty">
        <p>No reviews yet. Be the first to rate this movie!</p>
      </div>
    );
  }

  return (
    <div className="top-reviews">
      {/* Trending Hashtags */}
      {trendingHashtags.length > 0 && (
        <div className="top-reviews-section">
          <h3 className="top-reviews-title">Top Hashtags</h3>
          <div className="trending-hashtags">
            {trendingHashtags.map((item) => (
              <div key={item.hashtag} className="trending-hashtag-pill">
                <span className="hashtag-text">{item.hashtag}</span>
                <span className="hashtag-count">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <div className="top-reviews-section">
          <h3 className="top-reviews-title">Top Reviews</h3>
          <div className="reviews-list">
            {reviews.map((review) => (
              <div key={review._id} className="review-card">
                {/* Avatar & Header */}
                <div className="review-header">
                  <div className="review-avatar">
                    {review.user?.name ? review.user.name[0].toUpperCase() : 'U'}
                  </div>
                  <div className="review-meta">
                    <div className="review-name">{review.user?.name || 'Anonymous'}</div>
                    <div className="review-rating">
                      <div className="review-stars">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={i < Math.round(review.rating / 2) ? 'filled' : ''}
                          />
                        ))}
                      </div>
                      <span className="review-score">{review.rating}/10</span>
                    </div>
                  </div>
                </div>

                {/* Hashtags */}
                {review.hashtags && review.hashtags.length > 0 && (
                  <div className="review-hashtags">
                    {review.hashtags.map((tag) => (
                      <span key={tag} className="review-hashtag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Comment */}
                {review.comment && (
                  <p className="review-comment">{review.comment}</p>
                )}

                {/* Footer */}
                <div className="review-footer">
                  {review.verified && (
                    <span className="review-verified">✓ Verified Ticket</span>
                  )}
                  {review.spoilerAlert && (
                    <span className="review-spoiler-alert">⚠ Spoiler Alert</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <div className="top-reviews-error">{error}</div>}
    </div>
  );
}
