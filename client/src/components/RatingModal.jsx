import { useState, useEffect } from 'react';
import { X, Star } from 'lucide-react';
import api from '../api';
import './RatingModal.css';

const HASHTAG_OPTIONS = [
  '#SuperDirection',
  '#GreatActing',
  '#Blockbuster',
  '#MustWatch',
  '#Entertaining',
  '#AwesomeStory',
  '#Gripping',
  '#FamilyFriendly',
];

export default function RatingModal({ movieId, onClose, onSubmitSuccess }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedHashtags, setSelectedHashtags] = useState([]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleHashtagToggle = (hashtag) => {
    setSelectedHashtags((prev) =>
      prev.includes(hashtag) ? prev.filter((h) => h !== hashtag) : [...prev, hashtag]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError('Please select a rating');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/reviews', {
        movieId,
        rating,
        hashtags: selectedHashtags,
        comment: comment.trim(),
      });

      onSubmitSuccess?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rating-modal-overlay" onClick={onClose}>
      <div className="rating-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="rating-modal-header">
          <h2>Rate & Review</h2>
          <button className="rating-modal-close" onClick={onClose} aria-label="Close">
            <X size={24} />
          </button>
        </div>

        {/* Rating Stars */}
        <div className="rating-modal-section">
          <label className="rating-modal-label">Your Rating</label>
          <div className="rating-stars">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
              <button
                key={r}
                className={`rating-star ${r <= (hoveredRating || rating) ? 'active' : ''}`}
                onClick={() => setRating(r)}
                onMouseEnter={() => setHoveredRating(r)}
                onMouseLeave={() => setHoveredRating(0)}
                title={`${r} out of 10`}
              >
                <Star size={24} />
              </button>
            ))}
          </div>
          <span className="rating-display">
            {rating ? `${rating}/10` : 'Select a rating'}
          </span>
        </div>

        {/* Hashtags */}
        <div className="rating-modal-section">
          <label className="rating-modal-label">Add Hashtags (Optional)</label>
          <div className="rating-hashtags">
            {HASHTAG_OPTIONS.map((tag) => (
              <button
                key={tag}
                className={`rating-hashtag ${selectedHashtags.includes(tag) ? 'selected' : ''}`}
                onClick={() => handleHashtagToggle(tag)}
                type="button"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Comment */}
        <div className="rating-modal-section">
          <label className="rating-modal-label">Your Review (Optional)</label>
          <textarea
            className="rating-comment"
            placeholder="Share your thoughts... (max 1000 characters)"
            value={comment}
            onChange={(e) => setComment(e.target.value.slice(0, 1000))}
            rows={4}
          />
          <span className="rating-comment-count">
            {comment.length}/1000
          </span>
        </div>

        {/* Error */}
        {error && <div className="rating-error">{error}</div>}

        {/* Actions */}
        <div className="rating-modal-actions">
          <button className="rating-btn-cancel" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            className="rating-btn-submit"
            onClick={handleSubmit}
            disabled={!rating || loading}
          >
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </div>
    </div>
  );
}
