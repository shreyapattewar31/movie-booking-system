import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function WishlistButton({ movieId, movieTitle = 'Movie' }) {
  const { user } = useAuth();
  const [inWishlist, setInWishlist] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      checkWishlist();
    }
  }, [user, movieId]);

  const checkWishlist = async () => {
    try {
      const res = await fetch(`/api/wishlist/check/${movieId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (res.ok) {
        const data = await res.json();
        setInWishlist(data.inWishlist);
      }
    } catch (err) {
      console.error('Error checking wishlist:', err);
    }
  };

  const toggleWishlist = async () => {
    if (!user) {
      alert('Please login to use wishlist');
      return;
    }

    setLoading(true);
    try {
      const endpoint = inWishlist ? '/api/wishlist/remove' : '/api/wishlist/add';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ movieId }),
      });

      if (res.ok) {
        setInWishlist(!inWishlist);
        alert(inWishlist ? `Removed from wishlist` : `Added to wishlist`);
      }
    } catch (err) {
      console.error('Error toggling wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleWishlist}
      disabled={loading}
      style={{
        padding: '10px 16px',
        backgroundColor: inWishlist ? '#E50914' : '#f5f5f5',
        color: inWishlist ? 'white' : '#333',
        border: `2px solid ${inWishlist ? '#E50914' : '#ddd'}`,
        borderRadius: '6px',
        cursor: loading ? 'not-allowed' : 'pointer',
        fontWeight: 'bold',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        opacity: loading ? 0.6 : 1,
      }}
    >
      {inWishlist ? '❤️ In Wishlist' : '🤍 Add to Wishlist'}
    </button>
  );
}
