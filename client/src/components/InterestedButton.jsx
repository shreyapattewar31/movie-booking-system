import { useState, useEffect } from 'react';
import { ThumbsUp } from 'lucide-react';
import api from '../api';
import './InterestedButton.css';

export default function InterestedButton({ movieId, initialInterested = false, initialCount = 0, onAuthRequired = null }) {
  const [interested, setInterested] = useState(initialInterested);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInterested(initialInterested);
    setCount(initialCount);
  }, [initialInterested, initialCount]);

  const handleToggleInterest = async () => {
    if (loading) return;

    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      onAuthRequired?.();
      return;
    }

    setLoading(true);
    try {
      const response = await api.post(`/movies/${movieId}/interested`);
      setInterested(response.data.interested);
      setCount(response.data.interestedCount);
    } catch (err) {
      console.error('Error toggling interest:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCount = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return String(num);
  };

  return (
    <button
      className={`interested-btn ${interested ? 'active' : ''} ${loading ? 'loading' : ''}`}
      onClick={handleToggleInterest}
      disabled={loading}
      title={interested ? 'Remove interest' : 'Mark as interested'}
    >
      <ThumbsUp size={18} className="interested-icon" />
      <span className="interested-text">
        {interested ? 'Interested' : 'I\'m Interested'}
      </span>
      <span className="interested-count">{formatCount(count)}</span>
    </button>
  );
}
