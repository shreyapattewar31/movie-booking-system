import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { Poster } from './Movies';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/wishlist');
      setItems((data.wishlist?.movies || []).filter((entry) => entry.movie));
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const removeMovie = async (movieId) => {
    setBusyId(movieId);
    setError('');
    try {
      await api.post('/wishlist/remove', { movieId });
      setItems((prev) => prev.filter((entry) => entry.movie._id !== movieId));
      window.dispatchEvent(new Event('wishlist-updated'));
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const clearAll = async () => {
    if (!window.confirm('Clear all movies from your wishlist?')) return;
    setError('');
    try {
      await api.post('/wishlist/clear');
      setItems([]);
      window.dispatchEvent(new Event('wishlist-updated'));
    } catch (err) {
      setError(apiError(err));
    }
  };

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>My Wishlist</h1>
          <p className="muted">Movies you saved to watch and book later.</p>
        </div>
        {items.length > 0 && (
          <button type="button" className="btn btn-outline btn-sm" onClick={clearAll}>
            Clear all
          </button>
        )}
      </div>

      {loading && <Loader label="Loading wishlist…" />}
      {error && <ErrorMsg message={error} onRetry={load} />}
      {!loading && !error && items.length === 0 && (
        <Empty
          message={
            <span>
              Your wishlist is empty. <Link to="/">Explore movies</Link> and tap the heart to save them here.
            </span>
          }
        />
      )}

      <div className="movie-grid">
        {items.map(({ movie }) => (
          <div key={movie._id} className="movie-card wishlist-card">
            <Link to={`/movies/${movie._id}`}>
              <Poster movie={movie} />
              <div className="movie-card-body">
                <h3>{movie.title}</h3>
                <p className="muted">
                  {movie.genre} · {movie.language}
                </p>
                <div className="movie-card-meta">
                  <span className="muted small">{movie.duration} min</span>
                  {movie.ratingCount > 0 && (
                    <span className="movie-card-rating">★ {movie.averageRating}/10</span>
                  )}
                </div>
              </div>
            </Link>
            <div className="wishlist-card-actions">
              <Link className="btn btn-sm" to={`/movies/${movie._id}`}>
                Book
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={busyId === movie._id}
                onClick={() => removeMovie(movie._id)}
              >
                {busyId === movie._id ? 'Removing…' : 'Remove'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
