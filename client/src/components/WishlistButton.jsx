import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function WishlistButton({ movieId, variant = 'icon' }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [inWishlist, setInWishlist] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user || !movieId) {
      setInWishlist(false);
      return;
    }
    api
      .get(`/wishlist/check/${movieId}`)
      .then(({ data }) => {
        if (active) setInWishlist(Boolean(data.inWishlist));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, movieId]);

  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const endpoint = inWishlist ? '/wishlist/remove' : '/wishlist/add';
      await api.post(endpoint, { movieId });
      setInWishlist((prev) => !prev);
      window.dispatchEvent(new Event('wishlist-updated'));
    } catch {
      /* ignore transient error */
    } finally {
      setLoading(false);
    }
  };

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={toggleWishlist}
        disabled={loading}
        className={`btn btn-sm ${inWishlist ? '' : 'btn-outline'}`}
        title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        {inWishlist ? '❤️ Wishlisted' : '🤍 Add to Wishlist'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleWishlist}
      disabled={loading}
      className={`wishlist-icon-btn ${inWishlist ? 'active' : ''}`}
      aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
      title={inWishlist ? 'Remove from wishlist' : 'Save to wishlist'}
    >
      {inWishlist ? '❤️' : '🤍'}
    </button>
  );
}
