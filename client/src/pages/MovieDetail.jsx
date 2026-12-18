import { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import api, { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';
import MovieReviews from '../components/MovieReviews';
import WishlistButton from '../components/WishlistButton';
import InterestedButton from '../components/InterestedButton';
import RatingModal from '../components/RatingModal';
import TopReviews from '../components/TopReviews';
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
  const navigate = useNavigate();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ratingSaving, setRatingSaving] = useState(false);
  const [ratingError, setRatingError] = useState('');
  const [ratingMessage, setRatingMessage] = useState('');
  const [related, setRelated] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [reviewsRefresh, setReviewsRefresh] = useState(0);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/movies/${id}`);
      setMovie(data.movie);
      setShows(data.shows);
      if (data.shows.length > 0) {
        setSelectedDate(data.shows[0].date);
      }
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

  // Filter shows by selected date
  const filteredShows = selectedDate ? shows.filter((s) => s.date === selectedDate) : shows;
  const availableDates = [...new Set(shows.map((s) => s.date))];

  const byTheatre = filteredShows.reduce((acc, s) => {
    const theatreId = s.theatre?._id || 'unknown';
    (acc[theatreId] = acc[theatreId] || []).push(s);
    return acc;
  }, {});

  return (
    <section>
      {/* Hero Backdrop */}
      <div
        style={{
          backgroundImage: movie.posterUrl ? `linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.8) 100%), url(${movie.posterUrl})` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          padding: '40px 0',
          marginBottom: '40px',
          borderRadius: '12px',
        }}
      >
        <div className="container" style={{ display: 'flex', gap: '32px', alignItems: 'flex-end' }}>
          <div style={{ flex: '0 0 auto', display: 'none' }}>
            <Poster movie={movie} large />
          </div>
          <div style={{ flex: 1, color: 'white' }}>
            <div className="movie-detail-title-row" style={{ alignItems: 'center' }}>
              <h1 style={{ color: 'white', marginBottom: '12px' }}>{movie.title}</h1>
              <WishlistButton movieId={movie._id} variant="full" />
            </div>
            <p className="chips">
              <span className="chip" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}>{movie.genre}</span>
              <span className="chip" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}>{movie.language}</span>
              <span className="chip" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}>{movie.duration} min</span>
              {movie.ratingCount > 0 && (
                <span className="chip chip-rating" style={{ backgroundColor: 'rgba(255, 215, 0, 0.3)', color: '#ffd700' }}>
                  ★ {movie.averageRating}/10 ({movie.ratingCount} rating{movie.ratingCount === 1 ? '' : 's'})
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="movie-detail" style={{ marginBottom: '40px' }}>
        <div style={{ flex: 1 }}>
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
                  <Link key={kw} to={`/keywords/${encodeURIComponent(String(kw).trim().toLowerCase())}`} className="chip chip-link">
                    #{String(kw).trim().toLowerCase()}
                  </Link>
                ))}
            </p>
          )}
        </div>
      </div>

      {/* Interest & New Rating Modal Section */}
      <div style={{ marginBottom: '40px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <InterestedButton
          movieId={movie._id}
          initialInterested={movie.userInterested}
          initialCount={movie.interestedCount}
          onAuthRequired={() => navigate('/login', { state: { from: location.pathname } })}
        />
        <button
          className="btn btn-primary"
          onClick={() => setShowRatingModal(true)}
          title={user ? 'Rate & Review this movie' : 'Log in to rate & review'}
          disabled={!user}
        >
          Rate now
        </button>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <RatingModal
          movieId={movie._id}
          onClose={() => setShowRatingModal(false)}
          onSubmitSuccess={() => {
            setReviewsRefresh(r => r + 1);
            // Reload movie to get updated data
            load();
          }}
        />
      )}

      <div className="rating-box" style={{ marginBottom: '40px' }}>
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

      {/* Top Reviews & Trending Hashtags */}
      <TopReviews movieId={movie._id} key={reviewsRefresh} />

      {/* Date Selector */}
      {availableDates.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <h2 className="section-title">Select Show Date</h2>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px' }}>
            {availableDates.map((date) => (
              <button
                key={date}
                type="button"
                onClick={() => setSelectedDate(date)}
                className={`btn ${selectedDate === date ? 'btn-primary' : 'btn-outline'} btn-sm`}
                style={{ whiteSpace: 'nowrap' }}
              >
                {formatDate(date)}
              </button>
            ))}
          </div>
        </div>
      )}

      <h2 className="section-title">Showtimes & Theatres</h2>
      {filteredShows.length === 0 && <Empty message="No shows scheduled for this movie yet." />}
      {Object.entries(byTheatre).map(([theatreId, dayShows]) => {
        const theatreName = dayShows[0]?.theatre?.name || 'Theatre';
        const theatreCity = dayShows[0]?.theatre?.city || dayShows[0]?.city || '';
        return (
          <div key={theatreId} style={{ marginBottom: '24px', borderRadius: '8px', border: '1px solid #e0e0e0', padding: '16px' }}>
            <div style={{ marginBottom: '12px' }}>
              <strong style={{ fontSize: '16px' }}>{theatreName}</strong>
              <p className="muted small">{theatreCity}</p>
            </div>
            <div className="show-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px' }}>
              {dayShows.map((s) => {
                const available = s.totalSeats - s.bookedSeats.length;
                const soldOut = available <= 0;
                const ended = new Date(`${s.date}T${s.time}`).getTime() <= Date.now();
                const fillingFast = !soldOut && !ended && available / s.totalSeats <= 0.3;
                return (
                  <div key={s._id}>
                    {ended ? (
                      <button className="btn btn-outline btn-sm" disabled style={{ width: '100%' }}>
                        {formatTime(s.time)} · Ended
                      </button>
                    ) : soldOut ? (
                      <button className="btn btn-outline btn-sm" disabled style={{ width: '100%' }}>
                        {formatTime(s.time)} · Sold Out
                      </button>
                    ) : (
                      <Link className="btn btn-sm" to={`/shows/${s._id}/book`} style={{ width: '100%', textAlign: 'center' }}>
                        {formatTime(s.time)}
                        {fillingFast && <span style={{ display: 'block', fontSize: '11px' }}>Filling Fast</span>}
                      </Link>
                    )}
                    <p className="muted small" style={{ marginTop: '4px', textAlign: 'center', fontSize: '11px' }}>
                      ₹{s.pricing?.silver} · {Math.max(0, available)}/{s.totalSeats}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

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