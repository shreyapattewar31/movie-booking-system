import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';
import MovieReviews from '../components/MovieReviews';
import WishlistButton from '../components/WishlistButton';
import { Poster } from './Movies';
import { formatTime } from '../format';

const formatDate = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

const RATING_SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function MovieDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ratingSaving, setRatingSaving] = useState(false);
  const [ratingError, setRatingError] = useState('');
  const [ratingMessage, setRatingMessage] = useState('');
  const [related, setRelated] = useState([]);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/movies/${id}`);
      setMovie(data.movie);
      setShows(data.shows);
      const genreToken = String(data.movie.genre || '').split('/')[0].trim().toLowerCase();
      if (genreToken) {
        api
          .get('/movies', { params: { keyword: genreToken } })
          .then(({ data: rel }) =>
            setRelated((rel.movies || []).filter((m) => m._id !== id).slice(0, 6))
          )
          .catch(() => setRelated([]));
      }
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    setRatingError('');
    setRatingMessage('');
  }, [id]);

  const submitRating = async (score) => {
    if (!user) return;
    setRatingSaving(true);
    setRatingError('');
    setRatingMessage('');
    try {
      const { data } = await api.post(`/movies/${id}/rate`, { score });
      setMovie(data.movie);
      setRatingMessage(`Rated ${score}/10`);
    } catch (err) {
      setRatingError(apiError(err));
    } finally {
      setRatingSaving(false);
    }
  };

  if (loading) return <Loader label="Loading movie…" />;
  if (error) return <ErrorMsg message={error} onRetry={load} />;
  if (!movie) return null;

  const byDate = shows.reduce((acc, s) => {
    (acc[s.date] = acc[s.date] || []).push(s);
    return acc;
  }, {});

  return (
    <section>
      <div className="movie-detail">
        <Poster movie={movie} large />
        <div className="movie-detail-info">
          <div className="movie-detail-title-row">
            <h1>{movie.title}</h1>
            <WishlistButton movieId={movie._id} variant="full" />
          </div>
          <p className="chips">
            <span className="chip">{movie.genre}</span>
            <span className="chip">{movie.language}</span>
            <span className="chip">{movie.duration} min</span>
            <span className="chip chip-rating">
              {movie.ratingCount > 0
                ? `★ ${movie.averageRating}/10 (${movie.ratingCount} rating${movie.ratingCount === 1 ? '' : 's'})`
                : '★ No ratings yet'}
            </span>
          </p>

          <h3 className="about-heading">About the movie</h3>
          <p className="description">{movie.description}</p>

          {(movie.keywords?.length > 0 || movie.genre || movie.language) && (
            <p className="chip-row">
              {[
                ...new Set([
                  ...(movie.keywords || []),
                  ...String(movie.genre || '').split('/'),
                  movie.language,
                ]),
              ]
                .filter(Boolean)
                .map((kw) => (
                  <Link key={kw} to={`/keyword/${encodeURIComponent(String(kw).trim().toLowerCase())}`} className="chip chip-link">
                    #{String(kw).trim().toLowerCase()}
                  </Link>
                ))}
            </p>
          )}

          <div className="rating-box">
            <div className="rating-box-head">
              <strong>Rate this movie (1–10)</strong>
              {user ? (
                <span className="muted small">
                  {ratingSaving
                    ? 'Saving…'
                    : movie.userRating
                      ? `Your rating: ${movie.userRating}/10`
                      : 'Select a score'}
                  {ratingMessage && !ratingSaving && ` · ${ratingMessage}`}
                </span>
              ) : (
                <Link className="small" to="/login" state={{ from: location.pathname }}>
                  Log in to rate
                </Link>
              )}
            </div>
            <div className="rating-scale">
              {RATING_SCORES.map((score) => (
                <button
                  key={score}
                  type="button"
                  disabled={!user || ratingSaving}
                  className={`rating-pill ${movie.userRating === score ? 'selected' : ''}`}
                  onClick={() => submitRating(score)}
                  title={user ? `Rate ${score} out of 10` : 'Log in to rate this movie'}
                >
                  {score}
                </button>
              ))}
            </div>
            {ratingError && <span className="field-error">{ratingError}</span>}
          </div>
        </div>
      </div>

      <h2 className="section-title">Shows</h2>
      {shows.length === 0 && <Empty message="No shows scheduled for this movie yet." />}
      {Object.entries(byDate).map(([date, dayShows]) => (
        <div key={date} className="show-day">
          <h3>{formatDate(date)}</h3>
          <div className="show-list">
            {dayShows.map((s) => {
              const available = s.totalSeats - s.bookedSeats.length;
              const soldOut = available <= 0;
              const ended = new Date(`${s.date}T${s.time}`).getTime() <= Date.now();
              const fillingFast = !soldOut && !ended && available / s.totalSeats <= 0.3;
              return (
                <div key={s._id} className="show-item">
                  <div>
                    <div className="show-item-head">
                      <strong>{formatTime(s.time)}</strong>
                      <span className="muted"> · {s.screen}</span>
                      {ended ? (
                        <span className="badge badge-danger">Show Ended</span>
                      ) : soldOut ? (
                        <span className="badge badge-danger">Sold Out</span>
                      ) : fillingFast ? (
                        <span className="badge badge-warning">Filling Fast</span>
                      ) : (
                        <span className="badge badge-success">Available</span>
                      )}
                    </div>
                    <div className="muted small">
                      {[s.theatre?.name, s.theatre?.city || s.city].filter(Boolean).join(' · ')}
                      {(s.theatre?.name || s.city) ? ' · ' : ''}
                      from ₹{s.pricing?.silver} per seat · {Math.max(0, available)} of {s.totalSeats} seats available
                    </div>
                  </div>
                  {ended ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Booking closed
                    </button>
                  ) : soldOut ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Sold out
                    </button>
                  ) : (
                    <Link className="btn btn-sm" to={`/shows/${s._id}/book`}>
                      Book seats
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {related.length > 0 && (
        <>
          <h2 className="section-title">You might also like</h2>
          <div className="movie-grid">
            {related.map((m) => (
              <Link key={m._id} to={`/movies/${m._id}`} className="movie-card">
                <Poster movie={m} />
                <h3>{m.title}</h3>
                <p className="muted small">{m.genre} · {m.language}</p>
              </Link>
            ))}
          </div>
        </>
      )}

      <MovieReviews movieId={id} />
    </section>
  );
}